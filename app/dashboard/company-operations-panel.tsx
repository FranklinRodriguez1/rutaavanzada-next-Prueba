"use client";

import { useMemo, useState } from "react";
import type { CompanyRow } from "./company-manager";
import type { ShipmentRow } from "./shipment-manager";

type DriverSummary = {
  driver: NonNullable<ShipmentRow["driver"]>;
  shipmentsCount: number;
};

type ShipmentEditForm = {
  description: string;
  weight: string;
  origin: string;
  destination: string;
  status: string;
  driverId: string;
};

const SHIPMENT_STATUSES = [
  "PENDING",
  "ASSIGNED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
] as const;

const EMPTY_EDIT_FORM: ShipmentEditForm = {
  description: "",
  weight: "",
  origin: "",
  destination: "",
  status: "PENDING",
  driverId: "",
};

export default function CompanyOperationsPanel({
  companies: initialCompanies,
}: {
  companies: CompanyRow[];
}) {
  const [companies, setCompanies] = useState(initialCompanies);
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    initialCompanies[0]?.id ?? ""
  );
  const [editingShipmentId, setEditingShipmentId] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<ShipmentEditForm>(EMPTY_EDIT_FORM);
  const [requestNotes, setRequestNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedCompany = useMemo(
    () =>
      companies.find((company) => company.id === selectedCompanyId) ?? companies[0] ?? null,
    [companies, selectedCompanyId]
  );

  const companyShipments = selectedCompany?.shipments ?? [];

  const driverSummaries = useMemo<DriverSummary[]>(() => {
    const summaries = new Map<string, DriverSummary>();

    companyShipments.forEach((shipment) => {
      if (!shipment.driver) {
        return;
      }

      const current = summaries.get(shipment.driver.id);

      summaries.set(shipment.driver.id, {
        driver: shipment.driver,
        shipmentsCount: (current?.shipmentsCount ?? 0) + 1,
      });
    });

    return [...summaries.values()].sort((a, b) =>
      a.driver.user.email.localeCompare(b.driver.user.email)
    );
  }, [companyShipments]);

  const activeShipments = companyShipments.filter((shipment) =>
    ["ASSIGNED", "IN_TRANSIT"].includes(shipment.status)
  ).length;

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

  function openEdit(shipment: ShipmentRow) {
    setEditingShipmentId(shipment.id);
    setEditingForm({
      description: shipment.description,
      weight: shipment.weight.toString(),
      origin: shipment.origin,
      destination: shipment.destination,
      status: shipment.status,
      driverId: shipment.driverId ?? "",
    });
    setError("");
    setMessage("");
  }

  async function handleUpdateShipment(shipmentId: string) {
    setIsSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await requestJson<ShipmentRow>(`/api/shipments/${shipmentId}`, {
        method: "PATCH",
        body: JSON.stringify({
          description: editingForm.description,
          weight: Number(editingForm.weight),
          origin: editingForm.origin,
          destination: editingForm.destination,
          status: editingForm.status,
          driverId: editingForm.driverId || null,
        }),
      });

      setCompanies((current) =>
        current.map((company) =>
          company.id === selectedCompany?.id
            ? {
                ...company,
                shipments: company.shipments?.map((shipment) =>
                  shipment.id === updated.id ? updated : shipment
                ),
              }
            : company
        )
      );
      setEditingShipmentId(null);
      setEditingForm(EMPTY_EDIT_FORM);
      setMessage("El cargamento quedó actualizado.");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo actualizar el cargamento."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRequestDriver(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCompany) {
      return;
    }

    setIsSaving(true);
    setError("");
    setMessage("");

    try {
      await requestJson<{ success: boolean }>(
        `/api/companies/${selectedCompany.id}/driver-request`,
        {
          method: "POST",
          body: JSON.stringify({
            notes: requestNotes,
          }),
        }
      );

      setRequestNotes("");
      setMessage("La solicitud de nuevo conductor fue registrada.");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo registrar la solicitud."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!selectedCompany) {
    return (
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
        <h2 className="text-xl font-semibold text-zinc-100">Perfil de empresa</h2>
        <p className="mt-3 text-sm text-zinc-400">
          Todavía no hay empresas registradas para revisar su operación.
        </p>
      </section>
    );
  }

  return (
    <section id="operations" className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.24em] text-yellow-400">Operación</p>
        <h2 className="text-2xl font-semibold text-zinc-100">Perfil de empresa</h2>
        <p className="max-w-3xl text-sm text-zinc-400">
          Revisa qué conductores están operando para cada empresa, qué cargamentos
          tienen asignados y edita la operación desde un solo panel.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 lg:grid-cols-[1.2fr_1fr_1fr]">
        <label className="space-y-2">
          <span className="text-sm text-zinc-300">Seleccionar empresa</span>
          <select
            value={selectedCompany.id}
            onChange={(event) => {
              setSelectedCompanyId(event.target.value);
              setEditingShipmentId(null);
              setEditingForm(EMPTY_EDIT_FORM);
              setError("");
              setMessage("");
            }}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-yellow-500"
          >
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name} · {company.nit}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Empresa</p>
          <p className="mt-2 text-lg font-semibold text-zinc-100">{selectedCompany.name}</p>
          <p className="mt-1 text-sm text-zinc-400">{selectedCompany.address}</p>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Responsable</p>
          <p className="mt-2 text-lg font-semibold text-zinc-100">
            {selectedCompany.owner?.email ?? "Sin responsable"}
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            {selectedCompany.owner?.role ?? "Sin rol asignado"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Cargamentos de la empresa</p>
          <p className="mt-3 text-3xl font-semibold text-zinc-100">{companyShipments.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Conductores asociados</p>
          <p className="mt-3 text-3xl font-semibold text-zinc-100">{driverSummaries.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Cargamentos activos</p>
          <p className="mt-3 text-3xl font-semibold text-zinc-100">{activeShipments}</p>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {message}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
          <div className="border-b border-zinc-800 px-4 py-4">
            <h3 className="text-lg font-semibold text-zinc-100">Conductores asociados</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Conductores que ya figuran en los cargamentos de esta empresa.
            </p>
          </div>
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-zinc-950 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Conductor</th>
                <th className="px-4 py-3 font-medium">Licencia</th>
                <th className="px-4 py-3 font-medium">Vehículo</th>
                <th className="px-4 py-3 font-medium">Cargamentos</th>
              </tr>
            </thead>
            <tbody>
              {driverSummaries.length === 0 ? (
                <tr className="border-t border-zinc-800">
                  <td className="px-4 py-6 text-zinc-400" colSpan={4}>
                    Todavía no hay conductores asociados a esta empresa.
                  </td>
                </tr>
              ) : (
                driverSummaries.map(({ driver, shipmentsCount }) => (
                  <tr key={driver.id} className="border-t border-zinc-800">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-100">{driver.user.email}</div>
                      <div className="text-xs text-zinc-500">{driver.user.role}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{driver.licenseNumber}</td>
                    <td className="px-4 py-3 text-zinc-300">
                      {driver.vehicle.brand} {driver.vehicle.model} · {driver.vehicle.plate}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{shipmentsCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleRequestDriver}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-5"
        >
          <h3 className="text-lg font-semibold text-zinc-100">Solicitar nuevo driver</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Deja una nota con la necesidad operativa y la registramos para seguimiento.
          </p>

          <textarea
            value={requestNotes}
            onChange={(event) => setRequestNotes(event.target.value)}
            rows={7}
            placeholder="Ej. necesitamos un conductor para la ruta Bogotá - Medellín con vehículo de carga media."
            className="mt-4 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
          />

          <button
            type="submit"
            disabled={isSaving}
            className="mt-4 rounded-md bg-yellow-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Solicitar conductor
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <div className="border-b border-zinc-800 px-4 py-4">
          <h3 className="text-lg font-semibold text-zinc-100">Cargamentos de la empresa</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Edita los cargamentos y revisa a qué conductor están asignados.
          </p>
        </div>

        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Seguimiento</th>
              <th className="px-4 py-3 font-medium">Ruta</th>
              <th className="px-4 py-3 font-medium">Peso</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Conductor</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companyShipments.length === 0 ? (
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-6 text-zinc-400" colSpan={6}>
                  Esta empresa todavía no tiene cargamentos registrados.
                </td>
              </tr>
            ) : (
              companyShipments.map((shipment) => {
                const isEditing = editingShipmentId === shipment.id;

                return (
                  <tr key={shipment.id} className="border-t border-zinc-800 align-top">
                    <td className="px-4 py-3 font-medium text-zinc-100">
                      {shipment.trackingNumber}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            value={editingForm.description}
                            onChange={(event) =>
                              setEditingForm((current) => ({
                                ...current,
                                description: event.target.value,
                              }))
                            }
                            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                          />
                          <div className="grid gap-2 md:grid-cols-2">
                            <input
                              value={editingForm.origin}
                              onChange={(event) =>
                                setEditingForm((current) => ({
                                  ...current,
                                  origin: event.target.value,
                                }))
                              }
                              placeholder="Origen"
                              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                            />
                            <input
                              value={editingForm.destination}
                              onChange={(event) =>
                                setEditingForm((current) => ({
                                  ...current,
                                  destination: event.target.value,
                                }))
                              }
                              placeholder="Destino"
                              className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="text-zinc-100">{shipment.description}</div>
                          <div className="text-xs text-zinc-500">
                            {shipment.origin} → {shipment.destination}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editingForm.weight}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              weight: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        />
                      ) : (
                        shipment.weight
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {isEditing ? (
                        <select
                          value={editingForm.status}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              status: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        >
                          {SHIPMENT_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      ) : (
                        shipment.status
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {isEditing ? (
                        <select
                          value={editingForm.driverId}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              driverId: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        >
                          <option value="">Sin conductor</option>
                          {driverSummaries.map(({ driver }) => (
                            <option key={driver.id} value={driver.id}>
                              {driver.user.email} · {driver.vehicle.plate}
                            </option>
                          ))}
                        </select>
                      ) : shipment.driver ? (
                        <>
                          <div className="text-zinc-100">{shipment.driver.user.email}</div>
                          <div className="text-xs text-zinc-500">
                            {shipment.driver.vehicle.plate}
                          </div>
                        </>
                      ) : (
                        "Sin asignar"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateShipment(shipment.id)}
                            disabled={isSaving}
                            className="rounded-md bg-yellow-400 px-3 py-1.5 text-xs font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingShipmentId(null);
                              setEditingForm(EMPTY_EDIT_FORM);
                            }}
                            className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openEdit(shipment)}
                          className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                        >
                          Editar
                        </button>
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
