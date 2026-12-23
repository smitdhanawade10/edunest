"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Code2,
  FlaskConical,
  Globe,
  Leaf,
  Lock,
  PenTool,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseCard } from "@/components/courses/course-card";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";

const SUBJECT_TRACKS = [
  { name: "Mathematics", tag: "Algebra, Calculus & Logic", icon: Calculator, color: "bg-indigo-50 text-indigo-700 border-indigo-100" },
  { name: "Physics", tag: "Motion, Forces & Optics", icon: Atom, color: "bg-sky-50 text-sky-700 border-sky-100" },
  { name: "Chemistry", tag: "Organic & Lab Foundations", icon: FlaskConical, color: "bg-amber-50 text-amber-700 border-amber-100" },
  { name: "Biology", tag: "Life Sciences & Diagrams", icon: Leaf, color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  { name: "English", tag: "Essays, Reading & Fluency", icon: PenTool, color: "bg-rose-50 text-rose-700 border-rose-100" },
  { name: "Computer Science", tag: "Coding & Problem Solving", icon: Code2, color: "bg-violet-50 text-violet-700 border-violet-100" },
  { name: "Economics", tag: "Micro, Macro & Reasoning", icon: Globe, color: "bg-teal-50 text-teal-700 border-teal-100" },
  { name: "History", tag: "World Events & Civics", icon: BookOpen, color: "bg-orange-50 text-orange-700 border-orange-100" },
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Discover vetted courses",
    description:
      "Search by subject, compare transparent session fees, and review educator backgrounds—only admin-approved courses appear here.",
  },
  {
    step: "02",
    title: "Reserve an exclusive slot",
    description:
      "Pick a date and time that fits your family routine. Our atomic booking engine guarantees zero double bookings on every slot.",
  },
  {
    step: "03",
    title: "Stay informed as a parent",
    description:
      "Track active and past bookings in one calm dashboard, add learning notes for tutors, and cancel anytime to free up the slot.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Finding a patient Grade 10 math mentor used to take weeks. On EduNest we saw Priya's approved profile, booked an evening slot in seconds, and never worried about overlapping classes.",
    name: "Neha Patil",
    role: "Parent · Grade 10",
    initials: "NP",
  },
  {
    quote:
      "As a teacher, having admin verification builds instant trust with parents. Managing my course syllabus, cover images, and weekly availability takes just a couple of minutes.",
    name: "Rohan Kulkarni",
    role: "Physics Educator",
    initials: "RK",
  },
  {
    quote:
      "Clear pricing, verified educators, and the ability to cancel and rebook when school exam schedules shift—it finally feels like a tutoring platform designed for families.",
    name: "Vikram Nair",
    role: "Parent · Grade 8",
    initials: "VN",
  },
];

