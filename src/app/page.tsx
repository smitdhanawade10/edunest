"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
  BookOpenCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseCard } from "@/components/courses/course-card";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest<{ courses: Course[] }>("/api/courses");
        if (active) setCourses(data.courses);
      } catch {
        if (active) setCourses([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const featured = courses.slice(0, 3);
  const openSlotTotal = courses.reduce(
    (sum, course) => sum + (course.openSlotCount ?? 0),
    0
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border bg-grid-soft">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
            <div className="space-y-6 lg:col-span-7">
              <div className="animate__animated animate__fadeInDown inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Every tutor & course reviewed by admins
              </div>

              <h1 className="animate__animated animate__fadeInUp anim-delay-1 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]">
                Trusted 1-on-1 tutoring, booked in{" "}
                <span className="text-brand">seconds.</span>
              </h1>

              <p className="animate__animated animate__fadeInUp anim-delay-2 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                EduNest connects parents with approved educators for focused live sessions. Browse vetted courses, pick an open slot with guaranteed zero double bookings, and track every class in one place.
              </p>

              <div className="animate__animated animate__fadeInUp anim-delay-3 flex flex-col gap-3 sm:flex-row">
                <Link href="/courses">
                  <Button size="lg" className="w-full sm:w-auto">
                    Explore Courses
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Button>
                </Link>
                <Link href="/signup?role=TEACHER">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Teach on EduNest
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  Verified teachers only
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  Atomic slot booking
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  No payment required
                </span>
              </div>
            </div>

            {/* Right visual summary card */}
            <div className="animate__animated animate__fadeInRight anim-delay-2 lg:col-span-5">
              <div className="rounded-3xl border border-border bg-surface p-6 shadow-xl shadow-teal-950/5 sm:p-7">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Live on EduNest
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-foreground">
                      Ready to book today
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <BookOpenCheck className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="font-display text-3xl font-extrabold text-brand">
                      {loading ? "—" : courses.length}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">Approved courses</p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <p className="font-display text-3xl font-extrabold text-amber-600">
                      {loading ? "—" : openSlotTotal}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">Open class slots</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 rounded-2xl bg-brand-soft/60 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      1
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      Browse approved courses by subject & fee
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      2
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      Reserve an exclusive time slot instantly
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      3
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      Manage upcoming classes from your dashboard
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Props */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <ScrollReveal animation="animate__fadeInUp" delayMs={0} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <ShieldCheck className="h-5.5 w-5.5" />
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Curated & Approved
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Teachers must be approved before publishing, and every new or edited course returns to admin review before appearing publicly.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="animate__fadeInUp" delayMs={100} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <CalendarCheck2 className="h-5.5 w-5.5" />
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Zero Double Bookings
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Each class slot accepts strictly one active booking—enforced by PostgreSQL even if two parents click confirm simultaneously.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="animate__fadeInUp" delayMs={200} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Users className="h-5.5 w-5.5" />
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Built for Every Role
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Secured by AWS Cognito with immutable roles, httpOnly cookies, and instant server-side enforcement against blocked users.
                </p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Featured Courses */}
        <section className="border-t border-border bg-surface-muted/45 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal animation="animate__fadeInUp">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                    Featured Courses
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Popular sessions this week
                  </h2>
                </div>
                <Link href="/courses">
                  <Button variant="outline" size="sm">
                    View all courses
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </ScrollReveal>

            {loading ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-80 rounded-2xl" />
                ))}
              </div>
            ) : featured.length === 0 ? (
              <p className="mt-8 text-sm text-muted">No approved courses available yet.</p>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((course, idx) => (
                  <ScrollReveal
                    key={course.id}
                    animation="animate__fadeInUp"
                    delayMs={idx * 100}
                    className="h-full"
                  >
                    <CourseCard
                      course={course}
                      teacher={course.teacher}
                      openSlotCount={course.openSlotCount ?? 0}
                    />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal animation="animate__zoomIn">
            <div className="overflow-hidden rounded-3xl bg-brand px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
                Ready to book your first session?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-white/85 sm:text-base">
                Create a free Parent or Teacher account in under a minute and explore live class slots tailored to your goals.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/signup?role=PARENT">
                  <Button
                    size="lg"
                    className="w-full bg-white text-brand hover:bg-zinc-100 sm:w-auto"
                  >
                    Sign up as Parent
                  </Button>
                </Link>
                <Link href="/signup?role=TEACHER">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 sm:w-auto"
                  >
                    Apply as Teacher
                  </Button>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
