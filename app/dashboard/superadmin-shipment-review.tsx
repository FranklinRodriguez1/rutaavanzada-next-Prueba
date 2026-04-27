"use client";

import { useMemo, useState } from "react";
import type { ShipmentRow } from "./shipment-manager";

export default function SuperadminShipmentReview({
  shipments: initialShipments,
}: {
  shipments: ShipmentRow[];
}) {
  const [shipments, setShipments] = useState(initialShipments);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const sortedShipments = useMemo(
    () => [...shipments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [shipments]
  );

  async function requestJson<T>(url: string, options: RequestInit) {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });

    const contentType = response.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? ((await response.json()) as T & { error?: string })
      : ({ error: await response.text() } as T & { error?: string });

    if (!response.ok) {
      throw new Error(data.error ?? "La petición no se pudo completar.");
    }

    return data as T;
  }

  async function updateShipmentStatus(shipmentId: string, status: "AVAILABLE" | "CANCELLED") {
    setError("");
    setIsSaving(true);

    try {
      const updated = await requestJson<ShipmentRow>(`/api/shipments/${shipmentId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          driverId: null,
        }),
      });

      setShipments((current) =>
        current.map((shipment) => (shipment.id === updated.id ? updated : shipment))
      );
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo actualizar el pedido."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-zinc-100">Pedidos de viaje</h2>
        <p className="max-w-3xl text-sm text-zinc-400">
          Revisa los cargamentos creados por empresa y decide si quedan disponibles
          para busqueda de conductor.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Seguimiento</th>
              <th className="px-4 py-3 font-medium">Empresa</th>
              <th className="px-4 py-3 font-medium">Origen</th>
              <th className="px-4 py-3 font-medium">Destino</th>
              <th className="px-4 py-3 font-medium">Peso</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sortedShipments.length === 0 ? (
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-6 text-zinc-400" colSpan={7}>
                  No hay pedidos para revisar.
                </td>
              </tr>
            ) : (
              sortedShipments.map((shipment) => {
                const canReview = shipment.status === "PENDING";

                return (
                  <tr key={shipment.id} className="border-t border-zinc-800">
                    <td className="px-4 py-3 font-medium text-zinc-100">
                      {shipment.trackingNumber}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {shipment.company?.name ?? "Sin empresa"}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{shipment.origin}</td>
                    <td className="px-4 py-3 text-zinc-400">{shipment.destination}</td>
                    <td className="px-4 py-3 text-zinc-400">{shipment.weight}</td>
                    <td className="px-4 py-3 text-yellow-300">{shipment.status}</td>
                    <td className="px-4 py-3">
                      {canReview ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updateShipmentStatus(shipment.id, "AVAILABLE")}
                            disabled={isSaving}
                            className="rounded-md bg-yellow-400 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Aprobar
                          </button>
                          <button
                            type="button"
                            onClick={() => updateShipmentStatus(shipment.id, "CANCELLED")}
                            disabled={isSaving}
                            className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Rechazar
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-400">Sin acciones</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
