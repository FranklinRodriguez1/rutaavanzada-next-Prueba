import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { rotateSessionTokens } from "@/backend/services/authService";
import { verifySessionToken } from "@/backend/utils/jwt";
import {
  buildAccessCookie,
  buildClearedAccessCookie,
  buildClearedRefreshCookie,
  buildRefreshCookie,
  REFRESH_COOKIE_NAME,
} from "@/backend/utils/session";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    const response = NextResponse.json({ error: "No autenticado" }, { status: 401 });
    response.cookies.set(buildClearedAccessCookie());
    response.cookies.set(buildClearedRefreshCookie());
    return response;
  }

  const payload = verifySessionToken(refreshToken);

  if (!payload || payload.type !== "refresh") {
    const response = NextResponse.json({ error: "Sesión expirada" }, { status: 401 });
    response.cookies.set(buildClearedAccessCookie());
    response.cookies.set(buildClearedRefreshCookie());
    return response;
  }

  const { accessToken, refreshToken: nextRefreshToken } = await rotateSessionTokens({
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
  });

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(buildAccessCookie(accessToken));
  response.cookies.set(buildRefreshCookie(nextRefreshToken));
  return response;
}
