import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET(req: Request) {
  try {
    await requireAuth(["ADMIN"]);
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");

    const where: Prisma.BookingWhereInput = {};
    if (statusParam === "ACTIVE" || statusParam === "CANCELLED") {
      where.status = statusParam;
    }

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
