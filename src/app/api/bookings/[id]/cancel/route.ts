import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const cancelSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await requireAuth(["PARENT", "ADMIN"]);

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new HttpError(404, "Booking not found.");
    }

    if (user.role === "PARENT" && booking.parentId !== user.id) {
      throw new HttpError(403, "You can only cancel your own bookings.");
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new HttpError(409, "This booking is already cancelled.");
    }

    let reason = user.role === "ADMIN" ? "Cancelled by admin" : "Cancelled by parent";
    try {
      const raw = await readJsonBody(req);
      const parsed = cancelSchema.parse(raw);
      if (parsed.reason) reason = parsed.reason;
    } catch {
      // Allow empty body on cancel
    }

    // Setting status to CANCELLED automatically frees the slot via the partial unique index
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        cancellationReason: reason,
        cancelledAt: new Date(),
        cancelledById: user.id,
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
