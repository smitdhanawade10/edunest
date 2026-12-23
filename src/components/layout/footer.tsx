import Link from "next/link";
import { GraduationCap, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4 md:col-span-2">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-xl font-extrabold text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-700 to-violet-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span>
              Edu<span className="text-brand">Nest</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            A modern 1-on-1 tutoring platform helping parents discover admin-verified educators and book live class slots with zero double bookings.
          </p>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Powered by AWS Cognito, RDS &amp; Private S3
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-display font-bold text-foreground">Learning Tracks</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/courses?subject=Mathematics" className="hover:text-brand">
                Mathematics
              </Link>
            </li>
            <li>
              <Link href="/courses?subject=Physics" className="hover:text-brand">
                Physics
              </Link>
            </li>
            <li>
              <Link href="/courses?subject=Chemistry" className="hover:text-brand">
                Chemistry
              </Link>
            </li>
            <li>
              <Link href="/courses?subject=English" className="hover:text-brand">
                English &amp; Writing
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-display font-bold text-foreground">Platform</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/courses" className="hover:text-brand">
                Explore All Courses
              </Link>
            </li>
            <li>
              <Link href="/signup?role=PARENT" className="hover:text-brand">
                Parent Sign Up
              </Link>
            </li>
            <li>
              <Link href="/signup?role=TEACHER" className="hover:text-brand">
                Become a Teacher
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-brand">
                Log in
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border bg-background/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} EduNest Learning Platform. All rights reserved.</p>
          <p>Next.js · Tailwind CSS · Prisma · PostgreSQL · AWS</p>
        </div>
      </div>
    </footer>
  );
}
