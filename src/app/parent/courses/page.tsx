"use client";

import React, { Suspense } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CoursesBrowser } from "@/components/courses/courses-browser";

export default function ParentCoursesPage() {
  return (
    <DashboardShell allowedRole="PARENT">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Parent Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Browse Approved Courses
          </h1>
          <p className="mt-1 text-sm text-muted">
            Filter by subject or search by tutor name, then click any course to reserve an open time slot.
          </p>
        </div>

        <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
          <CoursesBrowser mode="parent" />
        </Suspense>
      </div>
    </DashboardShell>
  );
}
