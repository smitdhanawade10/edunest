import { NextResponse } from "next/server";
import { cognitoForgotPassword } from "@/lib/cognito";
import { handleApiError, readJsonBody } from "@/lib/http";
import { forgotPasswordRequestSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = forgotPasswordRequestSchema.parse(body);
    await cognitoForgotPassword(parsed.email.toLowerCase());
    return NextResponse.json({
      message: "If an account exists for that email, a reset code has been sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
