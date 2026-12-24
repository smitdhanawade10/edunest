"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseCover } from "@/components/courses/course-cover";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { reasonSchema } from "@/lib/validators";

export default function AdminCoursesPage() {
  const { currentUser, notify } = usePortal();
  const [courses, setCourses] = useState<Course[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "PENDING_REVIEW" | "APPROVED" | "REJECTED">("ALL");
  const [rejectTarget, setRejectTarget] = useState<{ id: string; title: string } | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadCourses = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const data = await apiRequest<{ courses: Course[] }>(`/api/courses?status=${filter}`);
      setCourses(data.courses);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load courses.", "error");
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [filter, notify]);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      loadCourses(initialLoading);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, filter]);

  async function handleApprove(id: string, title: string) {
    setBusyId(id);
    try {
      await apiRequest(`/api/admin/courses/${id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: "APPROVED" }),
      });
      notify(`"${title}" is now approved and live for parents.`, "success");
      await loadCourses();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Approval failed.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRejectSubmit() {
    if (!rejectTarget) return;
    const parsed = reasonSchema.safeParse({ reason });
    if (!parsed.success) {
      setReasonError(parsed.error.issues[0]?.message ?? "Enter a reason.");
      return;
    }
    setBusyId(rejectTarget.id);
    try {
      await apiRequest(`/api/admin/courses/${rejectTarget.id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: "REJECTED", reason: parsed.data.reason }),
      });
      notify(`"${rejectTarget.title}" rejected with reason.`, "info");
      setRejectTarget(null);
      setReason("");
      setReasonError(null);
      await loadCourses();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Rejection failed.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <DashboardShell allowedRole="ADMIN">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Admin Moderation
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Course Approvals
            </h1>
            <p className="mt-1 text-sm text-muted">
              Only approved courses appear in the public catalog. Edited courses automatically return here.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1">
            {(
              [
                { key: "ALL", label: "All" },
                { key: "PENDING_REVIEW", label: "Pending" },
                { key: "APPROVED", label: "Approved" },
                { key: "REJECTED", label: "Rejected" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === tab.key
                    ? "bg-brand text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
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
            icon={<ShieldCheck className="h-6 w-6" />}
            title="No courses in this queue"
            description="Switch filters to inspect courses in another status."
          />
        ) : (
          <div className={`space-y-4 transition-opacity duration-200 ${isUpdating ? "opacity-60" : "opacity-100"}`}>
            {courses.map((course) => (
              <Card key={course.id} className="overflow-hidden">
                <div className="grid md:grid-cols-12">
                  <div className="md:col-span-3">
                    <CourseCover course={course} className="h-44 w-full md:h-full" />
                  </div>
                  <div className="flex flex-col justify-between gap-4 p-5 md:col-span-9">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={course.status} />
                        <Badge tone="brand">{course.subject}</Badge>
                        <span className="font-display text-sm font-bold text-foreground">
                          {formatPrice(course.priceCents)} / session
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-foreground">
                        {course.title}
                      </h2>
                      <p className="text-xs text-muted">
                        Instructor:{" "}
                        <strong className="text-foreground">
                          {course.teacher?.fullName ?? "—"}
                        </strong>
                      </p>
                      <p className="text-sm text-muted">{course.description}</p>
                      {course.rejectionReason && (
                        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-800">
                          <strong>Rejection reason:</strong> {course.rejectionReason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                      {course.status !== "APPROVED" && (
                        <Button
                          size="sm"
                          loading={busyId === course.id}
                          onClick={() => handleApprove(course.id, course.title)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve Course
                        </Button>
                      )}
                      {course.status !== "REJECTED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                          onClick={() => {
                            setRejectTarget({ id: course.id, title: course.title });
                            setReason("");
                            setReasonError(null);
                          }}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject with Reason
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal
          open={!!rejectTarget}
          onClose={() => setRejectTarget(null)}
          title="Reject course"
          description={`Explain what needs to change in "${rejectTarget?.title ?? ""}".`}
        >
          <div className="space-y-4">
            <Textarea
              label="Rejection Reason"
              rows={3}
              placeholder="e.g., Add clearer syllabus details and grade level before resubmitting."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(null);
              }}
              error={reasonError ?? undefined}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={!!rejectTarget && busyId === rejectTarget.id}
                onClick={handleRejectSubmit}
              >
                Confirm Reject
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardShell>
  );
}
