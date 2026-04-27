"use client";

import { useMemo } from "react";
import type { ShipmentRow } from "./shipment-manager";

type DriverShipmentsPanelProps = {
  shipments: ShipmentRow[];
};

export default function DriverShipmentsPanel({
  shipments,
}: DriverShipmentsPanelProps) {
  const sortedShipments = useMemo(
    () => [...shipments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [shipments]
  );

  return (
    <section className="max-w-4xl space-y-4">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-zinc-100">Pedidos disponibles</h2>
        <p className="max-w-2xl text-sm text-zinc-400">
          Vista de solo lectura de pedidos aprobados por superadmin.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
        {sortedShipments.length === 0 ? (
          <p className="text-sm text-zinc-400">No hay pedidos disponibles por ahora.</p>
        ) : (
          <ul className="space-y-3">
            {sortedShipments.map((shipment) => (
              <li
                key={shipment.id}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3"
              >
                <p className="text-sm font-semibold text-zinc-100">
                  {shipment.origin} {"->"} {shipment.destination}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {shipment.trackingNumber} · {shipment.company?.name ?? "Sin empresa"} ·{" "}
                  {shipment.weight} t
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
