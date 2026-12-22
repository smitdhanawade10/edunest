import crypto from "node:crypto";
import {
  CognitoIdentityProviderClient,
  ConfirmForgotPasswordCommand,
  ConfirmSignUpCommand,
  ForgotPasswordCommand,
  InitiateAuthCommand,
  ResendConfirmationCodeCommand,
  SignUpCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import { HttpError } from "./http";

function getCognitoConfig() {
  const region = process.env.AWS_REGION || "ap-south-1";
  const userPoolId = process.env.COGNITO_USER_POOL_ID;
  const clientId = process.env.COGNITO_CLIENT_ID;
  const clientSecret = process.env.COGNITO_CLIENT_SECRET;

  if (!userPoolId || !clientId || !clientSecret) {
    throw new HttpError(
      503,
      "AWS Cognito is not configured on the server yet. Set COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, and COGNITO_CLIENT_SECRET."
    );
  }

  return { region, userPoolId, clientId, clientSecret };
}

let cachedClient: CognitoIdentityProviderClient | null = null;
let cachedRegion: string | null = null;

function getClient(region: string): CognitoIdentityProviderClient {
  if (!cachedClient || cachedRegion !== region) {
    cachedClient = new CognitoIdentityProviderClient({ region });
    cachedRegion = region;
  }
  return cachedClient;
}

export function computeSecretHash(
  username: string,
  clientId: string,
  clientSecret: string
): string {
  return crypto
    .createHmac("sha256", clientSecret)
    .update(username + clientId)
    .digest("base64");
}

export async function cognitoSignUp(input: {
  email: string;
  password: string;
  fullName: string;
  role: "teacher" | "parent"; // Strictly forbids "admin"
}) {
  if (input.role !== "teacher" && input.role !== "parent") {
    throw new HttpError(400, "Public signup is allowed only for teacher or parent accounts.");
  }

  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const email = input.email.trim().toLowerCase();

  const res = await client.send(
    new SignUpCommand({
      ClientId: clientId,
      SecretHash: computeSecretHash(email, clientId, clientSecret),
      Username: email,
      Password: input.password,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "name", Value: input.fullName.trim() },
        { Name: "custom:role", Value: input.role },
      ],
    })
  );

  if (!res.UserSub) {
    throw new HttpError(500, "Cognito did not return a user identifier.");
  }

  return {
    userSub: res.UserSub,
    userConfirmed: !!res.UserConfirmed,
  };
}

export async function cognitoConfirmSignUp(email: string, code: string) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const normalized = email.trim().toLowerCase();

  await client.send(
    new ConfirmSignUpCommand({
      ClientId: clientId,
      SecretHash: computeSecretHash(normalized, clientId, clientSecret),
      Username: normalized,
      ConfirmationCode: code.trim(),
    })
  );
}

export async function cognitoResendCode(email: string) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const normalized = email.trim().toLowerCase();

  await client.send(
    new ResendConfirmationCodeCommand({
      ClientId: clientId,
      SecretHash: computeSecretHash(normalized, clientId, clientSecret),
      Username: normalized,
    })
  );
}

export async function cognitoLogin(email: string, password: string) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const normalized = email.trim().toLowerCase();

  const res = await client.send(
    new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: clientId,
      AuthParameters: {
        USERNAME: normalized,
        PASSWORD: password,
        SECRET_HASH: computeSecretHash(normalized, clientId, clientSecret),
      },
    })
  );

  const auth = res.AuthenticationResult;
  if (!auth?.AccessToken || !auth.IdToken) {
    throw new HttpError(401, "Authentication failed.");
  }

  return {
    accessToken: auth.AccessToken,
    idToken: auth.IdToken,
    refreshToken: auth.RefreshToken,
    expiresIn: auth.ExpiresIn ?? 3600,
  };
}

export async function cognitoRefresh(cognitoUsername: string, refreshToken: string) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);

  const res = await client.send(
    new InitiateAuthCommand({
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: clientId,
      AuthParameters: {
        REFRESH_TOKEN: refreshToken,
        SECRET_HASH: computeSecretHash(cognitoUsername, clientId, clientSecret),
      },
    })
  );

  const auth = res.AuthenticationResult;
  if (!auth?.AccessToken || !auth.IdToken) {
    throw new HttpError(401, "Session expired. Please log in again.");
  }

  return {
    accessToken: auth.AccessToken,
    idToken: auth.IdToken,
    refreshToken: auth.RefreshToken ?? refreshToken,
    expiresIn: auth.ExpiresIn ?? 3600,
  };
}

export async function cognitoForgotPassword(email: string) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const normalized = email.trim().toLowerCase();

  await client.send(
    new ForgotPasswordCommand({
      ClientId: clientId,
      SecretHash: computeSecretHash(normalized, clientId, clientSecret),
      Username: normalized,
    })
  );
}

export async function cognitoConfirmForgotPassword(
  email: string,
  code: string,
  newPassword: string
) {
  const { region, clientId, clientSecret } = getCognitoConfig();
  const client = getClient(region);
  const normalized = email.trim().toLowerCase();

  await client.send(
    new ConfirmForgotPasswordCommand({
      ClientId: clientId,
      SecretHash: computeSecretHash(normalized, clientId, clientSecret),
      Username: normalized,
      ConfirmationCode: code.trim(),
      Password: newPassword,
    })
  );
}
