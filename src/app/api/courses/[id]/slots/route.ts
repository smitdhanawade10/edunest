import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getOptionalAuth, requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const createSlotApiSchema = z
  .object({
    startTime: z.string().datetime({ message: "startTime must be a valid ISO datetime." }),
    endTime: z.string().datetime({ message: "endTime must be a valid ISO datetime." }),
  })
  .refine((d) => new Date(d.endTime) > new Date(d.startTime), {
    message: "End time must be after start time.",
    path: ["endTime"],
  })
  .refine((d) => new Date(d.startTime).getTime() > Date.now(), {
    message: "Slot start time must be in the future.",
    path: ["startTime"],
  });

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const auth = await getOptionalAuth();

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        teacher: { include: { teacherProfile: true } },
      },
    });

    if (!course) {
      throw new HttpError(404, "Course not found.");
    }

    const isOwner = auth?.id === course.teacherId;
    const isAdmin = auth?.role === "ADMIN";
    const isApproved =
      course.status === "APPROVED" &&
      !course.teacher.isBlocked &&
      course.teacher.teacherProfile?.approvalStatus === "APPROVED";

    if (!isApproved && !isOwner && !isAdmin) {
      throw new HttpError(404, "Course not available.");
    }

    const slots = await prisma.timeSlot.findMany({
      where: {
        courseId,
        ...(isOwner || isAdmin ? {} : { startTime: { gt: new Date() } }),
      },
      orderBy: { startTime: "asc" },
      include: {
        bookings: {
          where: { status: "ACTIVE" },
          select: {
            id: true,
            parent:
              isOwner || isAdmin
                ? { select: { id: true, fullName: true, email: true } }
                : false,
          },
        },
      },
    });

    return NextResponse.json({
      slots: slots.map((slot) => ({
        id: slot.id,
        courseId: slot.courseId,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isBooked: slot.bookings.length > 0,
        bookedBy:
          isOwner || isAdmin ? slot.bookings[0]?.parent ?? null : undefined,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const teacher = await requireAuth(["TEACHER"]);

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      throw new HttpError(404, "Course not found.");
    }
    if (course.teacherId !== teacher.id) {
      throw new HttpError(403, "You can only add slots to your own courses.");
    }

    const body = await readJsonBody(req);
    const parsed = createSlotApiSchema.parse(body);

    const slot = await prisma.timeSlot.create({
      data: {
        courseId,
        startTime: new Date(parsed.startTime),
        endTime: new Date(parsed.endTime),
      },
    });

    return NextResponse.json({ slot }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
