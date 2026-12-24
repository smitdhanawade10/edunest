"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CalendarClock, Loader2, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseCover } from "@/components/courses/course-cover";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function TeacherCoursesPage() {
  const { currentUser, notify } = usePortal();
  const [courses, setCourses] = useState<Course[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const isApproved = currentUser?.teacherProfile?.approvalStatus === "APPROVED";

  const loadCourses = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const data = await apiRequest<{ courses: Course[] }>("/api/courses?mine=true");
      setCourses(data.courses);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load courses.", "error");
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [notify]);

  useEffect(() => {
    if (currentUser?.role === "TEACHER") {
      loadCourses(true);
    }
  }, [currentUser, loadCourses]);

  async function handleDelete(courseId: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      await apiRequest(`/api/courses/${courseId}`, { method: "DELETE" });
      notify("Course deleted.", "info");
      await loadCourses();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cannot delete course.", "error");
    }
  }

  return (
    <DashboardShell allowedRole="TEACHER">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Teacher Portal
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Courses
            </h1>
            <p className="mt-1 text-sm text-muted">
              Manage your course catalog, edit details, and add time slots. Editing an approved course sends it back for review.
            </p>
          </div>
          {isApproved && (
            <Link href="/teacher/courses/new">
              <Button>
                <PlusCircle className="h-4 w-4" />
                New Course
              </Button>
            </Link>
          )}
        </div>

        {isUpdating && !initialLoading && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Updating courses...
          </div>
        )}

        {initialLoading ? (
          <DashboardSkeleton />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No courses created yet"
            description={
              isApproved
                ? "Create your first course, upload a cover image, and add time slots for parents to book."
                : "Your teacher account must be approved by an admin before you can publish courses."
            }
            action={
              isApproved ? (
                <Link href="/teacher/courses/new">
                  <Button>Create Your First Course</Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {courses.map((course) => {
              const slotCount = course.slots?.length ?? 0;
              const bookedCount = course.slots?.filter((s) => s.isBooked).length ?? 0;
              return (
                <Card key={course.id} className="flex flex-col overflow-hidden">
                  <CourseCover course={course} className="h-40 w-full" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={course.status} />
                      <Badge tone="brand">{course.subject}</Badge>
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-bold text-foreground">
                      {course.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted line-clamp-2">{course.description}</p>

                    {course.rejectionReason && (
                      <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                        <strong>Rejection reason:</strong> {course.rejectionReason}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
                      <span className="font-display text-base font-bold text-foreground">
                        {formatPrice(course.priceCents)}
                      </span>
                      <span>
                        {slotCount} upcoming slots · {bookedCount} booked
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/teacher/courses/${course.id}/slots`} className="flex-1">
                        <Button variant="secondary" size="sm" className="w-full">
                          <CalendarClock className="h-4 w-4" />
                          Manage Slots
                        </Button>
                      </Link>
                      <Link href={`/teacher/courses/${course.id}/edit`}>
                        <Button variant="outline" size="sm">
                          <Pencil className="h-4 w-4" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDelete(course.id, course.title)}
                        aria-label={`Delete ${course.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
