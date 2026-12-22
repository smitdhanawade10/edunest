import React from "react";
import { BookOpen, Calculator, Code2, FlaskConical, Globe, Leaf, PenTool, Atom } from "lucide-react";
import type { Course } from "@/lib/types";
import { cn, getCoverGradient } from "@/lib/utils";

function SubjectIcon({ subject, className }: { subject: string; className?: string }) {
  const lower = subject.toLowerCase();
  if (lower.includes("math")) return <Calculator className={className} />;
  if (lower.includes("phys")) return <Atom className={className} />;
  if (lower.includes("chem")) return <FlaskConical className={className} />;
  if (lower.includes("bio")) return <Leaf className={className} />;
  if (lower.includes("eng")) return <PenTool className={className} />;
  if (lower.includes("comp")) return <Code2 className={className} />;
  if (lower.includes("econ") || lower.includes("hist")) return <Globe className={className} />;
  return <BookOpen className={className} />;
}

export function CourseCover({
  course,
  className,
}: {
  course: Pick<Course, "title" | "subject" | "coverImageUrl" | "coverTheme">;
  className?: string;
}) {
  if (course.coverImageUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-surface-muted", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.coverImageUrl}
          alt={course.title}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden bg-gradient-to-br p-5 text-white",
        getCoverGradient(course.coverTheme),
        className
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-black/10" />
      <div className="relative flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
          <SubjectIcon subject={course.subject} className="h-3.5 w-3.5" />
          {course.subject}
        </span>
      </div>
      <div className="relative flex items-end justify-between gap-2">
        <span className="font-display text-sm font-semibold text-white/90 line-clamp-1">
          EduNest Live Class
        </span>
        <SubjectIcon subject={course.subject} className="h-8 w-8 shrink-0 text-white/30" />
      </div>
    </div>
  );
}
