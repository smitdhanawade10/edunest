import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cognitoLogin } from "@/lib/cognito";
import {
  mapCognitoRole,
  setAuthCookies,
  verifyIdToken,
} from "@/lib/auth";
import { handleApiError, HttpError, readJsonBody } from "@/lib/http";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await readJsonBody(req);
    const parsed = loginSchema.parse(body);
    const email = parsed.email.toLowerCase();

    const tokens = await cognitoLogin(email, parsed.password);
    const idPayload = await verifyIdToken(tokens.idToken);

    const role = mapCognitoRole(idPayload["custom:role"]);
    const cognitoSub = idPayload.sub;
    const cognitoUsername =
      typeof idPayload["cognito:username"] === "string"
        ? idPayload["cognito:username"]
        : cognitoSub;
    const fullName =
      typeof idPayload.name === "string" && idPayload.name.trim().length > 0
        ? idPayload.name.trim()
        : email.split("@")[0] ?? "User";

    // Sync user row safely AFTER verifying the signed Cognito ID token.
    // This seamlessly syncs the CloudShell-created Admin on first login.
    const existingByEmail = await prisma.user.findUnique({ where: { email } });
    const user = existingByEmail
      ? await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            cognitoSub,
            cognitoUsername,
            emailVerified: true,
            role,
          },
          include: { teacherProfile: true },
        })
      : await prisma.user.create({
          data: {
            cognitoSub,
            cognitoUsername,
            email,
            fullName,
            role,
            emailVerified: true,
            teacherProfile:
              role === "TEACHER"
                ? { create: { approvalStatus: "PENDING" } }
                : undefined,
          },
          include: { teacherProfile: true },
        });

    if (user.isBlocked) {
      throw new HttpError(403, "Your account has been blocked by an administrator.");
    }

    const res = NextResponse.json({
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

    setAuthCookies(res, {
      accessToken: tokens.accessToken,
      idToken: tokens.idToken,
      refreshToken: tokens.refreshToken,
      cognitoUsername,
      expiresIn: tokens.expiresIn,
    });

    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
