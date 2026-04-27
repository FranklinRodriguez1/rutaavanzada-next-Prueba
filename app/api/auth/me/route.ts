import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  return NextResponse.json({ user }, { status: 200 });
}
