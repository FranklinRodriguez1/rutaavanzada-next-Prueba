"use client";

import { useMemo, useState } from "react";

type CompanyOption = {
  id: string;
  name: string;
  nit: string;
};

type DriverRef = {
  id: string;
  licenseNumber: string;
  kycStatus: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
    vehicle: {
      id: string;
      plate: string;
      brand: string;
      model: string;
      capacity: number;
    };
} | null;

export type ShipmentRow = {
  id: string;
  trackingNumber: string;
  description: string;
  weight: number;
  origin: string;
  destination: string;
  status: string;
  companyId: string;
  driverId: string | null;
  createdAt: string;
  updatedAt: string;
  company: CompanyOption;
  driver: DriverRef;
};

type ShipmentManagerProps = {
  title: string;
  description: string;
  shipments: ShipmentRow[];
  companies: CompanyOption[];
};

type ShipmentFormState = {
  trackingNumber: string;
  description: string;
  weight: string;
  origin: string;
  destination: string;
  companyId: string;
};

const EMPTY_FORM: ShipmentFormState = {
  trackingNumber: "",
  description: "",
  weight: "",
  origin: "",
  destination: "",
  companyId: "",
};

export default function ShipmentManager({
  title,
  description,
  shipments: initialShipments,
  companies,
}: ShipmentManagerProps) {
  const [shipments, setShipments] = useState(initialShipments);
  const [form, setForm] = useState<ShipmentFormState>(EMPTY_FORM);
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

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const created = await requestJson<ShipmentRow>("/api/shipments", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          weight: Number(form.weight),
        }),
      });

      setShipments((current) => [created, ...current]);
      setForm(EMPTY_FORM);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo crear el cargamento."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold text-zinc-100">{title}</h2>
        <p className="max-w-2xl text-sm text-zinc-400">{description}</p>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 lg:grid-cols-[1.1fr_1.4fr_0.7fr_0.8fr_0.8fr_1fr_auto]"
      >
        <input
          value={form.trackingNumber}
          onChange={(event) =>
            setForm((current) => ({ ...current, trackingNumber: event.target.value }))
          }
          placeholder="TRX-1001"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.description}
          onChange={(event) =>
            setForm((current) => ({ ...current, description: event.target.value }))
          }
          placeholder="Descripción del cargamento"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.weight}
          onChange={(event) =>
            setForm((current) => ({ ...current, weight: event.target.value }))
          }
          type="number"
          min="0"
          step="0.01"
          placeholder="Peso"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.origin}
          onChange={(event) =>
            setForm((current) => ({ ...current, origin: event.target.value }))
          }
          placeholder="Origen"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.destination}
          onChange={(event) =>
            setForm((current) => ({ ...current, destination: event.target.value }))
          }
          placeholder="Destino"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <select
          value={form.companyId}
          onChange={(event) =>
            setForm((current) => ({ ...current, companyId: event.target.value }))
          }
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-yellow-500"
        >
          <option value="">Empresa</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name} · {company.nit}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isSaving || companies.length === 0}
          className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Crear
        </button>
      </form>

      {companies.length === 0 ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-300">
          No hay empresas registradas todavía. El superadmin debe crear una antes de
          que el admin pueda registrar cargamentos.
        </div>
      ) : null}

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
              <th className="px-4 py-3 font-medium">Conductor</th>
            </tr>
          </thead>
          <tbody>
            {sortedShipments.length === 0 ? (
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-6 text-zinc-400" colSpan={7}>
                  Todavía no hay cargamentos registrados.
                </td>
              </tr>
            ) : (
              sortedShipments.map((shipment) => (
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
                  <td className="px-4 py-3 text-zinc-400">
                    {shipment.driver
                      ? `${shipment.driver.user.email} · ${shipment.driver.vehicle.plate}`
                      : "Sin asignar"}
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
