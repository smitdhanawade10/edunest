"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, Clock, Compass } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { Booking, Course } from "@/lib/types";
import { formatPrice, formatSlotRange } from "@/lib/utils";

export default function ParentDashboardPage() {
  const { currentUser } = usePortal();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "PARENT") return;
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [bookingsRes, coursesRes] = await Promise.all([
          apiRequest<{ bookings: Booking[] }>("/api/bookings"),
          apiRequest<{ courses: Course[] }>("/api/courses"),
        ]);
        if (active) {
          setBookings(bookingsRes.bookings);
          setApprovedCount(coursesRes.courses.length);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentUser]);

  const upcomingBookings = bookings
    .filter(
      (b) =>
        b.status === "ACTIVE" &&
        b.slot &&
        new Date(b.slot.startTime).getTime() > Date.now()
    )
    .sort(
      (a, b) =>
        new Date(a.slot?.startTime ?? 0).getTime() -
        new Date(b.slot?.startTime ?? 0).getTime()
    );
  const cancelledCount = bookings.filter((b) => b.status === "CANCELLED").length;

  return (
    <DashboardShell allowedRole="PARENT">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Parent Dashboard
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Hello, {currentUser?.fullName.split(" ")[0]}
              </h1>
              <p className="mt-1 text-sm text-muted">
                Track upcoming classes, book open slots, and manage your schedule.
              </p>
            </div>
            <Link href="/parent/courses">
              <Button>
                <Compass className="h-4 w-4" />
                Browse Courses
              </Button>
            </Link>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Upcoming Bookings"
              value={upcomingBookings.length}
              sublabel="Active future sessions"
              icon={<CalendarCheck className="h-5 w-5" />}
              tone="success"
            />
            <StatCard
              label="Approved Courses"
              value={approvedCount}
              sublabel="Ready to book now"
              icon={<BookOpen className="h-5 w-5" />}
            />
            <StatCard
              label="Cancelled Bookings"
              value={cancelledCount}
              sublabel="Slots returned to open pool"
              icon={<Clock className="h-5 w-5" />}
              tone="warning"
            />
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Upcoming Classes
              </h2>
              <Link
                href="/parent/bookings"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="h-6 w-6" />}
                title="No upcoming classes yet"
                description="Explore our approved courses and reserve a time slot that works for your schedule."
                action={
                  <Link href="/parent/courses">
                    <Button>Find a Course</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {upcomingBookings.slice(0, 4).map((booking) => {
                  const slot = booking.slot;
                  const course = slot?.course;
                  return (
                    <Card key={booking.id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-bold text-foreground">
                            {course?.title ?? "Course"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            with {course?.teacher?.fullName ?? "Tutor"} · {course?.subject}
                          </p>
                        </div>
                        <StatusBadge status={booking.status} />
                      </div>
                      {slot && (
                        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                            <Clock className="h-3.5 w-3.5 text-brand" />
                            {formatSlotRange(slot.startTime, slot.endTime)}
                          </span>
                          {course && (
                            <span className="font-semibold text-brand">
                              {formatPrice(course.priceCents)}
                            </span>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
