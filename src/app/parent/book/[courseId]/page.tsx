"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { CourseCover } from "@/components/courses/course-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";
import { formatPrice, formatSlotRange } from "@/lib/utils";

export default function BookSlotPage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const { notify } = usePortal();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ course: Course }>(`/api/courses/${params.courseId}`);
      setCourse(data.course);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Course not found.");
      setCourse(null);
    } finally {
      setLoading(false);
    }
  }, [params.courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const upcomingSlots = course?.slots ?? [];

  async function handleConfirm() {
    setError(null);
    if (!selectedSlotId) {
      setError("Please select an available time slot first.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ slotId: selectedSlotId, notes: notes.trim() || undefined }),
      });
      notify("Slot booked successfully! No payment needed.", "success");
      router.push("/parent/bookings");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to book slot.";
      setError(msg);
      // Reload slots so if someone beat us to it (409 Conflict), UI reflects it instantly
      await loadCourse();
      setSelectedSlotId("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell allowedRole="PARENT">
      <div className="space-y-6">
        <Link
          href={course ? `/courses/${course.id}` : "/courses"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to course details
        </Link>

        {loading ? (
          <DashboardSkeleton />
        ) : !course || course.status !== "APPROVED" ? (
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="Course unavailable for booking"
            description={
              error || "This course is either pending review or no longer accepting bookings."
            }
            action={
              <Link href="/courses">
                <Button>Browse Approved Courses</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                  Reserve a Slot
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Pick your preferred time
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Each slot holds strictly one active booking. Cancelled slots become available again automatically.
                </p>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {upcomingSlots.length === 0 ? (
                <EmptyState
                  icon={<Clock className="h-6 w-6" />}
                  title="No upcoming slots"
                  description="The teacher hasn't added upcoming class times yet. Check back soon!"
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {upcomingSlots.map((slot) => {
                    const booked = !!slot.isBooked;
                    const selected = selectedSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={booked}
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setError(null);
                        }}
                        className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                          booked
                            ? "cursor-not-allowed border-border bg-surface-muted/60 opacity-65"
                            : selected
                            ? "border-brand bg-brand-soft/60 ring-1 ring-brand cursor-pointer"
                            : "border-border bg-surface hover:border-brand/40 cursor-pointer"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <Clock className={`h-4 w-4 ${selected ? "text-brand" : "text-muted"}`} />
                          {booked ? (
                            <Badge tone="neutral">Booked</Badge>
                          ) : selected ? (
                            <Badge tone="brand">Selected</Badge>
                          ) : (
                            <Badge tone="success">Open</Badge>
                          )}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">
                          {formatSlotRange(slot.startTime, slot.endTime)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              <Card className="p-5">
                <Textarea
                  label="Notes for the teacher (Optional)"
                  name="notes"
                  rows={3}
                  placeholder="Share student's grade level, topics to focus on, or exam dates..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Card>
            </div>

            <div className="lg:col-span-5">
              <Card className="sticky top-24 overflow-hidden">
                <CourseCover course={course} className="h-40 w-full" />
                <div className="space-y-4 p-6">
                  <div>
                    <Badge tone="brand">{course.subject}</Badge>
                    <h2 className="mt-2 font-display text-lg font-bold text-foreground">
                      {course.title}
                    </h2>
                    {course.teacher && (
                      <p className="mt-1 text-xs text-muted">
                        Tutor: <strong className="text-foreground">{course.teacher.fullName}</strong>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-y border-border py-3 text-sm">
                    <span className="text-muted">Class Fee</span>
                    <span className="font-display text-lg font-bold text-foreground">
                      {formatPrice(course.priceCents)}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-brand-soft/60 p-3 text-xs text-brand">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Database-enforced atomic reservation ensures zero double bookings even under simultaneous requests.
                    </span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    disabled={!selectedSlotId}
                    loading={submitting}
                    onClick={handleConfirm}
                  >
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    Confirm Booking
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
