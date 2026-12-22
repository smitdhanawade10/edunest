import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cognitoConfirmSignUp } from "@/lib/cognito";
import { handleApiError, readJsonBody } from "@/lib/http";
import { verifyEmailSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = verifyEmailSchema.parse(body);
    const email = parsed.email.toLowerCase();

    await cognitoConfirmSignUp(email, parsed.code);

    await prisma.user.updateMany({
      where: { email },
      data: { emailVerified: true },
    });

    return NextResponse.json({
      message: "Email verified successfully. You can now log in.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
