import { NextResponse } from "next/server";
import { loginUser } from "@/backend/services/authService";
import { buildAccessCookie, buildRefreshCookie } from "@/backend/utils/session";

type LoginPayload = {
  email?: string;
  password?: string;
};

export async function POST(request: Request) {
  let payload: LoginPayload;

  try {
    payload = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!payload.email || !payload.password) {
    return NextResponse.json(
      { error: "Email y contraseña son obligatorios." },
      { status: 400 }
    );
  }

  try {
    const { user, accessToken, refreshToken } = await loginUser({
      email: payload.email,
      password: payload.password,
    });

    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(buildAccessCookie(accessToken));
    response.cookies.set(buildRefreshCookie(refreshToken));

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo iniciar sesión.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
