import Link from "next/link";
import { CalendarDays, ArrowRight, ShieldCheck } from "lucide-react";
import type { Course, PublicTeacher } from "@/lib/types";
import { formatPrice, getInitials } from "@/lib/utils";
import { CourseCover } from "./course-cover";

export function CourseCard({
  course,
  teacher,
  openSlotCount,
  href,
}: {
  course: Course;
  teacher?: PublicTeacher;
  openSlotCount: number;
  href?: string;
}) {
  const resolvedTeacher = teacher ?? course.teacher;
  return (
    <Link
      href={href ?? `/courses/${course.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_4px_20px_-10px_rgba(15,92,82,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-[0_18px_36px_-14px_rgba(15,92,82,0.22)]"
    >
      <div className="overflow-hidden">
        <CourseCover
          course={course}
          className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-brand line-clamp-2">
          {course.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-2">
          {course.description}
        </p>

        {resolvedTeacher && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-surface-muted/70 px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f5c52] to-emerald-600 text-xs font-bold text-white shadow-sm">
              {getInitials(resolvedTeacher.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <p className="truncate text-xs font-bold text-foreground">
                  {resolvedTeacher.fullName}
                </p>
                {resolvedTeacher.teacherProfile?.approvalStatus === "APPROVED" && (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                )}
              </div>
              <p className="truncate text-[11px] text-muted">
                {resolvedTeacher.teacherProfile?.experienceYears != null
                  ? `${resolvedTeacher.teacherProfile.experienceYears} yrs experience`
                  : "Verified Mentor"}
              </p>
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 mt-5">
          <div>
            <p className="font-display text-xl font-extrabold text-foreground">
              {formatPrice(course.priceCents)}
              <span className="text-xs font-medium text-muted"> / session</span>
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <span
                className={`h-2 w-2 rounded-full ${
                  openSlotCount > 0 ? "bg-emerald-500" : "bg-zinc-300"
                }`}
              />
              <CalendarDays className="h-3.5 w-3.5 text-brand" />
              {openSlotCount === 0
                ? "No open slots"
                : `${openSlotCount} open ${openSlotCount === 1 ? "slot" : "slots"}`}
            </p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand transition-all duration-300 group-hover:bg-brand group-hover:text-white group-hover:shadow-md">
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
