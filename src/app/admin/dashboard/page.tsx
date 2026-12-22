"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const { users, courses, bookings, resetDemoData } = usePortal();

  const pendingTeachers = users.filter(
    (u) => u.role === "TEACHER" && u.teacherProfile?.approvalStatus === "PENDING"
  );
  const pendingCourses = courses.filter((c) => c.status === "PENDING_REVIEW");
  const blockedUsers = users.filter((u) => u.isBlocked);
  const activeBookings = bookings.filter((b) => b.status === "ACTIVE");

  return (
    <DashboardShell allowedRole="ADMIN">
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Admin Overview
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Portal Control Center
            </h1>
            <p className="mt-1 text-sm text-muted">
              Review pending teachers and courses, manage users, and oversee bookings.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Pending Teachers"
            value={pendingTeachers.length}
            sublabel="Awaiting verification"
            icon={<UserCheck className="h-5 w-5" />}
            tone={pendingTeachers.length > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Pending Courses"
            value={pendingCourses.length}
            sublabel="New or edited submissions"
            icon={<BookOpen className="h-5 w-5" />}
            tone={pendingCourses.length > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Total Users"
            value={users.length}
            sublabel={`${blockedUsers.length} blocked`}
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            label="Active Bookings"
            value={activeBookings.length}
            sublabel={`${bookings.length} total bookings`}
            icon={<CalendarCheck className="h-5 w-5" />}
            tone="success"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Teacher Approval Queue
              </h2>
              <Badge tone={pendingTeachers.length > 0 ? "warning" : "success"}>
                {pendingTeachers.length} pending
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              Teachers cannot publish courses until approved here.
            </p>
            <div className="mt-4 space-y-2.5">
              {pendingTeachers.length === 0 ? (
                <p className="rounded-xl bg-background p-4 text-center text-xs text-muted">
                  All caught up — no pending teacher applications.
                </p>
              ) : (
                pendingTeachers.slice(0, 3).map((teacher) => (
                  <div
                    key={teacher.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{teacher.fullName}</p>
                      <p className="text-xs text-muted">{teacher.teacherProfile?.subjects}</p>
                    </div>
                    <Badge tone="warning">Pending</Badge>
                  </div>
                ))
              )}
            </div>
            <Link href="/admin/teachers" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
              Review teachers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Course Approval Queue
              </h2>
              <Badge tone={pendingCourses.length > 0 ? "warning" : "success"}>
                {pendingCourses.length} pending
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              Both new and edited courses return here before going live.
            </p>
            <div className="mt-4 space-y-2.5">
              {pendingCourses.length === 0 ? (
                <p className="rounded-xl bg-background p-4 text-center text-xs text-muted">
                  All caught up — no courses awaiting review.
                </p>
              ) : (
                pendingCourses.slice(0, 3).map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-3"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {course.title}
                      </p>
                      <p className="text-xs text-muted">{course.subject}</p>
                    </div>
                    <Badge tone="warning">Review</Badge>
                  </div>
                ))
              )}
            </div>
            <Link href="/admin/courses" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
              Review courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </div>

        {blockedUsers.length > 0 && (
          <Card className="flex items-center justify-between gap-4 border-rose-200 bg-rose-50/70 p-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-5 w-5 text-rose-600" />
              <p className="text-sm text-rose-900">
                <strong>{blockedUsers.length}</strong> user{" "}
                {blockedUsers.length === 1 ? "account is" : "accounts are"} currently blocked from accessing the portal.
              </p>
            </div>
            <Link href="/admin/users">
              <Button variant="outline" size="sm">
                Manage Users
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
