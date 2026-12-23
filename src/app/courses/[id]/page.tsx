"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CourseCover } from "@/components/courses/course-cover";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/card";
import { usePortal } from "@/components/providers/portal-provider";
import { apiRequest } from "@/lib/api-client";
import type { Course } from "@/lib/types";
import { formatPrice, formatSlotRange, getInitials } from "@/lib/utils";

export default function CourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const { currentUser } = usePortal();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest<{ course: Course }>(`/api/courses/${params.id}`);
        if (active) setCourse(data.course);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Course not found.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  const upcomingSlots = course?.slots ?? [];
  const teacher = course?.teacher;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/courses"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to courses
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-64 rounded-3xl" />
            <div className="skeleton h-40 rounded-2xl" />
          </div>
        ) : !course || error ? (
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="Course not available"
            description={
              error ||
              "This course may have been removed, edited for re-approval, or doesn't exist."
            }
            action={
              <Link href="/courses">
                <Button>Browse approved courses</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Details */}
            <div className="animate__animated animate__fadeInUp space-y-6 lg:col-span-8">
              <div className="overflow-hidden rounded-3xl border border-border bg-surface">
                <CourseCover course={course} className="aspect-[16/9] max-h-80 w-full" />
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{course.subject}</Badge>
                    {course.status !== "APPROVED" && <StatusBadge status={course.status} />}
                  </div>

                  <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {course.title}
                  </h1>

                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                    {course.description}
                  </p>

                  {course.rejectionReason && (
                    <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                      <p className="font-semibold">Admin review note:</p>
                      <p className="mt-0.5">{course.rejectionReason}</p>
                    </div>
                  )}
                </div>
              </div>

              {teacher && (
                <Card className="p-6">
                  <h2 className="font-display text-lg font-bold text-foreground">
                    About your tutor
                  </h2>
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft font-display text-lg font-bold text-brand">
                      {getInitials(teacher.fullName)}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-base font-bold text-foreground">
                          {teacher.fullName}
                        </p>
                        {teacher.teacherProfile?.approvalStatus === "APPROVED" && (
                          <Badge tone="success">
                            <ShieldCheck className="h-3 w-3" />
                            Verified Tutor
                          </Badge>
                        )}
                      </div>
                      {teacher.teacherProfile && (
                        <p className="text-xs font-medium text-muted">
                          {teacher.teacherProfile.subjects || course.subject}
                          {teacher.teacherProfile.experienceYears != null
                            ? ` · ${teacher.teacherProfile.experienceYears} years experience`
                            : ""}
                        </p>
                      )}
                      <p className="text-sm leading-relaxed text-muted">
                        {teacher.bio ||
                          "Passionate educator dedicated to personalized student growth."}
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Right Booking Card */}
            <div className="animate__animated animate__fadeInRight anim-delay-1 lg:col-span-4">
              <Card className="sticky top-24 p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Session Fee
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-foreground">
                  {formatPrice(course.priceCents)}
                  <span className="text-sm font-normal text-muted"> / session</span>
                </p>
                <p className="mt-1 text-xs text-muted">No online payment needed to reserve.</p>

                <div className="mt-5 border-t border-border pt-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-foreground">
                      Upcoming Slots
                    </h3>
                    <span className="text-xs text-muted">
                      {upcomingSlots.filter((s) => !s.isBooked).length} open
                    </span>
                  </div>

                  {upcomingSlots.length === 0 ? (
                    <p className="rounded-xl bg-background p-3.5 text-center text-xs text-muted">
                      No upcoming slots added yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {upcomingSlots.slice(0, 5).map((slot) => (
                        <div
                          key={slot.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                            slot.isBooked
                              ? "border-border bg-surface-muted/70 text-muted"
                              : "border-brand/20 bg-brand-soft/45 text-foreground"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-brand" />
                            {formatSlotRange(slot.startTime, slot.endTime)}
                          </span>
                          {slot.isBooked ? (
                            <Badge tone="neutral" className="text-[10px]">
                              Booked
                            </Badge>
                          ) : (
                            <Badge tone="success" className="text-[10px]">
                              Open
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-2.5">
                  {currentUser?.role === "PARENT" ? (
                    <Link href={`/parent/book/${course.id}`} className="block">
                      <Button
                        className="w-full"
                        size="lg"
                        disabled={course.status !== "APPROVED"}
                      >
                        <CheckCircle2 className="h-4.5 w-4.5" />
                        Book a Slot
                      </Button>
                    </Link>
                  ) : currentUser?.role === "TEACHER" &&
                    currentUser.id === course.teacherId ? (
                    <div className="grid gap-2">
                      <Link href={`/teacher/courses/${course.id}/slots`}>
                        <Button className="w-full">Manage Slots</Button>
                      </Link>
                      <Link href={`/teacher/courses/${course.id}/edit`}>
                        <Button variant="outline" className="w-full">
                          Edit Course
                        </Button>
                      </Link>
                    </div>
                  ) : currentUser ? (
                    <div className="rounded-xl border border-border bg-background p-3 text-center text-xs text-muted">
                      <UserIcon className="mx-auto mb-1 h-4 w-4 text-muted" />
                      Only <strong>Parent</strong> accounts can book class slots.
                    </div>
                  ) : (
                    <>
                      <Link href={`/login?next=/parent/book/${course.id}`} className="block">
                        <Button className="w-full" size="lg">
                          Log in to Book a Slot
                        </Button>
                      </Link>
                      <Link href="/signup?role=PARENT" className="block">
                        <Button variant="outline" className="w-full">
                          Create Parent Account
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
