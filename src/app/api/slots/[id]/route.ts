import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError } from "@/lib/http";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const teacher = await requireAuth(["TEACHER"]);

    const slot = await prisma.timeSlot.findUnique({
      where: { id },
      include: {
        course: true,
        bookings: { where: { status: "ACTIVE" }, select: { id: true } },
      },
    });

    if (!slot) {
      throw new HttpError(404, "Slot not found.");
    }
    if (slot.course.teacherId !== teacher.id) {
      throw new HttpError(403, "You can only delete slots on your own courses.");
    }
    if (slot.bookings.length > 0) {
      throw new HttpError(409, "Cannot delete a slot with an active booking.");
    }

    await prisma.timeSlot.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
