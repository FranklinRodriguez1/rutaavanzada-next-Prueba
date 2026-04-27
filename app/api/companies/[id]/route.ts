import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";
import { deleteCompany, updateCompany } from "@/backend/services/companyService";

type CompanyPayload = {
  name?: string;
  nit?: string;
  address?: string;
};

export async function PATCH(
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

  let payload: CompanyPayload;

  try {
    payload = (await request.json()) as CompanyPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (!payload.name || !payload.nit || !payload.address) {
    return NextResponse.json(
      { error: "Nombre, NIT y dirección son obligatorios." },
      { status: 400 }
    );
  }

  try {
    const company = await updateCompany(currentUser, id, {
      name: payload.name,
      nit: payload.nit,
      address: payload.address,
    });

    return NextResponse.json(company, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar la empresa.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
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

  try {
    await deleteCompany(currentUser, id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo eliminar la empresa.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
