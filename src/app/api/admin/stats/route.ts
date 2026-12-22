import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const [
      pendingTeachers,
      pendingCourses,
      totalUsers,
      blockedUsers,
      totalCourses,
      approvedCourses,
      activeBookings,
      totalBookings,
    ] = await Promise.all([
      prisma.teacherProfile.count({ where: { approvalStatus: "PENDING" } }),
      prisma.course.count({ where: { status: "PENDING_REVIEW" } }),
      prisma.user.count(),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.course.count(),
      prisma.course.count({ where: { status: "APPROVED" } }),
      prisma.booking.count({ where: { status: "ACTIVE" } }),
      prisma.booking.count(),
    ]);

    return NextResponse.json({
      stats: {
        pendingTeachers,
        pendingCourses,
        totalUsers,
        blockedUsers,
        totalCourses,
        approvedCourses,
        activeBookings,
        totalBookings,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
