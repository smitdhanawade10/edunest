# EduNest — Mini Tutoring Portal

A full-stack tutoring marketplace where approved teachers publish courses, parents reserve conflict-free class slots, and admins moderate teachers, courses, users, and bookings.

## Current Status
- **Phase 1 (Complete):** Responsive Next.js (App Router + TypeScript) + Tailwind CSS frontend covering all required Public, Account, Parent, Teacher, Admin, and System pages with interactive client state, validation, loading/empty/error states, and cover image validation (JPG/PNG/WebP, max 2 MB).
- **Phase 2 (Next):** Prisma ORM + PostgreSQL schema with partial unique index for atomic anti-double-booking + Next.js API routes.
- **Phase 3 (Next):** AWS Cognito (`SECRET_HASH`, immutable `custom:role`, `httpOnly` cookies, JWKS verification) + private AWS S3 presigned URLs.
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
npm install
npm run dev
```
Open `http://localhost:3000`. On `/login`, you can use the 1-click **Frontend Preview Mode** cards to explore Parent, Teacher, and Admin portals immediately.

> Note: Never commit `.env` or any AWS credentials/secrets. See `.env.example` for the required environment variables.
