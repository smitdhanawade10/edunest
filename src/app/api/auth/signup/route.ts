import { NextResponse } from "next/server";
import { Role, TeacherApprovalStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { cognitoSignUp } from "@/lib/cognito";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";
import { signupSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = signupSchema.parse(body);

    // Extra server-side guard: public signup may NEVER create an Admin
    const cognitoRole = parsed.role === "TEACHER" ? "teacher" : "parent";
    const dbRole = parsed.role === "TEACHER" ? Role.TEACHER : Role.PARENT;
    const email = parsed.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new HttpError(409, "An account with this email already exists.");
    }

    const { userSub, userConfirmed } = await cognitoSignUp({
      email,
      password: parsed.password,
      fullName: parsed.fullName,
      role: cognitoRole,
    });

    const user = await prisma.user.create({
      data: {
        cognitoSub: userSub,
        cognitoUsername: userSub,
        email,
        fullName: parsed.fullName,
        role: dbRole,
        emailVerified: userConfirmed,
        teacherProfile:
          dbRole === Role.TEACHER
            ? {
                create: {
                  subjects: parsed.subjects?.trim() || "General Studies",
                  experienceYears: parsed.experienceYears ?? 0,
                  approvalStatus: TeacherApprovalStatus.PENDING,
                },
              }
            : undefined,
      },
      include: { teacherProfile: true },
    });

    return NextResponse.json(
      {
        message: "Account created. Please verify your email with the 6-digit code sent to you.",
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          emailVerified: user.emailVerified,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
