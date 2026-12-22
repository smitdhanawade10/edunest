import { NextResponse } from "next/server";
import { cognitoResendCode } from "@/lib/cognito";
import { handleApiError, readJsonBody } from "@/lib/http";
import { forgotPasswordRequestSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = forgotPasswordRequestSchema.parse(body);
    await cognitoResendCode(parsed.email.toLowerCase());
    return NextResponse.json({
      message: "A new verification code has been sent to your email.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
