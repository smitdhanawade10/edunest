# EduNest — Mini Tutoring Portal

A full-stack tutoring marketplace where approved teachers publish courses, parents reserve conflict-free class slots, and admins moderate teachers, courses, users, and bookings.

## Current Status
- **Phase 1 (Complete):** Responsive Next.js 15 (App Router + TypeScript) + Tailwind CSS v4 frontend with `animate.css` + scroll-triggered reveals covering all required Public, Account, Parent, Teacher, Admin, and System pages.
- **Phase 2 (Complete):** Prisma ORM + PostgreSQL 18 schema, SQL migration with partial unique index (`booking_one_active_per_slot`) and check constraints, seed script, server auth/Cognito/S3 libraries, and all 20+ Next.js API Route Handlers.
- **Phase 3 (Complete):** Entire frontend wired to live Cognito + PostgreSQL + S3 presigned URL API routes; temporary Preview Mode removed; silent token refresh and httpOnly cookie sessions active.
- **Phase 4 (Next):** AWS `ap-south-1` deployment on EC2 (`t3.medium`, Ubuntu 24.04) with Docker Compose, Caddy, private RDS PostgreSQL 18, IAM Role, Elastic IP, and Session Manager.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Lucide Icons, Zod
- **Database (Planned):** Prisma ORM + PostgreSQL 18 on AWS RDS (private)
- **Auth (Planned):** AWS Cognito (email sign-in, confidential app client, immutable `custom:role`)
- **Storage (Planned):** AWS S3 (private bucket, presigned URLs, images only ≤ 2 MB)
- **Hosting (Planned):** AWS EC2 (`ap-south-1`) with Docker Compose + Caddy

## Pages Implemented
| Area | Routes |
| --- | --- |
| Public | `/`, `/courses`, `/courses/[id]` |
| Account | `/signup`, `/verify-email`, `/login`, `/forgot-password` |
| Parent | `/parent/dashboard`, `/parent/book/[courseId]`, `/parent/bookings`, `/parent/profile` |
| Teacher | `/teacher/dashboard`, `/teacher/courses`, `/teacher/courses/new`, `/teacher/courses/[id]/edit`, `/teacher/courses/[id]/slots`, `/teacher/bookings`, `/teacher/profile` |
| Admin | `/admin/dashboard`, `/admin/teachers`, `/admin/courses`, `/admin/users`, `/admin/bookings` |
| System | `not-found.tsx` (404), `/access-denied` (403) |

## Local Setup
```bash
cp .env.example .env   # Fill in DATABASE_URL, Cognito IDs/secret, and S3 bucket
docker compose -f docker-compose.dev.yml up -d
npm install
npm run db:deploy
npm run db:seed
npm run dev
```
Open `http://localhost:3000`. Sign up as a **Parent** or **Teacher** using a real email to receive your AWS Cognito verification code. Create the single **Admin** account via AWS CLI in CloudShell (`custom:role=admin`).

> Note: Never commit `.env` or any AWS credentials/secrets. See `.env.example` for the required environment variables.
