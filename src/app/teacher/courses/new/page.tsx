"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseForm, type CourseFormValues } from "@/components/courses/course-form";
import { EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client";

export default function NewCoursePage() {
  const router = useRouter();
  const { currentUser, notify } = usePortal();
  const [submitting, setSubmitting] = useState(false);
  const isApproved = currentUser?.teacherProfile?.approvalStatus === "APPROVED";

  async function handleSubmit(values: CourseFormValues) {
    setSubmitting(true);
    try {
      await apiRequest("/api/courses", {
        method: "POST",
        body: JSON.stringify(values),
      });
      notify("Course submitted for admin review!", "success");
      router.push("/teacher/courses");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to create course.", "error");
    } finally {
      setSubmitting(false);
    }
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
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/teacher/courses")}
          />
        )}
      </div>
    </DashboardShell>
  );
}
