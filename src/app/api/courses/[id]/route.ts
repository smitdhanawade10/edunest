import { NextResponse } from "next/server";
import { z } from "zod";
import { CourseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getOptionalAuth, requireAuth } from "@/lib/auth";
import { createPresignedDownloadUrl, validateCoverKeyOwnership } from "@/lib/s3";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";
import { pickCoverTheme } from "@/lib/utils";

const updateCourseApiSchema = z.object({
  title: z.string().trim().min(4).max(100),
  subject: z.string().trim().min(2).max(50),
  description: z.string().trim().min(20).max(1500),
  priceCents: z.number().int().min(0).max(10_000_000),
  coverImageKey: z.string().trim().optional().nullable(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = await getOptionalAuth();

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            bio: true,
            isBlocked: true,
            teacherProfile: {
              select: {
                subjects: true,
                experienceYears: true,
                approvalStatus: true,
              },
            },
          },
        },
        slots: {
          where: { startTime: { gt: new Date() } },
          orderBy: { startTime: "asc" },
          include: {
            bookings: {
              where: { status: "ACTIVE" },
              select: { id: true },
            },
          },
        },
      },
    });

    if (!course) {
      throw new HttpError(404, "Course not found.");
    }

    const isPubliclyApproved =
      course.status === CourseStatus.APPROVED &&
      !course.teacher.isBlocked &&
      course.teacher.teacherProfile?.approvalStatus === "APPROVED";

    const isOwner = auth?.id === course.teacherId;
    const isAdmin = auth?.role === "ADMIN";

    if (!isPubliclyApproved && !isOwner && !isAdmin) {
      throw new HttpError(404, "Course not available.");
    }

    const coverImageUrl = await createPresignedDownloadUrl(course.coverImageKey);

    return NextResponse.json({
      course: {
        id: course.id,
        teacherId: course.teacherId,
        title: course.title,
        subject: course.subject,
        description: course.description,
        priceCents: course.priceCents,
        coverImageKey: course.coverImageKey,
        coverImageUrl,
        coverTheme: pickCoverTheme(course.subject),
        status: course.status,
        rejectionReason: course.rejectionReason,
        reviewedAt: course.reviewedAt,
        createdAt: course.createdAt,
        updatedAt: course.updatedAt,
        teacher: course.teacher,
        slots: course.slots.map((s) => ({
          id: s.id,
          courseId: s.courseId,
          startTime: s.startTime,
          endTime: s.endTime,
          isBooked: s.bookings.length > 0,
        })),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const teacher = await requireAuth(["TEACHER"]);

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpError(404, "Course not found.");
    }
    if (existing.teacherId !== teacher.id) {
      throw new HttpError(403, "You can only edit your own courses.");
    }

    const body = await readJsonBody(req);
    const parsed = updateCourseApiSchema.parse(body);

    if (parsed.coverImageKey && parsed.coverImageKey !== existing.coverImageKey) {
      await validateCoverKeyOwnership(parsed.coverImageKey, teacher.id);
    }

    // Assignment requirement: every edited course goes back for admin approval
    const course = await prisma.course.update({
      where: { id },
      data: {
        title: parsed.title,
        subject: parsed.subject,
        description: parsed.description,
        priceCents: parsed.priceCents,
        coverImageKey:
          parsed.coverImageKey === undefined
            ? existing.coverImageKey
            : parsed.coverImageKey,
        status: CourseStatus.PENDING_REVIEW,
        rejectionReason: null,
        reviewedAt: null,
      },
    });

    return NextResponse.json({ course });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const teacher = await requireAuth(["TEACHER"]);

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpError(404, "Course not found.");
    }
    if (existing.teacherId !== teacher.id) {
      throw new HttpError(403, "You can only delete your own courses.");
    }

    const activeBookingCount = await prisma.booking.count({
      where: {
        status: "ACTIVE",
        slot: { courseId: id },
      },
    });

    if (activeBookingCount > 0) {
      throw new HttpError(409, "Cannot delete a course that has active bookings.");
    }

    await prisma.course.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
