import { NextResponse } from "next/server";
import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET(req: Request) {
  try {
    await requireAuth(["ADMIN"]);
    const { searchParams } = new URL(req.url);
    const roleParam = searchParams.get("role");
    const q = searchParams.get("q")?.trim() ?? "";

    const where: Prisma.UserWhereInput = {};
    if (roleParam === "PARENT" || roleParam === "TEACHER" || roleParam === "ADMIN") {
      where.role = roleParam as Role;
    }
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isBlocked: true,
        emailVerified: true,
        phone: true,
        bio: true,
        createdAt: true,
        teacherProfile: true,
      },
    });

    return NextResponse.json({ users });
  } catch (err) {
    return handleApiError(err);
  }
}
