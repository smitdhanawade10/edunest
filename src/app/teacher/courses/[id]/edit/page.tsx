"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseForm, type CourseFormValues } from "@/components/courses/course-form";
import { EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function EditCoursePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { currentUser, getCourseById, updateCourse, notify } = usePortal();

  const course = getCourseById(params.id);
  const ownsCourse = course && currentUser && course.teacherId === currentUser.id;

  function handleSubmit(values: CourseFormValues) {
    if (!course) return;
    const res = updateCourse(course.id, values);
    if (!res.ok) {
      notify(res.error ?? "Unable to update course.", "error");
      return;
    }
    notify("Course updated and sent back for admin approval.", "success");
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

        {!ownsCourse ? (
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
