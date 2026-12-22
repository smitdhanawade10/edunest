"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, BookOpen } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseCard } from "@/components/courses/course-card";
import { EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { usePortal } from "@/components/providers/portal-provider";
import { COURSE_SUBJECTS } from "@/lib/types";

export default function CoursesPage() {
  const { ready, getApprovedCourses, getUserById, slots, getActiveBookingForSlot } =
    usePortal();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");

  const approvedCourses = getApprovedCourses();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedCourses.filter((course) => {
      if (subject !== "ALL" && course.subject !== subject) return false;
      if (!q) return true;
      const teacher = getUserById(course.teacherId);
      return (
        course.title.toLowerCase().includes(q) ||
        course.subject.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        teacher?.fullName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.priceCents - b.priceCents;
      if (sortBy === "price-desc") return b.priceCents - a.priceCents;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [approvedCourses, getUserById, query, subject, sortBy]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate__animated animate__fadeInDown mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Course Catalog
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Browse approved courses
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Every course shown here has been reviewed and approved by our admin team. Filter by subject or search by title and tutor name.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="animate__animated animate__fadeIn anim-delay-1 mb-8 rounded-2xl border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-6">
              <label
                htmlFor="course-search"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="course-search"
                  type="search"
                  placeholder="Search algebra, physics, or teacher name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <Select
                label="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                <option value="ALL">All subjects</option>
                {COURSE_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3">
              <Select
                label="Sort by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand" />
              Showing <strong className="text-foreground">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "course" : "courses"}
            </span>
            {(query || subject !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSubject("ALL");
                }}
                className="font-semibold text-brand hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {!ready ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-80 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No matching courses found"
            description="Try adjusting your search keywords or selecting a different subject filter."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setSubject("ALL");
                }}
              >
                Show all courses
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course, idx) => {
              const openCount = slots.filter(
                (s) =>
                  s.courseId === course.id &&
                  new Date(s.startTime).getTime() > Date.now() &&
                  !getActiveBookingForSlot(s.id)
              ).length;
              return (
                <ScrollReveal
                  key={course.id}
                  animation="animate__fadeInUp"
                  delayMs={(idx % 3) * 90}
                  className="h-full"
                >
                  <CourseCard
                    course={course}
                    teacher={getUserById(course.teacherId)}
                    openSlotCount={openCount}
                  />
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
