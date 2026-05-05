"use client"; 

import { useState, useEffect } from "react";
type Shipment = {
  id: string;
  trackingNumber: string;
  description: string;
  weight: number;
  origin: string;
  destination: string;
  status: "PENDING" | "ASSIGNED" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
};

export default function ShipmentManagerPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);

  useEffect(() => {
    async function fetchShipments() {
      const response = await fetch("/api/shipments");
      const data = await response.json();
      setShipments(data);
    }

    fetchShipments();
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-zinc-100">Gestión de Cargamentos</h2>
        <p className="max-w-2xl text-sm text-zinc-400">
          Visualiza y administra los cargamentos registrados en el sistema.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Número de Rastreo</th>
              <th className="px-4 py-3 font-medium">Descripción</th>
              <th className="px-4 py-3 font-medium">Peso</th>
              <th className="px-4 py-3 font-medium">Origen</th>
              <th className="px-4 py-3 font-medium">Destino</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {shipments.length === 0 ? (
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-6 text-zinc-400" colSpan={7}>
                  No hay cargamentos registrados.
                </td>
              </tr>
            ) : (
              shipments.map((shipment) => (
                <tr key={shipment.id} className="border-t border-zinc-800">
                  <td className="px-4 py-3">{shipment.trackingNumber}</td>
                  <td className="px-4 py-3">{shipment.description}</td>
                  <td className="px-4 py-3">{shipment.weight} toneladas</td>
                  <td className="px-4 py-3">{shipment.origin}</td>
                  <td className="px-4 py-3">{shipment.destination}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-sm font-semibold ${
                        shipment.status === "PENDING"
                          ? "bg-yellow-500 text-black"
                          : shipment.status === "ASSIGNED"
                          ? "bg-blue-500 text-white"
                          : shipment.status === "IN_TRANSIT"
                          ? "bg-orange-500 text-white"
                          : shipment.status === "DELIVERED"
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {shipment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-sm text-blue-400 hover:underline">
                      Ver Detalles
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}