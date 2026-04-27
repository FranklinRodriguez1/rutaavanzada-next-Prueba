import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";
import { requestDriverForCompany } from "@/backend/services/companyService";

type DriverRequestPayload = {
  notes?: string;
};

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  if (currentUser.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id } = await context.params;

  let payload: DriverRequestPayload;

  try {
    payload = (await request.json()) as DriverRequestPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  try {
    const result = await requestDriverForCompany(currentUser, id, payload.notes);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo registrar la solicitud.";
    const status = message.includes("No autorizado") ? 403 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
