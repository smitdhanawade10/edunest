"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseForm, type CourseFormValues } from "@/components/courses/course-form";
import { DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";

export default function EditCoursePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, notify } = usePortal();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "TEACHER") return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await apiRequest<{ course: Course }>(`/api/courses/${params.id}`);
        if (active) setCourse(data.course);
      } catch {
        if (active) setCourse(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentUser, params.id]);

  const ownsCourse = course && currentUser && course.teacherId === currentUser.id;

  async function handleSubmit(values: CourseFormValues) {
    if (!course) return;
    setSubmitting(true);
    try {
      await apiRequest(`/api/courses/${course.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      notify("Course updated and sent back for admin approval.", "success");
      router.push("/teacher/courses");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to update course.", "error");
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

        {loading ? (
          <DashboardSkeleton />
        ) : !ownsCourse ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="Course not found"
            description="You can only edit courses belonging to your own teacher account."
            action={
              <Link href="/teacher/courses">
                <Button variant="outline">Back to My Courses</Button>
              </Link>
            }
          />
        ) : (
          <>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Edit Course
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {course.title}
              </h1>
            </div>

            <CourseForm
              initialCourse={course}
              isEdit
              submitting={submitting}
              submitLabel="Save & Send for Re-approval"
              onSubmit={handleSubmit}
              onCancel={() => router.push("/teacher/courses")}
            />
          </>
        )}
      </div>
    </DashboardShell>
  );
}
