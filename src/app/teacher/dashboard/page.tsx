"use client";

import React from "react";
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
import { Card, EmptyState, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { formatSlotRange } from "@/lib/utils";

export default function TeacherDashboardPage() {
  const { currentUser, courses, slots, bookings, getUserById, getSlotById, getCourseById } =
    usePortal();

  const myCourses = currentUser
    ? courses.filter((c) => c.teacherId === currentUser.id)
    : [];
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const mySlots = slots.filter((s) => myCourseIds.has(s.courseId));
  const mySlotIds = new Set(mySlots.map((s) => s.id));
  const myBookings = bookings.filter((b) => mySlotIds.has(b.slotId));
  const activeBookings = myBookings.filter((b) => b.status === "ACTIVE");

  const approvalStatus = currentUser?.teacherProfile?.approvalStatus ?? "PENDING";
  const isApproved = approvalStatus === "APPROVED";

  return (
    <DashboardShell allowedRole="TEACHER">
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

        {/* Approval Notice Banner */}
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
            value={myCourses.length}
            sublabel={`${myCourses.filter((c) => c.status === "APPROVED").length} approved`}
            icon={<BookOpen className="h-5 w-5" />}
          />
          <StatCard
            label="Pending Review"
            value={myCourses.filter((c) => c.status === "PENDING_REVIEW").length}
            sublabel="Awaiting admin approval"
            icon={<Clock className="h-5 w-5" />}
            tone="warning"
          />
          <StatCard
            label="Total Slots"
            value={mySlots.length}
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

          {myBookings.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="h-6 w-6" />}
              title="No bookings yet"
              description="Once your approved courses have open time slots, parent bookings will appear here."
              action={
                isApproved ? (
                  <Link href="/teacher/courses">
                    <Button variant="outline">Manage Courses & Slots</Button>
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-3">
              {myBookings.slice(0, 4).map((booking) => {
                const slot = getSlotById(booking.slotId);
                const course = slot ? getCourseById(slot.courseId) : undefined;
                const parent = getUserById(booking.parentId);
                return (
                  <Card key={booking.id} className="p-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-semibold text-foreground">{course?.title ?? "Course"}</p>
                        <p className="text-xs text-muted">
                          Parent: <strong className="text-foreground">{parent?.fullName ?? "—"}</strong>
                          {slot && <> · {formatSlotRange(slot.startTime, slot.endTime)}</>}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
