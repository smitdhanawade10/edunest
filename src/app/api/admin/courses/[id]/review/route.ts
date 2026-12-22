import { NextResponse } from "next/server";
import { z } from "zod";
import { CourseStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";

const reviewCourseSchema = z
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
    const { id: courseId } = await params;

    const existing = await prisma.course.findUnique({ where: { id: courseId } });
    if (!existing) {
      throw new HttpError(404, "Course not found.");
    }

    const body = await readJsonBody(req);
    const parsed = reviewCourseSchema.parse(body);

    const course = await prisma.course.update({
      where: { id: courseId },
      data: {
        status: parsed.decision as CourseStatus,
        rejectionReason: parsed.decision === "REJECTED" ? parsed.reason : null,
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({ course });
  } catch (err) {
    return handleApiError(err);
  }
}
