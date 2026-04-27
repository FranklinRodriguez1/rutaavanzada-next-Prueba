import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";
import {
  createShipment,
  listShipmentCompanies,
  listShipments,
} from "@/backend/services/shipmentService";

type ShipmentPayload = {
  trackingNumber?: string;
  description?: string;
  weight?: number;
  origin?: string;
  destination?: string;
  companyId?: string;
};

export async function GET() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  if (currentUser.role !== "CLIENT") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const shipments = await listShipments(currentUser);
  const companies = await listShipmentCompanies(currentUser);

  return NextResponse.json({ shipments, companies }, { status: 200 });
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  if (currentUser.role !== "CLIENT") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  let payload: ShipmentPayload;

  try {
    payload = (await request.json()) as ShipmentPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (
    !payload.trackingNumber ||
    !payload.description ||
    !payload.weight ||
    !payload.origin ||
    !payload.destination ||
    !payload.companyId
  ) {
    return NextResponse.json(
      { error: "Todos los campos del cargamento son obligatorios." },
      { status: 400 }
    );
  }

  try {
    const shipment = await createShipment(currentUser, {
      trackingNumber: payload.trackingNumber,
      description: payload.description,
      weight: payload.weight,
      origin: payload.origin,
      destination: payload.destination,
      companyId: payload.companyId,
    });

    return NextResponse.json(shipment, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el cargamento.";

    const status = message.includes("Solo el admin") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
