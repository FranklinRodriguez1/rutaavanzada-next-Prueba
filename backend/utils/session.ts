import { cookies } from "next/headers";
import { verifySessionToken } from "./jwt";

export const ACCESS_COOKIE_NAME = "trux_access";
export const REFRESH_COOKIE_NAME = "trux_refresh";

export async function getAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_COOKIE_NAME)?.value ?? null;
}

export async function getRefreshToken() {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_COOKIE_NAME)?.value ?? null;
}

export async function getSessionPayload() {
  const accessToken = await getAccessToken();

  if (accessToken) {
    const accessPayload = verifySessionToken(accessToken);

    if (accessPayload?.type === "access") {
      return accessPayload;
    }
  }

  const refreshToken = await getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  const refreshPayload = verifySessionToken(refreshToken);

  if (refreshPayload?.type === "refresh") {
    return refreshPayload;
  }

  return null;
}

export function buildAccessCookie(value: string) {
  return {
    name: ACCESS_COOKIE_NAME,
    value,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  };
}

export function buildRefreshCookie(value: string) {
  return {
    name: REFRESH_COOKIE_NAME,
    value,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  };
}

export function buildClearedAccessCookie() {
  return {
    name: ACCESS_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}

export function buildClearedRefreshCookie() {
  return {
    name: REFRESH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
