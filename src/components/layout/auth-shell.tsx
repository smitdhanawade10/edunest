import React from "react";
import { CheckCircle2, GraduationCap, Sparkles } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="animate__animated animate__fadeInUp grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-surface shadow-[0_24px_60px_-24px_rgba(15,92,82,0.25)] lg:grid-cols-12">
      {/* Left inspiring EdTech panel (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0b463e] via-[#0f5c52] to-emerald-700 p-10 text-white lg:col-span-5 lg:flex">
        <div className="bg-cover-dots pointer-events-none absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-300/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-emerald-300/25 blur-2xl" />

        <div className="relative space-y-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-white/20">
            <Sparkles className="h-3 w-3" />
            EduNest Learning Platform
          </span>
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-emerald-50/90">{subtitle}</p>
        </div>

        <div className="relative space-y-3 border-t border-white/15 pt-6 text-xs font-semibold text-emerald-50">
          {[
            "Admin-verified teachers & courses",
            "Guaranteed conflict-free slot booking",
            "Protected with AWS Cognito & httpOnly JWTs",
          ].map((point) => (
            <div key={point} className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
              {point}
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="p-6 sm:p-10 lg:col-span-7">{children}</div>
    </div>
  );
}
