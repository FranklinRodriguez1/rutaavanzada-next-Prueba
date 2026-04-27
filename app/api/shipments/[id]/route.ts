import { ShipmentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/services/authService";
import { updateShipment } from "@/backend/services/shipmentService";

type ShipmentPayload = {
  description?: string;
  weight?: number;
  origin?: string;
  destination?: string;
  status?: ShipmentStatus;
  driverId?: string | null;
};

const SHIPMENT_STATUSES = new Set(Object.values(ShipmentStatus));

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

  let payload: ShipmentPayload;

  try {
    payload = (await request.json()) as ShipmentPayload;
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la petición debe ser JSON válido." },
      { status: 400 }
    );
  }

  if (payload.status && !SHIPMENT_STATUSES.has(payload.status)) {
    return NextResponse.json({ error: "El estado del cargamento no es válido." }, { status: 400 });
  }

  try {
    const shipment = await updateShipment(currentUser, id, {
      description: payload.description,
      weight: payload.weight,
      origin: payload.origin,
      destination: payload.destination,
      status: payload.status,
      driverId: payload.driverId ?? undefined,
    });

    return NextResponse.json(shipment, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo actualizar el cargamento.";
    const status = message.includes("No autorizado") ? 403 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
