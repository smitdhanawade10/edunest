"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  PlusCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, EmptyState, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { Booking, Course } from "@/lib/types";
import { formatSlotRange } from "@/lib/utils";

export default function TeacherDashboardPage() {
  const { currentUser } = usePortal();
  const [courses, setCourses] = useState<Course[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "TEACHER") return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [coursesRes, bookingsRes] = await Promise.all([
          apiRequest<{ courses: Course[] }>("/api/courses?mine=true"),
          apiRequest<{ bookings: Booking[] }>("/api/bookings"),
        ]);
        if (active) {
          setCourses(coursesRes.courses);
          setBookings(bookingsRes.bookings);
        }
      } catch {
        // Leave empty arrays; dashboard shell handles auth
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentUser]);

  const approvalStatus = currentUser?.teacherProfile?.approvalStatus ?? "PENDING";
  const isApproved = approvalStatus === "APPROVED";
  const totalSlots = courses.reduce((sum, c) => sum + (c.slots?.length ?? 0), 0);
  const activeBookings = bookings.filter((b) => b.status === "ACTIVE");

  return (
    <DashboardShell allowedRole="TEACHER">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                Teacher Dashboard
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Welcome, {currentUser?.fullName.split(" ")[0]}
              </h1>
              <p className="mt-1 text-sm text-muted">
                Manage your courses, available class slots, and parent bookings.
              </p>
            </div>
            {isApproved && (
              <Link href="/teacher/courses/new">
                <Button>
                  <PlusCircle className="h-4 w-4" />
                  Create Course
                </Button>
              </Link>
            )}
          </div>

          {!isApproved && (
            <div
              className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                approvalStatus === "REJECTED"
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <AlertTriangle
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  approvalStatus === "REJECTED" ? "text-rose-600" : "text-amber-600"
                }`}
              />
              <div>
                <p className="font-semibold">
                  {approvalStatus === "REJECTED"
                    ? "Teacher application rejected"
                    : "Account pending admin approval"}
                </p>
                <p className="mt-0.5 opacity-90">
                  {approvalStatus === "REJECTED"
                    ? currentUser?.teacherProfile?.rejectionReason ||
                      "Please contact the portal administrator for more details."
                    : "Once an admin approves your teacher profile, you'll be able to create and publish courses for parents."}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Courses"
              value={courses.length}
              sublabel={`${courses.filter((c) => c.status === "APPROVED").length} approved`}
              icon={<BookOpen className="h-5 w-5" />}
            />
            <StatCard
              label="Pending Review"
              value={courses.filter((c) => c.status === "PENDING_REVIEW").length}
              sublabel="Awaiting admin approval"
              icon={<Clock className="h-5 w-5" />}
              tone="warning"
            />
            <StatCard
              label="Upcoming Slots"
              value={totalSlots}
              sublabel="Across all courses"
              icon={<Clock className="h-5 w-5" />}
            />
            <StatCard
              label="Active Bookings"
              value={activeBookings.length}
              sublabel="Confirmed parent seats"
              icon={<CalendarCheck className="h-5 w-5" />}
              tone="success"
            />
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Recent Bookings Received
              </h2>
              <Link
                href="/teacher/bookings"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {bookings.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="h-6 w-6" />}
                title="No bookings yet"
                description="Once your approved courses have open time slots, parent bookings will appear here."
                action={
                  isApproved ? (
                    <Link href="/teacher/courses">
                      <Button variant="outline">Manage Courses &amp; Slots</Button>
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 4).map((booking) => (
                  <Card key={booking.id} className="p-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-semibold text-foreground">
                          {booking.slot?.course?.title ?? "Course"}
                        </p>
                        <p className="text-xs text-muted">
                          Parent:{" "}
                          <strong className="text-foreground">
                            {booking.parent?.fullName ?? "—"}
                          </strong>
                          {booking.slot && (
                            <> · {formatSlotRange(booking.slot.startTime, booking.slot.endTime)}</>
                          )}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardShell>
  );
}
