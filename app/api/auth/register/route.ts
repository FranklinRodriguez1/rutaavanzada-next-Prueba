import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { registerUser } from "@/backend/services/authService";

type RegisterPayload = {
  email?: string;
  password?: string;
  role?: UserRole;
};

export async function POST(request: Request) {
  let payload: RegisterPayload;

  try {
    payload = (await request.json()) as RegisterPayload;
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
    const user = await registerUser({
      email: payload.email,
      password: payload.password,
      role: payload.role,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo registrar el usuario.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
