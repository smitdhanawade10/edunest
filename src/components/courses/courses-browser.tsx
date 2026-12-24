"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, BookOpen, RefreshCw, Loader2 } from "lucide-react";
import { CourseCard } from "@/components/courses/course-card";
import { EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { apiRequest } from "@/lib/api-client";
import { COURSE_SUBJECTS, type Course } from "@/lib/types";

export function CoursesBrowser({
  mode = "public",
}: {
  mode?: "public" | "parent";
}) {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject") || "ALL";

  const [courses, setCourses] = useState<Course[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState(initialSubject);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const param = searchParams.get("subject");
    if (param) setSubject(param);
  }, [searchParams]);

  const fetchCourses = useCallback(
    async (isFirstLoad: boolean) => {
      if (isFirstLoad) setInitialLoading(true);
      else setIsUpdating(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        if (subject !== "ALL") params.set("subject", subject);
        if (sortBy) params.set("sort", sortBy);
        const data = await apiRequest<{ courses: Course[] }>(
          `/api/courses?${params.toString()}`
        );
        setCourses(data.courses);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load courses.");
      } finally {
        setInitialLoading(false);
        setIsUpdating(false);
      }
    },
    [query, subject, sortBy]
  );

  useEffect(() => {
    const isFirst = initialLoading && courses.length === 0;
    const timer = setTimeout(() => {
      fetchCourses(isFirst);
    }, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, subject, sortBy]);

  return (
    <div className="space-y-6">
      {/* Search, Sort & Subject Filter Bar (stays mounted during partial updates) */}
      <div className="rounded-3xl border border-border bg-surface p-4 shadow-[0_14px_38px_-18px_rgba(15,92,82,0.16)]">
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-9">
            <label
              htmlFor="course-search"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted"
            >
              Search courses or tutors
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand" />
              <input
                id="course-search"
                type="search"
                placeholder="Try algebra, physics, creative writing, or tutor name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-2xl border border-border bg-background py-3 pl-11 pr-4 text-sm text-foreground placeholder:text-zinc-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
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

        {/* Interactive Subject Filter Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          {["ALL", ...COURSE_SUBJECTS].map((subj) => {
            const active = subject === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => setSubject(subj)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-brand text-white shadow-sm"
                    : "border border-border bg-background text-muted hover:border-brand/40 hover:text-brand"
                }`}
              >
                {subj === "ALL" ? "All Subjects" : subj}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand" />
          Showing <strong className="text-foreground">{courses.length}</strong>{" "}
          {courses.length === 1 ? "course" : "courses"}
          {subject !== "ALL" && (
            <>
              {" "}
              in <strong className="text-brand">{subject}</strong>
            </>
          )}
          {isUpdating && (
            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
              <Loader2 className="h-3 w-3 animate-spin" />
              Updating...
            </span>
          )}
        </span>
        {(query || subject !== "ALL") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSubject("ALL");
            }}
            className="font-bold text-brand hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Partial Results Region */}
      {initialLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-96 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<RefreshCw className="h-6 w-6" />}
          title="Could not load courses"
          description={error}
          action={
            <Button variant="outline" onClick={() => fetchCourses(false)}>
              Try again
            </Button>
          }
        />
      ) : courses.length === 0 ? (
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
        <div
          className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 transition-opacity duration-200 ${
            isUpdating ? "opacity-60" : "opacity-100"
          }`}
        >
          {courses.map((course, idx) => (
            <ScrollReveal
              key={course.id}
              animation="animate__fadeInUp"
              delayMs={(idx % 3) * 80}
              className="h-full"
            >
              <CourseCard
                course={course}
                teacher={course.teacher}
                openSlotCount={course.openSlotCount ?? 0}
                href={
                  mode === "parent"
                    ? `/parent/book/${course.id}`
                    : `/courses/${course.id}`
                }
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
