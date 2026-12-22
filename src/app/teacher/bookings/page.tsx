"use client";

import React from "react";
import { CalendarCheck, Clock } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, EmptyState } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { formatDate, formatPrice, formatSlotRange } from "@/lib/utils";

export default function TeacherBookingsPage() {
  const { currentUser, courses, slots, bookings, getUserById } = usePortal();

  const myCourses = currentUser
    ? courses.filter((c) => c.teacherId === currentUser.id)
    : [];
  const courseMap = new Map(myCourses.map((c) => [c.id, c]));
  const mySlots = slots.filter((s) => courseMap.has(s.courseId));
  const slotMap = new Map(mySlots.map((s) => [s.id, s]));

  const myBookings = bookings
    .filter((b) => slotMap.has(b.slotId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <DashboardShell allowedRole="TEACHER">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Teacher Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Bookings Received
          </h1>
          <p className="mt-1 text-sm text-muted">
            See every parent reservation across your own courses. You cannot view other teachers&apos; bookings.
          </p>
        </div>

        {myBookings.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No bookings received yet"
            description="When parents reserve slots in your approved courses, their booking details will appear here."
          />
        ) : (
          <div className="space-y-3">
            {myBookings.map((booking) => {
              const slot = slotMap.get(booking.slotId);
              const course = slot ? courseMap.get(slot.courseId) : undefined;
              const parent = getUserById(booking.parentId);
              return (
                <Card key={booking.id} className="p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={booking.status} />
                        {course && <Badge tone="brand">{course.subject}</Badge>}
                        <span className="text-xs text-muted">
                          Booked {formatDate(booking.createdAt)}
                        </span>
                      </div>
                      <h2 className="font-display text-base font-bold text-foreground">
                        {course?.title ?? "Course"}
                      </h2>
                      <p className="text-xs text-muted">
                        Parent: <strong className="text-foreground">{parent?.fullName ?? "—"}</strong>{" "}
                        {parent && <>({parent.email})</>}
                      </p>
                      {slot && (
                        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                          <Clock className="h-4 w-4 text-brand" />
                          {formatSlotRange(slot.startTime, slot.endTime)}
                        </p>
                      )}
                      {booking.notes && (
                        <p className="text-xs text-muted">Student note: {booking.notes}</p>
                      )}
                      {booking.cancellationReason && (
                        <p className="text-xs font-medium text-rose-600">
                          Cancelled: {booking.cancellationReason}
                        </p>
                      )}
                    </div>
                    {course && (
                      <span className="font-display text-lg font-bold text-foreground">
                        {formatPrice(course.priceCents)}
                      </span>
                    )}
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
