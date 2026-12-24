"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, UserCheck, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/lib/types";
import { formatDate, getInitials } from "@/lib/utils";
import { reasonSchema } from "@/lib/validators";

export default function AdminTeachersPage() {
  const { currentUser, notify } = usePortal();
  const [teachers, setTeachers] = useState<User[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string } | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadTeachers = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const data = await apiRequest<{ users: User[] }>("/api/admin/users?role=TEACHER");
      setTeachers(data.users);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not load teachers.", "error");
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [notify]);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      loadTeachers(initialLoading);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const visibleTeachers = teachers.filter((u) =>
    filter === "ALL" ? true : u.teacherProfile?.approvalStatus === filter
  );

  async function handleApprove(id: string, name: string) {
    setBusyId(id);
    try {
      await apiRequest(`/api/admin/teachers/${id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: "APPROVED" }),
      });
      notify(`${name} approved! They can now publish courses.`, "success");
      await loadTeachers();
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
      await apiRequest(`/api/admin/teachers/${rejectTarget.id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: "REJECTED", reason: parsed.data.reason }),
      });
      notify(`${rejectTarget.name} rejected with reason.`, "info");
      setRejectTarget(null);
      setReason("");
      setReasonError(null);
      await loadTeachers();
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
              Teacher Approvals
            </h1>
            <p className="mt-1 text-sm text-muted">
              Approve verified educators or reject applications with a clear reason.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface p-1">
            {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === tab
                    ? "bg-brand text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {isUpdating && !initialLoading && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Updating teachers...
          </div>
        )}

        {initialLoading ? (
          <DashboardSkeleton />
        ) : visibleTeachers.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="h-6 w-6" />}
            title="No teachers in this view"
            description="Switch filters to see other teacher applications."
          />
        ) : (
          <div className={`space-y-3 transition-opacity duration-200 ${isUpdating ? "opacity-60" : "opacity-100"}`}>
            {visibleTeachers.map((teacher) => {
              const profile = teacher.teacherProfile;
              return (
                <Card key={teacher.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft font-display text-sm font-bold text-brand">
                        {getInitials(teacher.fullName)}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-base font-bold text-foreground">
                            {teacher.fullName}
                          </h2>
                          <StatusBadge status={profile?.approvalStatus ?? "PENDING"} />
                          {teacher.isBlocked && <StatusBadge status="BLOCKED" />}
                        </div>
                        <p className="text-xs text-muted">
                          {teacher.email} · Joined {formatDate(teacher.createdAt)}
                        </p>
                        {profile && (
                          <p className="text-xs font-medium text-foreground">
                            Subjects: {profile.subjects || "General"} ·{" "}
                            {profile.experienceYears ?? 0} yrs experience
                          </p>
                        )}
                        {teacher.bio && (
                          <p className="max-w-2xl text-sm text-muted">{teacher.bio}</p>
                        )}
                        {profile?.rejectionReason && (
                          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-800">
                            <strong>Rejection reason:</strong> {profile.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {profile?.approvalStatus !== "APPROVED" && (
                        <Button
                          size="sm"
                          loading={busyId === teacher.id}
                          onClick={() => handleApprove(teacher.id, teacher.fullName)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </Button>
                      )}
                      {profile?.approvalStatus !== "REJECTED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                          onClick={() => {
                            setRejectTarget({ id: teacher.id, name: teacher.fullName });
                            setReason("");
                            setReasonError(null);
                          }}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Modal
          open={!!rejectTarget}
          onClose={() => setRejectTarget(null)}
          title={`Reject ${rejectTarget?.name ?? "teacher"}`}
          description="Provide a helpful reason so the teacher knows what to update or clarify."
        >
          <div className="space-y-4">
            <Textarea
              label="Rejection Reason"
              rows={3}
              placeholder="e.g., Please provide teaching credentials or subject specialization details."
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
