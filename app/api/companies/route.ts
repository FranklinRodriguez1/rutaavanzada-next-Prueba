import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";
import { createCompany, listCompanies } from "@/backend/services/companyService";

type CompanyPayload = {
  name?: string;
  nit?: string;
  address?: string;
};

export async function GET() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  if (currentUser.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const companies = await listCompanies(currentUser);
  return NextResponse.json(companies, { status: 200 });
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  if (currentUser.role !== "SUPERADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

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
    const company = await createCompany(currentUser, {
      name: payload.name,
      nit: payload.nit,
      address: payload.address,
    });

    return NextResponse.json(company, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear la empresa.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
