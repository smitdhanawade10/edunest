"use client";

import React, { useEffect, useState } from "react";
import { CalendarCheck, Clock } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { Booking } from "@/lib/types";
import { formatDate, formatPrice, formatSlotRange } from "@/lib/utils";

export default function TeacherBookingsPage() {
  const { currentUser, notify } = usePortal();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "TEACHER") return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const data = await apiRequest<{ bookings: Booking[] }>("/api/bookings");
        if (active) setBookings(data.bookings);
      } catch (err) {
        if (active) notify(err instanceof Error ? err.message : "Failed to load bookings.", "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentUser, notify]);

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

        {loading ? (
          <DashboardSkeleton />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No bookings received yet"
            description="When parents reserve slots in your approved courses, their booking details will appear here."
          />
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => {
              const slot = booking.slot;
              const course = slot?.course;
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
                        Parent:{" "}
                        <strong className="text-foreground">
                          {booking.parent?.fullName ?? "—"}
                        </strong>{" "}
                        {booking.parent && <>({booking.parent.email})</>}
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
