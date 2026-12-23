# EduNest — Mini Tutoring Portal

A full-stack tutoring portal where **teachers** publish courses and open time slots, **parents** browse approved courses and reserve conflict-free slots, and **admins** moderate teachers, courses, users, and bookings.

---

## Architecture Overview

```text
Browser (Mobile / Desktop)
  ├── HTTP :80 ──▶ Caddy Reverse Proxy ──▶ Next.js 15 App Router (:3000)
  │                                          ├── AWS Cognito (JWKS + SECRET_HASH + httpOnly cookies)
  │                                          └── Prisma ORM ──▶ AWS RDS PostgreSQL 18 (Private VPC :5432)
  └── Presigned PUT / GET ──▶ AWS S3 (Private Bucket, images <= 2 MB, EC2 IAM Role)
```

---

## Tech Stack
- **Frontend & API:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, `animate.css`, Zod, Lucide Icons
- **Database & ORM:** Prisma ORM (`@prisma/client` v6) + PostgreSQL 18 (AWS RDS, private)
- **Authentication:** AWS Cognito (email sign-in, confidential web client with secret, immutable `custom:role`, `httpOnly` cookies: 60 min access/ID, 7 days refresh)
- **File Storage:** AWS S3 (private bucket, browser upload/view via presigned URLs, JPG/PNG/WebP max 2 MB)
- **Hosting:** AWS EC2 (Ubuntu 24.04, 30 GiB, `ap-south-1` Mumbai; `t3.small` on AWS Free Plan) with Elastic IP, IAM Role (Session Manager + S3-only), Docker Compose & Caddy

---

## Database Design & Anti-Double-Booking Logic

### Models (`prisma/schema.prisma`)
- **`User`**: `id`, `cognitoSub` (unique), `cognitoUsername` (unique), `email` (unique), `fullName`, `role` (`ADMIN | TEACHER | PARENT`), `isBlocked`, `emailVerified`, `phone`, `bio`
- **`TeacherProfile`**: 1-to-1 with `User`; `subjects`, `experienceYears`, `approvalStatus` (`PENDING | APPROVED | REJECTED`), `rejectionReason`, `reviewedAt`
- **`Course`**: `teacherId`, `title`, `subject`, `description`, `priceCents`, `coverImageKey`, `status` (`PENDING_REVIEW | APPROVED | REJECTED`), `rejectionReason`, `reviewedAt`
- **`TimeSlot`**: `courseId`, `startTime`, `endTime` (unique per `(courseId, startTime, endTime)`)
- **`Booking`**: `slotId`, `parentId`, `status` (`ACTIVE | CANCELLED`), `notes`, `cancellationReason`, `cancelledAt`, `cancelledById`

### Key Integrity Rules (`prisma/migrations/20261222000000_init/migration.sql`)
1. **No Double Booking (Even Under Concurrency) + Re-Bookable After Cancel:**
   ```sql
   CREATE UNIQUE INDEX "booking_one_active_per_slot"
   ON "Booking" ("slotId")
   WHERE "status" = 'ACTIVE';
   ```
   `POST /api/bookings` runs inside `prisma.$transaction`. If two parents book the same slot at the exact same moment, PostgreSQL allows strictly one `ACTIVE` row (`201 Created`) and throws `P2002` for the second (`409 Conflict`). Cancelling sets `status = 'CANCELLED'`, freeing the slot immediately for future bookings.
2. **Database Check Constraints:** `timeslot_end_after_start` (`endTime > startTime`) and `course_price_non_negative` (`priceCents >= 0`).
3. **Course Edit Re-Approval:** `PATCH /api/courses/[id]` resets `status` back to `PENDING_REVIEW` so edited courses require admin re-approval before reappearing to parents.

---

## Security & Access Control
- **Immutable `custom:role`:** Configured as non-mutable in Cognito. Public `/api/auth/signup` accepts only `TEACHER` or `PARENT` (never `ADMIN`).
- **One Admin Account:** Created via AWS CLI (`custom:role=admin`) and synced to PostgreSQL on first login after verifying the signed Cognito ID token.
- **Server-Side JWT Verification:** Every protected API route calls `requireAuth(allowedRoles?)` (`src/lib/auth.ts`), which verifies the Cognito RS256 signature via JWKS (`aws-jwt-verify`), loads the user from PostgreSQL, rejects **blocked** users (`403`), and enforces role & resource ownership.
- **No AWS Access Keys in Code:** On EC2, the attached IAM Role (`EduNestEC2Role`) provides S3 credentials automatically.
- **`httpOnly` Cookies:** Tokens are stored in `httpOnly` cookies (`COOKIE_SECURE="false"` for plain HTTP Elastic IP, `"true"` for HTTPS domains) with automatic silent refresh via `/api/auth/refresh`.

---

## Pages & API Routes

