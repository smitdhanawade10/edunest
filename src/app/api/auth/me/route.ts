import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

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
