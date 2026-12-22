import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3 md:col-span-2">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <GraduationCap className="h-4 w-4" />
            </span>
            <span>
              Edu<span className="text-brand">Nest</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm text-muted">
            Connecting parents with verified, admin-approved tutors for focused 1-on-1 classes and conflict-free slot booking.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-foreground">Platform</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/courses" className="hover:text-brand">
                Browse Courses
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-brand">
                Become a Teacher
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-brand">
                Parent Sign Up
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-semibold text-foreground">Account</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/login" className="hover:text-brand">
                Log in
              </Link>
            </li>
            <li>
              <Link href="/forgot-password" className="hover:text-brand">
                Reset Password
              </Link>
            </li>
            <li>
              <Link href="/verify-email" className="hover:text-brand">
                Verify Email
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} EduNest Tutoring Portal.</p>
          <p>Built with Next.js, Tailwind CSS, Prisma & AWS</p>
        </div>
      </div>
    </footer>
  );
}
