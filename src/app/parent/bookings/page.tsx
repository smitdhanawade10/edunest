"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, Clock, Loader2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import type { Booking } from "@/lib/types";
import { formatDate, formatPrice, formatSlotRange } from "@/lib/utils";

export default function ParentBookingsPage() {
  const { currentUser, notify } = usePortal();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "CANCELLED">("ALL");
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async (isFirst = false) => {
    if (isFirst) setInitialLoading(true);
    else setIsUpdating(true);
    try {
      const url = filter === "ALL" ? "/api/bookings" : `/api/bookings?status=${filter}`;
      const data = await apiRequest<{ bookings: Booking[] }>(url);
      setBookings(data.bookings);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load bookings.", "error");
    } finally {
      setInitialLoading(false);
      setIsUpdating(false);
    }
  }, [filter, notify]);

  useEffect(() => {
    if (currentUser?.role === "PARENT") {
      loadBookings(initialLoading);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, filter]);

  async function handleConfirmCancel() {
    if (!cancelTargetId) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/bookings/${cancelTargetId}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: reason.trim() || "Cancelled by parent" }),
      });
      notify("Booking cancelled. The slot is now open again for others.", "success");
      setCancelTargetId(null);
      setReason("");
      await loadBookings();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not cancel booking.", "error");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <DashboardShell allowedRole="PARENT">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Parent Portal
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Bookings
            </h1>
            <p className="mt-1 text-sm text-muted">
              View your active and cancelled class reservations.
            </p>
          </div>

          <div className="flex gap-1.5 rounded-xl border border-border bg-surface p-1">
            {(["ALL", "ACTIVE", "CANCELLED"] as const).map((tab) => (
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
                {tab === "ALL" ? "All" : tab === "ACTIVE" ? "Active" : "Cancelled"}
              </button>
            ))}
          </div>
        </div>

        {isUpdating && !initialLoading && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Updating bookings...
          </div>
        )}

        {initialLoading ? (
          <DashboardSkeleton />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No bookings found"
            description={
              filter === "ALL"
                ? "You haven't booked any class slots yet."
                : `No ${filter.toLowerCase()} bookings right now.`
            }
            action={
              <Link href="/parent/courses">
                <Button>Browse Courses</Button>
              </Link>
            }
          />
        ) : (
          <div className={`space-y-3 transition-opacity duration-200 ${isUpdating ? "opacity-60" : "opacity-100"}`}>
            {bookings.map((booking) => {
              const slot = booking.slot;
              const course = slot?.course;
              return (
                <Card key={booking.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={booking.status} />
                        {course && <Badge tone="brand">{course.subject}</Badge>}
                        <span className="text-xs text-muted">
                          Booked {formatDate(booking.createdAt)}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-foreground">
                        {course?.title ?? "Course"}
                      </h2>
                      <p className="text-xs text-muted">
                        Tutor:{" "}
                        <strong className="text-foreground">
                          {course?.teacher?.fullName ?? "—"}
                        </strong>
                        {course && <> · Fee: <strong>{formatPrice(course.priceCents)}</strong></>}
                      </p>
                      {slot && (
                        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                          <Clock className="h-4 w-4 text-brand" />
                          {formatSlotRange(slot.startTime, slot.endTime)}
                        </p>
                      )}
                      {booking.notes && (
                        <p className="text-xs text-muted">Note: {booking.notes}</p>
                      )}
                      {booking.cancellationReason && (
                        <p className="text-xs font-medium text-rose-600">
                          Cancelled reason: {booking.cancellationReason}
                        </p>
                      )}
                    </div>

                    {booking.status === "ACTIVE" && (
                      <div className="shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                          onClick={() => setCancelTargetId(booking.id)}
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel Booking
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        <Modal
          open={!!cancelTargetId}
          onClose={() => {
            setCancelTargetId(null);
            setReason("");
          }}
          title="Cancel this booking?"
          description="The slot will be freed immediately so another parent can book it."
        >
          <div className="space-y-4">
            <Textarea
              label="Reason (Optional)"
              rows={3}
              placeholder="e.g., Schedule conflict, will re-book next week"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCancelTargetId(null);
                  setReason("");
                }}
              >
                Keep Booking
              </Button>
              <Button variant="danger" loading={cancelling} onClick={handleConfirmCancel}>
                Confirm Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardShell>
  );
}
