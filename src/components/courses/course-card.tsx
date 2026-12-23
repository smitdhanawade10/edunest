import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";
import type { Course, PublicTeacher } from "@/lib/types";
import { formatPrice, getInitials } from "@/lib/utils";
import { CourseCover } from "./course-cover";

export function CourseCard({
  course,
  teacher,
  openSlotCount,
}: {
  course: Course;
  teacher?: PublicTeacher;
  openSlotCount: number;
}) {
  const resolvedTeacher = teacher ?? course.teacher;
  return (
    <Link
      href={`/courses/${course.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg"
    >
      <CourseCover
        course={course}
        className="aspect-[16/10] w-full transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-bold leading-snug text-foreground group-hover:text-brand line-clamp-2">
            {course.title}
          </h3>
        </div>
        <p className="mt-2 text-sm text-muted line-clamp-2">{course.description}</p>

        {resolvedTeacher && (
          <div className="mt-4 flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
              {getInitials(resolvedTeacher.fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {resolvedTeacher.fullName}
              </p>
              {resolvedTeacher.teacherProfile?.experienceYears != null && (
                <p className="truncate text-[11px] text-muted">
                  {resolvedTeacher.teacherProfile.experienceYears} yrs experience
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 mt-5">
          <div>
            <p className="font-display text-lg font-bold text-foreground">
              {formatPrice(course.priceCents)}
              <span className="text-xs font-normal text-muted"> / session</span>
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
              <CalendarDays className="h-3.5 w-3.5 text-brand" />
              {openSlotCount === 0
                ? "No open slots"
                : `${openSlotCount} open ${openSlotCount === 1 ? "slot" : "slots"}`}
            </p>
          </div>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted text-foreground transition-colors group-hover:bg-brand group-hover:text-white">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
