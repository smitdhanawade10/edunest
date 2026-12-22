import { NextResponse } from "next/server";
import { cognitoConfirmForgotPassword } from "@/lib/cognito";
import { handleApiError, readJsonBody } from "@/lib/http";
import { forgotPasswordConfirmSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = forgotPasswordConfirmSchema.parse(body);
    await cognitoConfirmForgotPassword(
      parsed.email.toLowerCase(),
      parsed.code,
      parsed.newPassword
    );
    return NextResponse.json({
      message: "Password reset successfully. Please log in with your new password.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
