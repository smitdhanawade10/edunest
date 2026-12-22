import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import type { Role, TeacherProfile, User } from "@prisma/client";
import { prisma } from "./prisma";
import { HttpError } from "./http";

export const COOKIE_NAMES = {
  accessToken: "mtp_access_token",
  idToken: "mtp_id_token",
  refreshToken: "mtp_refresh_token",
  username: "mtp_username",
} as const;

export const ACCESS_TOKEN_MAX_AGE = 60 * 60; // 60 minutes
export const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type AuthenticatedUser = User & {
  teacherProfile: TeacherProfile | null;
};

function isCookieSecure(): boolean {
  return process.env.COOKIE_SECURE === "true";
}

function getBaseCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isCookieSecure(),
    path: "/",
    maxAge,
  };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: {
    accessToken: string;
    idToken: string;
    refreshToken?: string;
    cognitoUsername?: string;
    expiresIn?: number;
  }
) {
  const accessMaxAge = tokens.expiresIn ?? ACCESS_TOKEN_MAX_AGE;
  response.cookies.set(
    COOKIE_NAMES.accessToken,
    tokens.accessToken,
    getBaseCookieOptions(accessMaxAge)
  );
  response.cookies.set(
    COOKIE_NAMES.idToken,
    tokens.idToken,
    getBaseCookieOptions(accessMaxAge)
  );
  if (tokens.refreshToken) {
    response.cookies.set(
      COOKIE_NAMES.refreshToken,
      tokens.refreshToken,
      getBaseCookieOptions(REFRESH_TOKEN_MAX_AGE)
    );
  }
  if (tokens.cognitoUsername) {
    response.cookies.set(
      COOKIE_NAMES.username,
      tokens.cognitoUsername,
      getBaseCookieOptions(REFRESH_TOKEN_MAX_AGE)
    );
  }
}

export function clearAuthCookies(response: NextResponse) {
  const expired = { ...getBaseCookieOptions(0), maxAge: 0 };
  response.cookies.set(COOKIE_NAMES.accessToken, "", expired);
  response.cookies.set(COOKIE_NAMES.idToken, "", expired);
  response.cookies.set(COOKIE_NAMES.refreshToken, "", expired);
  response.cookies.set(COOKIE_NAMES.username, "", expired);
}

let accessVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;
let idVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

function getVerifiers() {
  const userPoolId = process.env.COGNITO_USER_POOL_ID;
  const clientId = process.env.COGNITO_CLIENT_ID;
  if (!userPoolId || !clientId) {
    throw new HttpError(
      503,
      "AWS Cognito JWT verification is not configured on the server."
    );
  }
  if (!accessVerifier) {
    accessVerifier = CognitoJwtVerifier.create({
      userPoolId,
      tokenUse: "access",
      clientId,
    });
  }
  if (!idVerifier) {
    idVerifier = CognitoJwtVerifier.create({
      userPoolId,
      tokenUse: "id",
      clientId,
    });
  }
  return { accessVerifier, idVerifier };
}

export async function verifyAccessToken(token: string) {
  const { accessVerifier } = getVerifiers();
  try {
    return await accessVerifier.verify(token);
  } catch {
    throw new HttpError(401, "Invalid or expired access token.");
  }
}

export async function verifyIdToken(token: string) {
  const { idVerifier } = getVerifiers();
  try {
    return await idVerifier.verify(token);
  } catch {
    throw new HttpError(401, "Invalid or expired ID token.");
  }
}

export function mapCognitoRole(claim: unknown): Role {
  if (typeof claim === "string") {
    const lower = claim.toLowerCase();
    if (lower === "admin") return "ADMIN";
    if (lower === "teacher") return "TEACHER";
    if (lower === "parent") return "PARENT";
  }
  throw new HttpError(403, "Account role claim is missing or invalid.");
}

export async function getOptionalAuth(): Promise<AuthenticatedUser | null> {
  const store = await cookies();
  const accessToken = store.get(COOKIE_NAMES.accessToken)?.value;
  if (!accessToken) return null;

  try {
    const payload = await verifyAccessToken(accessToken);
    const user = await prisma.user.findUnique({
      where: { cognitoSub: payload.sub },
      include: { teacherProfile: true },
    });
    if (!user || user.isBlocked) return null;
    return user;
  } catch {
    return null;
  }
}

/**
 * Verifies the Cognito JWT signature via JWKS, fetches the user from PostgreSQL,
 * rejects blocked accounts, and enforces optional role restrictions.
 */
export async function requireAuth(allowedRoles?: Role[]): Promise<AuthenticatedUser> {
  const store = await cookies();
  const accessToken = store.get(COOKIE_NAMES.accessToken)?.value;
  if (!accessToken) {
    throw new HttpError(401, "Authentication required. Please log in.");
  }

  const payload = await verifyAccessToken(accessToken);

  const user = await prisma.user.findUnique({
    where: { cognitoSub: payload.sub },
    include: { teacherProfile: true },
  });

  if (!user) {
    throw new HttpError(401, "User account not found.");
  }

  if (user.isBlocked) {
    throw new HttpError(403, "Your account has been blocked by an administrator.");
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new HttpError(403, "You do not have permission to perform this action.");
  }

  return user;
}
