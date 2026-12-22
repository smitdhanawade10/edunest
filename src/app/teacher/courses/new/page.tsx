"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseForm, type CourseFormValues } from "@/components/courses/course-form";
import { EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NewCoursePage() {
  const router = useRouter();
  const { currentUser, createCourse, notify } = usePortal();
  const isApproved = currentUser?.teacherProfile?.approvalStatus === "APPROVED";

  function handleSubmit(values: CourseFormValues) {
    const res = createCourse(values);
    if (!res.ok) {
      notify(res.error ?? "Unable to create course.", "error");
      return;
    }
    notify("Course submitted for admin review!", "success");
    router.push("/teacher/courses");
  }

  return (
    <DashboardShell allowedRole="TEACHER">
      <div className="max-w-3xl space-y-6">
        <Link
          href="/teacher/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my courses
        </Link>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            New Course
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Create a course
          </h1>
          <p className="mt-1 text-sm text-muted">
            New courses are reviewed by an admin before becoming visible to parents.
          </p>
        </div>

        {!isApproved ? (
          <EmptyState
            icon={<ShieldAlert className="h-6 w-6" />}
            title="Approval required before publishing"
            description="Your teacher account is still awaiting admin approval. Once approved, you'll be able to submit courses right away."
            action={
              <Link href="/teacher/dashboard">
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
            }
          />
        ) : (
          <CourseForm
            submitLabel="Submit for Approval"
            onSubmit={handleSubmit}
            onCancel={() => router.push("/teacher/courses")}
          />
        )}
      </div>
    </DashboardShell>
  );
}
