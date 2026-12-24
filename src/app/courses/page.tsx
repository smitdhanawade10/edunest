"use client";

import React, { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CoursesBrowser } from "@/components/courses/courses-browser";

export default function CoursesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border bg-hero-mesh">
          <div className="bg-dot-pattern pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="animate__animated animate__fadeInDown max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-white/90 px-3.5 py-1 text-xs font-bold text-brand shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Course Catalog
              </span>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Explore admin-approved courses
              </h1>
              <p className="text-sm text-muted sm:text-base">
                Pick a subject, compare transparent session fees, and reserve a live 1-on-1 slot with verified mentors.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
            <CoursesBrowser mode="public" />
          </Suspense>
        </section>
      </main>

      <Footer />
    </div>
  );
}
