"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarClock, Clock, Loader2, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { Course, TimeSlot } from "@/lib/types";
import { formatSlotRange } from "@/lib/utils";
import { slotSchema } from "@/lib/validators";

function defaultTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0] ?? "";
}

export default function ManageSlotsPage() {
  const params = useParams<{ id: string }>();
  const { currentUser, notify } = usePortal();

  const [course, setCourse] = useState<Course | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [adding, setAdding] = useState(false);

  const [date, setDate] = useState(defaultTomorrowDate);
  const [startTime, setStartTime] = useState("17:00");
  const [endTime, setEndTime] = useState("18:00");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadData = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const [courseRes, slotsRes] = await Promise.all([
        apiRequest<{ course: Course }>(`/api/courses/${params.id}`),
        apiRequest<{ slots: TimeSlot[] }>(`/api/courses/${params.id}/slots`),
      ]);
      setCourse(courseRes.course);
      setSlots(slotsRes.slots);
    } catch {
      setCourse(null);
      setSlots([]);
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (currentUser?.role === "TEACHER") {
      loadData(true);
    }
  }, [currentUser, loadData]);

  const ownsCourse = course && currentUser && course.teacherId === currentUser.id;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!course) return;
    const parsed = slotSchema.safeParse({ date, startTime, endTime });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setAdding(true);
    try {
      await apiRequest(`/api/courses/${course.id}/slots`, {
        method: "POST",
        body: JSON.stringify({
          startTime: new Date(`${date}T${startTime}`).toISOString(),
          endTime: new Date(`${date}T${endTime}`).toISOString(),
        }),
      });
      notify("Time slot added!", "success");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to add slot.", "error");
    } finally {
      setAdding(false);
    }
  }

  async function handleDelete(slotId: string) {
    try {
      await apiRequest(`/api/slots/${slotId}`, { method: "DELETE" });
      notify("Slot removed.", "info");
      await loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to remove slot.", "error");
    }
  }

  return (
    <DashboardShell allowedRole="TEACHER">
      <div className="max-w-4xl space-y-6">
        <Link
          href="/teacher/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my courses
        </Link>

        {initialLoading ? (
          <DashboardSkeleton />
        ) : !ownsCourse ? (
          <EmptyState
            icon={<CalendarClock className="h-6 w-6" />}
            title="Course not found"
            description="You can only manage slots for your own courses."
            action={
              <Link href="/teacher/courses">
                <Button variant="outline">Back to My Courses</Button>
              </Link>
            }
          />
        ) : (
          <>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{course.subject}</Badge>
                <StatusBadge status={course.status} />
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Manage Slots · {course.title}
              </h1>
              <p className="text-sm text-muted">
                Add future time slots parents can reserve. Slots with active bookings cannot be deleted.
              </p>
            </div>

            <Card className="p-6">
              <h2 className="font-display text-base font-bold text-foreground">
                Add a new time slot
              </h2>
              <form
                onSubmit={handleAdd}
                className="mt-4 grid gap-4 sm:grid-cols-4 sm:items-end"
                noValidate
              >
                <Input
                  label="Date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  error={errors.date}
                />
                <Input
                  label="Start Time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  error={errors.startTime}
                />
                <Input
                  label="End Time"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  error={errors.endTime}
                />
                <Button type="submit" className="w-full" loading={adding}>
                  <Plus className="h-4 w-4" />
                  Add Slot
                </Button>
              </form>
            </Card>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Scheduled Slots ({slots.length})
                </h2>
                {isUpdating && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Updating...
                  </span>
                )}
              </div>
              {slots.length === 0 ? (
                <EmptyState
                  icon={<Clock className="h-6 w-6" />}
                  title="No slots added yet"
                  description="Use the form above to publish available class times."
                />
              ) : (
                <div className="space-y-2.5">
                  {slots.map((slot) => (
                    <Card
                      key={slot.id}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Clock className="h-4 w-4 text-brand" />
                          <span className="text-sm font-semibold text-foreground">
                            {formatSlotRange(slot.startTime, slot.endTime)}
                          </span>
                          {slot.isBooked ? (
                            <Badge tone="brand">Booked</Badge>
                          ) : (
                            <Badge tone="success">Open</Badge>
                          )}
                        </div>
                        {slot.bookedBy && (
                          <p className="text-xs text-muted">
                            Reserved by <strong>{slot.bookedBy.fullName}</strong> ({slot.bookedBy.email})
                          </p>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={!!slot.isBooked}
                        onClick={() => handleDelete(slot.id)}
                        className="text-rose-600 hover:bg-rose-50 disabled:text-zinc-400"
                        title={
                          slot.isBooked
                            ? "Cannot delete a slot with an active booking"
                            : "Remove slot"
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
