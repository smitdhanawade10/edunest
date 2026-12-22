import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const createBookingSchema = z.object({
  slotId: z.string().min(1, "slotId is required."),
  notes: z.string().trim().max(500).optional(),
});

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");

    const where: Prisma.BookingWhereInput = {};
    if (statusParam === "ACTIVE" || statusParam === "CANCELLED") {
      where.status = statusParam as BookingStatus;
    }

    if (user.role === "PARENT") {
      // Parents see ONLY their own bookings
      where.parentId = user.id;
    } else if (user.role === "TEACHER") {
      // Teachers see ONLY bookings for their own courses
      where.slot = { course: { teacherId: user.id } };
    }
    // Admins see all bookings

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        parent: { select: { id: true, fullName: true, email: true } },
        slot: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                subject: true,
                priceCents: true,
                teacher: { select: { id: true, fullName: true, email: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ bookings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    // Strictly PARENT only (Teachers and Admins cannot book slots)
    const parent = await requireAuth(["PARENT"]);
    const body = await readJsonBody(req);
    const parsed = createBookingSchema.parse(body);

    const booking = await prisma.$transaction(async (tx) => {
      const slot = await tx.timeSlot.findUnique({
        where: { id: parsed.slotId },
        include: {
          course: {
            include: {
              teacher: { include: { teacherProfile: true } },
            },
          },
        },
      });

      if (!slot) {
        throw new HttpError(404, "Time slot not found.");
      }
      if (slot.startTime.getTime() <= Date.now()) {
        throw new HttpError(400, "Cannot book a slot in the past.");
      }
      if (slot.course.status !== "APPROVED") {
        throw new HttpError(400, "This course is not approved for booking.");
      }
      if (
        slot.course.teacher.isBlocked ||
        slot.course.teacher.teacherProfile?.approvalStatus !== "APPROVED"
      ) {
        throw new HttpError(400, "This teacher is currently unavailable.");
      }

      // Atomic insert: PostgreSQL partial unique index "booking_one_active_per_slot"
      // guarantees strictly ONE ACTIVE booking per slot even under concurrent requests,
      // while allowing CANCELLED slots to be booked again.
      return tx.booking.create({
        data: {
          slotId: parsed.slotId,
          parentId: parent.id,
          status: BookingStatus.ACTIVE,
          notes: parsed.notes || null,
        },
        include: {
          slot: {
            include: {
              course: {
                select: { id: true, title: true, subject: true, priceCents: true },
              },
            },
          },
        },
      });
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "This slot has just been booked by someone else. Please pick another slot." },
        { status: 409 }
      );
    }
    return handleApiError(err);
  }
}
