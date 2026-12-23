"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { usePortal } from "@/components/providers/portal-provider";
import { Card, DashboardSkeleton, StatCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/api-client";
import type { AdminStats, Course, User } from "@/lib/types";

export default function AdminDashboardPage() {
  const { currentUser } = usePortal();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingTeachers, setPendingTeachers] = useState<User[]>([]);
  const [pendingCourses, setPendingCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "ADMIN") return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [statsRes, usersRes, coursesRes] = await Promise.all([
          apiRequest<{ stats: AdminStats }>("/api/admin/stats"),
          apiRequest<{ users: User[] }>("/api/admin/users?role=TEACHER"),
          apiRequest<{ courses: Course[] }>("/api/courses?status=PENDING_REVIEW"),
        ]);
        if (active) {
          setStats(statsRes.stats);
          setPendingTeachers(
            usersRes.users.filter((u) => u.teacherProfile?.approvalStatus === "PENDING")
          );
          setPendingCourses(coursesRes.courses);
        }
      } catch {
        // Leave default empty state
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [currentUser]);

  return (
    <DashboardShell allowedRole="ADMIN">
      {loading || !stats ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Pending Teachers"
              value={stats.pendingTeachers}
              sublabel="Awaiting verification"
              icon={<UserCheck className="h-5 w-5" />}
              tone={stats.pendingTeachers > 0 ? "warning" : "default"}
            />
            <StatCard
              label="Pending Courses"
              value={stats.pendingCourses}
              sublabel="New or edited submissions"
              icon={<BookOpen className="h-5 w-5" />}
              tone={stats.pendingCourses > 0 ? "warning" : "default"}
            />
            <StatCard
              label="Total Users"
              value={stats.totalUsers}
              sublabel={`${stats.blockedUsers} blocked`}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="Active Bookings"
              value={stats.activeBookings}
              sublabel={`${stats.totalBookings} total bookings`}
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
                        <p className="text-xs text-muted">
                          {teacher.teacherProfile?.subjects || "General Studies"}
                        </p>
                      </div>
                      <Badge tone="warning">Pending</Badge>
                    </div>
                  ))
                )}
              </div>
              <Link
                href="/admin/teachers"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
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
              <Link
                href="/admin/courses"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                Review courses
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          </div>

          {stats.blockedUsers > 0 && (
            <Card className="flex items-center justify-between gap-4 border-rose-200 bg-rose-50/70 p-4">
              <div className="flex items-center gap-3">
                <ShieldAlert className="h-5 w-5 text-rose-600" />
                <p className="text-sm text-rose-900">
                  <strong>{stats.blockedUsers}</strong> user{" "}
                  {stats.blockedUsers === 1 ? "account is" : "accounts are"} currently blocked from accessing the portal.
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
      )}
    </DashboardShell>
  );
}