const FAQS = [
  {
    q: "How are teachers and courses verified on EduNest?",
    a: "Every newly registered teacher starts in Pending status and must be reviewed and approved by an EduNest admin before publishing. Every new course—and any edited course—goes through admin approval before becoming visible to parents.",
  },
  {
    q: "Can two parents accidentally book the same time slot?",
    a: "No. EduNest enforces a PostgreSQL partial unique index inside a database transaction so each slot can hold strictly one active booking, even if two parents press confirm at the exact same millisecond.",
  },
  {
    q: "What happens if I cancel a booking?",
    a: "Cancelling marks your reservation as Cancelled and immediately returns that slot to the open pool so another parent can book it again.",
  },
  {
    q: "Do I need to pay online to reserve a slot?",
    a: "No online payment is required. Each course displays the session fee transparently so you can reserve your preferred slot right away.",
  },
];

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
        {/* Vibrant EdTech Hero */}
        <section className="relative overflow-hidden border-b border-border bg-hero-mesh">
          <div className="bg-dot-pattern pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-22 lg:grid-cols-12 lg:px-8">
            {/* Left Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="animate__animated animate__fadeInDown inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-brand shadow-sm backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Personalized 1-on-1 Live Mentorship
              </div>

              <h1 className="animate__animated animate__fadeInUp anim-delay-1 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.7rem]">
                Helping every learner build{" "}
                <span className="relative inline-block text-brand">
                  real confidence
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 14"
                    className="absolute -bottom-1.5 left-0 w-full text-amber-400"
                    fill="none"
                  >
                    <path
                      d="M3 10C68 3 185 2 257 9"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                .
              </h1>

              <p className="animate__animated animate__fadeInUp anim-delay-2 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Connect with admin-verified tutors for focused 1-on-1 sessions in school academics and core skills. Browse transparent courses, book guaranteed conflict-free slots, and stay involved at every step.
              </p>

              <div className="animate__animated animate__fadeInUp anim-delay-3 flex flex-col gap-3 pt-1 sm:flex-row">
                <Link href="/courses">
                  <Button size="lg" className="w-full sm:w-auto">
                    Explore Courses
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Button>
                </Link>
                <Link href="/signup?role=TEACHER">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Become a Mentor
                  </Button>
                </Link>
              </div>

              <div className="animate__animated animate__fadeInUp anim-delay-4 flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-sm font-medium text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Admin-approved educators
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Zero double bookings
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Free to reserve slots
                </span>
              </div>
            </div>

            {/* Right Floating Visual Card Stack */}
            <div className="relative animate__animated animate__fadeInRight anim-delay-2 lg:col-span-5">
              {/* Decorative floating pill top-left */}
              <div className="animate-float-slow absolute -top-5 -left-3 z-20 hidden items-center gap-2 rounded-2xl border border-amber-200 bg-white px-3.5 py-2 shadow-lg sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                </span>
                <div className="text-left leading-tight">
                  <p className="text-xs font-extrabold text-foreground">Parent-first</p>
                  <p className="text-[10px] font-medium text-muted">Transparent fees</p>
                </div>
              </div>

              {/* Main Card */}
              <div className="relative z-10 overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 p-6 shadow-[0_24px_60px_-20px_rgba(67,56,202,0.28)] backdrop-blur-md sm:p-7">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brand">
                      Live Learning Hub
                    </p>
                    <p className="mt-0.5 font-display text-xl font-extrabold text-foreground">
                      Ready to book today
                    </p>
                  </div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-md">
                    <BookOpenCheck className="h-6 w-6" />
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                    <p className="font-display text-3xl font-extrabold text-brand">
                      {loading ? "—" : courses.length}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted">Approved courses</p>
                  </div>
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                    <p className="font-display text-3xl font-extrabold text-amber-600">
                      {loading ? "—" : openSlotTotal}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted">Open live slots</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    "Every mentor reviewed before publishing",
                    "Edited courses return for re-approval",
                    "Atomic booking locks out double reservations",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Decorative floating pill bottom-right */}
              <div className="animate-float-delayed absolute -bottom-5 -right-2 z-20 hidden items-center gap-2 rounded-2xl border border-emerald-200 bg-white px-3.5 py-2 shadow-lg sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="text-left leading-tight">
                  <p className="text-xs font-extrabold text-foreground">Verified &amp; Safe</p>
                  <p className="text-[10px] font-medium text-muted">AWS Cognito protected</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Explore by Subject Tracks */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal animation="animate__fadeInUp">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Explore by Subject
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Structured mentoring across core subjects
                </h2>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
              >
                See full catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:gap-4">
            {SUBJECT_TRACKS.map((track, idx) => {
              const Icon = track.icon;
              return (
                <ScrollReveal
                  key={track.name}
                  animation="animate__fadeInUp"
                  delayMs={(idx % 4) * 70}
                  className="h-full"
                >
                  <Link
                    href={`/courses?subject=${encodeURIComponent(track.name)}`}
                    className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[0_2px_10px_-6px_rgba(20,23,43,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-md"
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${track.color} transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-foreground group-hover:text-brand sm:text-base">
                        {track.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">{track.tag}</p>
                    </div>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* Featured Courses */}
        <section className="border-y border-border bg-surface-muted/55 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal animation="animate__fadeInUp">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand">
                    Featured Courses
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    Popular 1-on-1 programs this week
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
                  <div key={i} className="skeleton h-96 rounded-3xl" />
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

        {/* How EduNest Works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal animation="animate__fadeInUp">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">
                How It Works
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                From discovery to live class in 3 simple steps
              </h2>
              <p className="mt-2.5 text-sm text-muted sm:text-base">
                Built to keep learning structured for students and effortless for busy parents.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {JOURNEY_STEPS.map((item, idx) => (
              <ScrollReveal
                key={item.step}
                animation="animate__fadeInUp"
                delayMs={idx * 110}
                className="h-full"
              >
                <div className="relative flex h-full flex-col rounded-3xl border border-border bg-surface p-7 shadow-[0_4px_20px_-12px_rgba(20,23,43,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/30">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-600 font-display text-base font-extrabold text-white shadow-sm">
                    {item.step}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* Parents as Partners / Platform Trust Bento */}
        <section className="border-y border-border bg-surface py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <ScrollReveal animation="animate__fadeInUp" className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Parents as Partners
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
                  Thoughtfully engineered for safe, reliable tutoring
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  Unlike generic classifieds, EduNest verifies every tutor, re-checks edited courses, and enforces booking rules right inside PostgreSQL so families can trust every click.
                </p>
                <div className="mt-6">
                  <Link href="/signup?role=PARENT">
                    <Button size="lg">
                      Create Free Parent Account
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </ScrollReveal>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    icon: ShieldCheck,
                    tone: "bg-indigo-50 text-brand",
                    title: "Admin-Vetted Educators",
                    desc: "New teachers must be approved before publishing any course or accepting students.",
                  },
                  {
                    icon: CalendarCheck2,
                    tone: "bg-amber-50 text-amber-600",
                    title: "No Double Booking",
                    desc: "Strict atomic transactions ensure a slot holds only one active reservation at a time.",
                  },
                  {
                    icon: RefreshCcw,
                    tone: "bg-emerald-50 text-emerald-600",
                    title: "Edit Re-Approval",
                    desc: "Whenever a course is modified, it automatically returns to admin review before going live again.",
                  },
                  {
                    icon: Lock,
                    tone: "bg-violet-50 text-violet-700",
                    title: "Cloud-Secured Roles",
                    desc: "Immutable AWS Cognito roles, httpOnly cookies, and instant server rejection of blocked users.",
                  },
                ].map((feature, idx) => {
                  const Icon = feature.icon;
                  return (
                    <ScrollReveal
                      key={feature.title}
                      animation="animate__fadeInUp"
                      delayMs={idx * 80}
                      className="h-full"
                    >
                      <div className="h-full rounded-3xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-surface hover:shadow-md">
                        <div
                          className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${feature.tone}`}
                        >
                          <Icon className="h-5.5 w-5.5" />
                        </div>
                        <h3 className="font-display text-base font-bold text-foreground">
                          {feature.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {feature.desc}
                        </p>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal animation="animate__fadeInUp">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-brand">
                Community Stories
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Loved by families and educators alike
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, idx) => (
              <ScrollReveal
                key={t.name}
                animation="animate__fadeInUp"
                delayMs={idx * 100}
                className="h-full"
              >
                <div className="flex h-full flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-[0_4px_20px_-12px_rgba(20,23,43,0.12)]">
                  <div>
                    <div className="mb-4 flex gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="h-4 w-4 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                      {t.initials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{t.name}</p>
                      <p className="text-xs text-muted">{t.role}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="border-t border-border bg-surface-muted/45 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal animation="animate__fadeInUp">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Questions
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Frequently asked questions
                </h2>
              </div>
            </ScrollReveal>

            <div className="mt-8 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <ScrollReveal key={item.q} animation="animate__fadeInUp" delayMs={idx * 60}>
                    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-foreground hover:text-brand sm:text-base cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        {item.q}
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-brand transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="animate__animated animate__fadeIn animate__faster border-t border-border px-5 py-4 text-sm leading-relaxed text-muted">
                          {item.a}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Vibrant Final CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal animation="animate__zoomIn">
            <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-indigo-800 via-indigo-700 to-violet-700 px-6 py-14 text-center text-white shadow-[0_24px_60px_-20px_rgba(67,56,202,0.55)] sm:px-12 sm:py-16">
              <div className="bg-cover-dots pointer-events-none absolute inset-0 opacity-40" />
              <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-amber-400/25 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-14 -left-10 h-52 w-52 rounded-full bg-emerald-400/20 blur-2xl" />

              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-amber-200 ring-1 ring-white/25">
                  <Users className="h-3.5 w-3.5" />
                  Join Parents &amp; Mentors on EduNest
                </span>
                <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Give every learner focused 1-on-1 attention
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
                  Create your free Parent or Teacher account in under a minute and explore live class slots tailored to your child&apos;s goals.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/signup?role=PARENT">
                    <Button
                      size="lg"
                      className="w-full bg-amber-400 bg-none text-slate-950 shadow-lg hover:bg-amber-300 sm:w-auto"
                    >
                      Sign up as Parent
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/signup?role=TEACHER">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full border-white/35 bg-white/10 text-white hover:bg-white/20 sm:w-auto"
                    >
                      Apply as Teacher
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
