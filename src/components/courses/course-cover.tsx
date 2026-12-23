import React from "react";
import { BookOpen, Calculator, Code2, FlaskConical, Globe, Leaf, PenTool, Atom, Sparkles } from "lucide-react";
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
        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-foreground shadow-sm backdrop-blur-sm">
          <SubjectIcon subject={course.subject} className="h-3.5 w-3.5 text-brand" />
          {course.subject}
        </span>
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
      <div className="bg-cover-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-sm" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-amber-300/20 blur-sm" />

      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-sm">
          <SubjectIcon subject={course.subject} className="h-3.5 w-3.5" />
          {course.subject}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/95 px-2.5 py-0.5 text-[10px] font-bold text-slate-900 shadow-sm">
          <Sparkles className="h-2.5 w-2.5" />
          1-on-1 Live
        </span>
      </div>

      <div className="relative flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
            EduNest Program
          </p>
          <p className="font-display text-sm font-bold text-white line-clamp-1">
            Interactive Mentorship
          </p>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
          <SubjectIcon subject={course.subject} className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}
