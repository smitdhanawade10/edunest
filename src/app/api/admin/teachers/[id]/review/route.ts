import { NextResponse } from "next/server";
import { z } from "zod";
import { TeacherApprovalStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const reviewTeacherSchema = z
  .object({
    decision: z.enum(["APPROVED", "REJECTED"]),
    reason: z.string().trim().max(300).optional(),
  })
  .refine(
    (d) => d.decision !== "REJECTED" || (d.reason && d.reason.length >= 5),
    {
      message: "Provide a clear rejection reason (at least 5 characters).",
      path: ["reason"],
    }
  );

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth(["ADMIN"]);
    const { id: userId } = await params;

    const teacher = await prisma.user.findUnique({
      where: { id: userId },
      include: { teacherProfile: true },
    });

    if (!teacher || teacher.role !== "TEACHER" || !teacher.teacherProfile) {
      throw new HttpError(404, "Teacher not found.");
    }

    const body = await readJsonBody(req);
    const parsed = reviewTeacherSchema.parse(body);

    const profile = await prisma.teacherProfile.update({
      where: { userId },
      data: {
        approvalStatus: parsed.decision as TeacherApprovalStatus,
        rejectionReason: parsed.decision === "REJECTED" ? parsed.reason : null,
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({ teacherProfile: profile });
  } catch (err) {
    return handleApiError(err);
  }
}
