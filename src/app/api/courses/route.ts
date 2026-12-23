import { NextResponse } from "next/server";
import { z } from "zod";
import { CourseStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getOptionalAuth, requireAuth } from "@/lib/auth";
import { createPresignedDownloadUrl, validateCoverKeyOwnership } from "@/lib/s3";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";
import { pickCoverTheme } from "@/lib/utils";

const createCourseApiSchema = z.object({
  title: z.string().trim().min(4).max(100),
  subject: z.string().trim().min(2).max(50),
  description: z.string().trim().min(20).max(1500),
  priceCents: z.number().int().min(0).max(10_000_000),
  coverImageKey: z.string().trim().optional().nullable(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const subject = searchParams.get("subject")?.trim() ?? "";
    const sort = searchParams.get("sort") ?? "newest";
    const mine = searchParams.get("mine") === "true";

    const where: Prisma.CourseWhereInput = {};

    if (mine) {
      const teacher = await requireAuth(["TEACHER"]);
      where.teacherId = teacher.id;
    } else {
      const auth = await getOptionalAuth();
      const statusParam = searchParams.get("status");
      if (auth?.role === "ADMIN" && statusParam) {
        if (statusParam !== "ALL") {
          where.status = statusParam as CourseStatus;
        }
      } else {
        // Public catalog: ONLY approved courses from approved, unblocked teachers
        where.status = CourseStatus.APPROVED;
        where.teacher = {
          isBlocked: false,
          teacherProfile: { approvalStatus: "APPROVED" },
        };
      }
    }

    if (subject && subject !== "ALL") {
      where.subject = { equals: subject, mode: "insensitive" };
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { teacher: { fullName: { contains: q, mode: "insensitive" } } },
      ];
    }

    const orderBy: Prisma.CourseOrderByWithRelationInput =
      sort === "price-asc"
        ? { priceCents: "asc" }
        : sort === "price-desc"
        ? { priceCents: "desc" }
        : { createdAt: "desc" };

    const now = new Date();
    const courses = await prisma.course.findMany({
      where,
      orderBy,
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            bio: true,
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
          where: { startTime: { gt: now } },
          orderBy: { startTime: "asc" },
          select: {
            id: true,
            courseId: true,
            startTime: true,
            endTime: true,
            bookings: {
              where: { status: "ACTIVE" },
              select: { id: true },
            },
          },
        },
      },
    });

    const payload = await Promise.all(
      courses.map(async (course) => {
        const coverImageUrl = await createPresignedDownloadUrl(course.coverImageKey);
        const openSlotCount = course.slots.filter((s) => s.bookings.length === 0).length;
        return {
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
          openSlotCount,
          slots: course.slots.map((s) => ({
            id: s.id,
            courseId: s.courseId,
            startTime: s.startTime,
            endTime: s.endTime,
            isBooked: s.bookings.length > 0,
          })),
        };
      })
    );

    return NextResponse.json({ courses: payload });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const teacher = await requireAuth(["TEACHER"]);

    if (teacher.teacherProfile?.approvalStatus !== "APPROVED") {
      throw new HttpError(
        403,
        "Your teacher account must be approved by an admin before publishing courses."
      );
    }

    const body = await readJsonBody(req);
    const parsed = createCourseApiSchema.parse(body);

    if (parsed.coverImageKey) {
      await validateCoverKeyOwnership(parsed.coverImageKey, teacher.id);
    }

    const course = await prisma.course.create({
      data: {
        teacherId: teacher.id,
        title: parsed.title,
        subject: parsed.subject,
        description: parsed.description,
        priceCents: parsed.priceCents,
        coverImageKey: parsed.coverImageKey || null,
        status: CourseStatus.PENDING_REVIEW, // Always requires admin approval first
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