### Frontend Pages
| Area | Routes |
| --- | --- |
| Public | `/`, `/courses` (search, subject chips, sort), `/courses/[id]` |
| Account | `/signup` (Parent/Teacher), `/verify-email`, `/login`, `/forgot-password` |
| Parent | `/parent/dashboard`, `/parent/book/[courseId]`, `/parent/bookings`, `/parent/profile` |
| Teacher | `/teacher/dashboard`, `/teacher/courses`, `/teacher/courses/new`, `/teacher/courses/[id]/edit`, `/teacher/courses/[id]/slots`, `/teacher/bookings`, `/teacher/profile` |
| Admin | `/admin/dashboard`, `/admin/teachers`, `/admin/courses`, `/admin/users`, `/admin/bookings` |
| System | `not-found.tsx` (404), `/access-denied` (403) |

### API Routes (`src/app/api/`)
- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/signup`, `verify`, `resend`, `login`, `refresh`, `logout`, `forgot-password`, `reset-password`, `GET /api/auth/me`
- **Profile:** `GET/PATCH /api/profile`
- **Uploads:** `POST /api/uploads/presign` (Teacher only; JPG/PNG/WebP ≤ 2 MB)
- **Courses & Slots:** `GET/POST /api/courses`, `GET/PATCH/DELETE /api/courses/[id]`, `GET/POST /api/courses/[id]/slots`, `DELETE /api/slots/[id]`
- **Bookings:** `GET/POST /api/bookings`, `POST /api/bookings/[id]/cancel`
- **Admin:** `GET /api/admin/stats`, `POST /api/admin/teachers/[id]/review`, `POST /api/admin/courses/[id]/review`, `GET /api/admin/users`, `PATCH /api/admin/users/[id]/block`, `GET /api/admin/bookings`

---

## Local Development Setup
```bash
cp .env.example .env   # Fill in DATABASE_URL, Cognito IDs/secret, and S3_BUCKET_NAME
docker compose -f docker-compose.dev.yml up -d
npm install
npm run db:deploy
npm run db:seed
npm run dev
```
Open `http://localhost:3000`.

### Concurrency Test Script
Verify zero double bookings against a running server:
```bash
BASE_URL="http://localhost:3000" SLOT_ID="<slot-id>" COOKIE_A="mtp_access_token=..." COOKIE_B="mtp_access_token=..." npx tsx scripts/test-concurrent-booking.ts
```

---

## AWS Production Deployment (`ap-south-1` Mumbai)
1. **Budget Alert:** Created a monthly cost budget alert in AWS Budgets.
2. **S3:** Private bucket (`Block all public access` ON), CORS allowing `http://<ELASTIC_IP>` for `PUT`, `GET`, `HEAD`.
3. **Cognito:** User pool with email sign-in, immutable `custom:role` (String), confidential app client with secret, `ALLOW_USER_PASSWORD_AUTH` + `ALLOW_REFRESH_TOKEN_AUTH`, 60 min access/ID, 7 days refresh. Created the one Admin user via AWS CLI (`admin-create-user` + `admin-set-user-password --permanent`).
4. **IAM Role (`EduNestEC2Role`):** Attached `AmazonSSMManagedInstanceCore` + inline S3-only policy (`s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on the single bucket).
5. **RDS (`edunest-db`):** PostgreSQL 18 (`db.t4g.micro`, 20 GiB, private, port `5432` open only to `edunest-ec2-sg`).
6. **EC2 + Elastic IP:** Ubuntu 24.04, 30 GiB, no SSH key (Session Manager), port `80` open, Elastic IP attached.
7. **Deploy via Session Manager:**
   ```bash
   git clone https://github.com/smitdhanawade10/edunest.git app
   cd app
   # Create .env with production RDS DATABASE_URL, Cognito values, S3_BUCKET_NAME, APP_URL, COOKIE_SECURE="false"
   docker compose up -d --build
   docker compose exec app prisma migrate deploy
   ```

---

## Notes & Anything Left Unfinished
- **EC2 Instance Size:** Used `t3.small` (2 GiB RAM + 2 GB swap) instead of `t3.medium` due to AWS Free Plan instance-size limits; all Docker + Caddy + Next.js services run smoothly on it.
- **HTTPS / Custom Domain:** Deployed over plain HTTP on an Elastic IP (`COOKIE_SECURE="false"`), as permitted when no custom domain is attached.
- **Admin Creation:** Because AWS CloudShell was still undergoing new-account verification, the single Admin user was created via the official AWS CLI using a temporary IAM key that was immediately deleted afterward.

---

## Submission Info
- **GitHub Repository:** `https://github.com/smitdhanawade10/edunest`
- **Live URL on EC2:** `http://<YOUR_ELASTIC_IP>` *(fill in before submitting)*
- **Test Logins:** *(provide 1 Admin, 1 Teacher, and 1 Parent email/password in your submission form or here if desired)*
