"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarClock, Clock, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { formatSlotRange } from "@/lib/utils";
import { slotSchema } from "@/lib/validators";

function defaultTomorrowDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0] ?? "";
}

export default function ManageSlotsPage() {
  const params = useParams<{ id: string }>();
  const {
    currentUser,
    getCourseById,
    slots,
    getActiveBookingForSlot,
    getUserById,
    addSlot,
    deleteSlot,
    notify,
  } = usePortal();

  const course = getCourseById(params.id);
  const ownsCourse = course && currentUser && course.teacherId === currentUser.id;

  const [date, setDate] = useState(defaultTomorrowDate);
  const [startTime, setStartTime] = useState("17:00");
  const [endTime, setEndTime] = useState("18:00");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const courseSlots = course
    ? slots
        .filter((s) => s.courseId === course.id)
        .sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )
    : [];

  function handleAdd(e: React.FormEvent) {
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
    const startIso = new Date(`${date}T${startTime}`).toISOString();
    const endIso = new Date(`${date}T${endTime}`).toISOString();
    const res = addSlot(course.id, startIso, endIso);
    if (!res.ok) {
      notify(res.error ?? "Unable to add slot.", "error");
      return;
    }
    notify("Time slot added!", "success");
  }

  function handleDelete(slotId: string) {
    const res = deleteSlot(slotId);
    if (!res.ok) {
      notify(res.error ?? "Unable to remove slot.", "error");
    } else {
      notify("Slot removed.", "info");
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

        {!ownsCourse ? (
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
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4" />
                  Add Slot
                </Button>
              </form>
            </Card>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-bold text-foreground">
                Scheduled Slots ({courseSlots.length})
              </h2>
              {courseSlots.length === 0 ? (
                <EmptyState
                  icon={<Clock className="h-6 w-6" />}
                  title="No slots added yet"
                  description="Use the form above to publish available class times."
                />
              ) : (
                <div className="space-y-2.5">
                  {courseSlots.map((slot) => {
                    const activeBooking = getActiveBookingForSlot(slot.id);
                    const bookedParent = activeBooking
                      ? getUserById(activeBooking.parentId)
                      : undefined;
                    return (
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
                            {activeBooking ? (
                              <Badge tone="brand">Booked</Badge>
                            ) : (
                              <Badge tone="success">Open</Badge>
                            )}
                          </div>
                          {bookedParent && (
                            <p className="text-xs text-muted">
                              Reserved by <strong>{bookedParent.fullName}</strong> ({bookedParent.email})
                            </p>
                          )}
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!!activeBooking}
                          onClick={() => handleDelete(slot.id)}
                          className="text-rose-600 hover:bg-rose-50 disabled:text-zinc-400"
                          title={
                            activeBooking
                              ? "Cannot delete a slot with an active booking"
                              : "Remove slot"
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
