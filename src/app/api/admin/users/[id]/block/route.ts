import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const blockSchema = z.object({
  isBlocked: z.boolean(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAuth(["ADMIN"]);
    const { id } = await params;

    if (id === admin.id) {
      throw new HttpError(400, "You cannot block your own admin account.");
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new HttpError(404, "User not found.");
    }

    const body = await readJsonBody(req);
    const parsed = blockSchema.parse(body);

    const user = await prisma.user.update({
      where: { id },
      data: { isBlocked: parsed.isBlocked },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isBlocked: true,
      },
    });

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
