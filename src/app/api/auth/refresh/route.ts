import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  COOKIE_NAMES,
  setAuthCookies,
  verifyIdToken,
} from "@/lib/auth";
import { cognitoRefresh } from "@/lib/cognito";
import { prisma } from "@/lib/prisma";
import { handleApiError, HttpError } from "@/lib/http";

export async function POST() {
  try {
    const store = await cookies();
    const refreshToken = store.get(COOKIE_NAMES.refreshToken)?.value;
    const cognitoUsername = store.get(COOKIE_NAMES.username)?.value;

    if (!refreshToken || !cognitoUsername) {
      throw new HttpError(401, "No active refresh token. Please log in again.");
    }

    const tokens = await cognitoRefresh(cognitoUsername, refreshToken);
    const idPayload = await verifyIdToken(tokens.idToken);

    const user = await prisma.user.findUnique({
      where: { cognitoSub: idPayload.sub },
    });

    if (!user || user.isBlocked) {
      const res = NextResponse.json(
        { error: "Your account is blocked or unavailable." },
        { status: 403 }
      );
      clearAuthCookies(res);
      return res;
    }

    const res = NextResponse.json({ ok: true });
    setAuthCookies(res, {
      accessToken: tokens.accessToken,
      idToken: tokens.idToken,
      refreshToken: tokens.refreshToken,
      cognitoUsername,
      expiresIn: tokens.expiresIn,
    });
    return res;
  } catch (err) {
    const res = handleApiError(err);
    clearAuthCookies(res);
    return res;
  }
}
