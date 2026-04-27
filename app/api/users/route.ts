import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { createUserController, listUsersController } from "@/backend/controllers/userController";

type CreateUserPayload = {
  email?: string;
  password?: string;
  role?: UserRole;
};

export async function GET() {
  const users = await listUsersController();
  return NextResponse.json(users, { status: 200 });
}

export async function POST(request: Request) {
  let payload: CreateUserPayload;

  try {
    payload = (await request.json()) as CreateUserPayload;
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
    const user = await createUserController({
      email: payload.email,
      password: payload.password,
      role: payload.role,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el usuario.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
