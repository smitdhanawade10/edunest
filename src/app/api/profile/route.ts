import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, readJsonBody } from "@/lib/http";
import { profileSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isBlocked: user.isBlocked,
        emailVerified: user.emailVerified,
        phone: user.phone,
        bio: user.bio,
        createdAt: user.createdAt,
        teacherProfile: user.teacherProfile,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth();
    const body = await readJsonBody(req);
    const parsed = profileSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: parsed.fullName,
        phone: parsed.phone || null,
        bio: parsed.bio || null,
        // Note: role and email are intentionally NEVER updatable here
        teacherProfile:
          user.role === "TEACHER"
            ? {
                update: {
                  subjects: parsed.subjects || undefined,
                  experienceYears: parsed.experienceYears,
                },
              }
            : undefined,
      },
      include: { teacherProfile: true },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
