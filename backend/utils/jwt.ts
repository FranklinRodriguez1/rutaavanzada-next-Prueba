import { createHmac, timingSafeEqual } from "node:crypto";
import { UserRole } from "@prisma/client";

type JwtHeader = {
  alg: "HS256";
  typ: "JWT";
};

export type SessionTokenPayload = {
  type: "access" | "refresh";
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
};

const HEADER: JwtHeader = {
  alg: "HS256",
  typ: "JWT",
};

function getSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET no esta definida en .env");
  }

  return secret;
}

function base64UrlEncode(input: Buffer | string) {
  return Buffer.from(input)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function base64UrlDecode(input: string) {
  const normalized = input.replaceAll("-", "+").replaceAll("_", "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + padding, "base64");
}

export function signSessionToken(
  payload: Pick<SessionTokenPayload, "type" | "sub" | "email" | "role">,
  expiresInSeconds = 60 * 60 * 24 * 7
) {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SessionTokenPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(HEADER));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${encodedHeader}.${encodedPayload}`;
  const signature = createHmac("sha256", getSecret()).update(data).digest();

  return `${data}.${base64UrlEncode(signature)}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  const parts = token.split(".");

  if (parts.length !== 3) {
    return null;
  }

  const [encodedHeader, encodedPayload, signature] = parts;
  const data = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = createHmac("sha256", getSecret()).update(data).digest();
  const receivedSignature = base64UrlDecode(signature);

  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8")) as SessionTokenPayload;

    if (
      !payload?.sub ||
      !payload?.email ||
      !payload?.role ||
      !payload?.exp ||
      (payload.type !== "access" && payload.type !== "refresh")
    ) {
      return null;
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
