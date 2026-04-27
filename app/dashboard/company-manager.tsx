"use client";

import { useMemo, useState } from "react";
import type { ShipmentRow } from "./shipment-manager";

export type UserRef = {
  id: string;
  email: string;
  role: string;
} | null;

export type CompanyRow = {
  id: string;
  name: string;
  nit: string;
  address: string;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
  owner: UserRef;
  shipments?: ShipmentRow[];
};

type CompanyManagerProps = {
  title: string;
  description: string;
  companies: CompanyRow[];
};

type CompanyFormState = {
  name: string;
  nit: string;
  address: string;
};

const EMPTY_FORM: CompanyFormState = {
  name: "",
  nit: "",
  address: "",
};

export default function CompanyManager({
  title,
  description,
  companies: initialCompanies,
}: CompanyManagerProps) {
  const [companies, setCompanies] = useState(initialCompanies);
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    initialCompanies[0]?.id ?? ""
  );
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<CompanyFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const sortedCompanies = useMemo(
    () => [...companies].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [companies]
  );

  const selectedCompany = useMemo(
    () =>
      companies.find((company) => company.id === selectedCompanyId) ??
      companies[0] ??
      null,
    [companies, selectedCompanyId]
  );

  const selectedCompanyShipments = selectedCompany?.shipments ?? [];
  const activeShipments = selectedCompanyShipments.filter((shipment) =>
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

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const created = await requestJson<CompanyRow>("/api/companies", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setCompanies((current) => [{ ...created, shipments: [] }, ...current]);
      setSelectedCompanyId(created.id);
      setForm(EMPTY_FORM);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo crear la empresa."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(companyId: string) {
    setError("");
    setIsSaving(true);

    try {
      await requestJson<{ success: boolean }>(`/api/companies/${companyId}`, {
        method: "DELETE",
      });

      setCompanies((current) => current.filter((company) => company.id !== companyId));
      setSelectedCompanyId((current) =>
        current === companyId ? "" : current
      );
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo eliminar la empresa."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(companyId: string) {
    const payload = editingForm;

    setError("");
    setIsSaving(true);

    try {
      const updated = await requestJson<CompanyRow>(`/api/companies/${companyId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      setCompanies((current) =>
        current.map((company) =>
          company.id === updated.id
            ? {
                ...updated,
                shipments: company.shipments ?? [],
              }
            : company
        )
      );
      setEditingId(null);
      setEditingForm(EMPTY_FORM);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "No se pudo actualizar la empresa."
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
        className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 lg:grid-cols-[1.1fr_0.8fr_1.2fr_auto]"
      >
        <input
          value={form.name}
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          placeholder="Nombre de la empresa"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.nit}
          onChange={(event) => setForm((current) => ({ ...current, nit: event.target.value }))}
          placeholder="NIT"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <input
          value={form.address}
          onChange={(event) =>
            setForm((current) => ({ ...current, address: event.target.value }))
          }
          placeholder="Dirección"
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-yellow-500"
        />
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Crear
        </button>
      </form>

      {error ? (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-zinc-950 text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">Empresa</th>
              <th className="px-4 py-3 font-medium">NIT</th>
              <th className="px-4 py-3 font-medium">Dirección</th>
              <th className="px-4 py-3 font-medium">Creada</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sortedCompanies.length === 0 ? (
              <tr className="border-t border-zinc-800">
                <td className="px-4 py-6 text-zinc-400" colSpan={5}>
                  Todavía no hay empresas registradas.
                </td>
              </tr>
            ) : (
              sortedCompanies.map((company) => {
                const isEditing = editingId === company.id;

                return (
                  <tr key={company.id} className="border-t border-zinc-800">
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          value={editingForm.name}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              name: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        />
                      ) : (
                        company.name
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          value={editingForm.nit}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              nit: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        />
                      ) : (
                        company.nit
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          value={editingForm.address}
                          onChange={(event) =>
                            setEditingForm((current) => ({
                              ...current,
                              address: event.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none"
                        />
                      ) : (
                        company.address
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {new Date(company.createdAt).toLocaleDateString("es-CO")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUpdate(company.id)}
                              disabled={isSaving}
                              className="rounded-md bg-yellow-400 px-3 py-1.5 text-xs font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditingForm(EMPTY_FORM);
                              }}
                              className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setSelectedCompanyId(company.id)}
                              className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                            >
                              Ver perfil
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(company.id);
                                setEditingForm({
                                  name: company.name,
                                  nit: company.nit,
                                  address: company.address,
                                });
                              }}
                              className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(company.id)}
                              disabled={isSaving}
                              className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedCompany ? (
        <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.24em] text-yellow-400">
              Perfil de empresa
            </p>
            <h3 className="text-xl font-semibold text-zinc-100">
              {selectedCompany.name}
            </h3>
            <p className="text-sm text-zinc-400">
              {selectedCompany.nit} · {selectedCompany.address}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                Responsable
              </p>
              <p className="mt-2 text-sm font-semibold text-zinc-100">
                {selectedCompany.owner?.email ?? "Sin responsable"}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                Pedidos totales
              </p>
              <p className="mt-2 text-sm font-semibold text-zinc-100">
                {selectedCompanyShipments.length}
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                Pedidos activos
              </p>
              <p className="mt-2 text-sm font-semibold text-zinc-100">
                {activeShipments}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-zinc-950 text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Seguimiento</th>
                  <th className="px-4 py-3 font-medium">Origen</th>
                  <th className="px-4 py-3 font-medium">Destino</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Conductor</th>
                </tr>
              </thead>
              <tbody>
                {selectedCompanyShipments.length === 0 ? (
                  <tr className="border-t border-zinc-800">
                    <td className="px-4 py-6 text-zinc-400" colSpan={5}>
                      Esta empresa todavía no tiene pedidos asociados.
                    </td>
                  </tr>
                ) : (
                  selectedCompanyShipments.map((shipment) => (
                    <tr key={shipment.id} className="border-t border-zinc-800">
                      <td className="px-4 py-3 font-medium text-zinc-100">
                        {shipment.trackingNumber}
                      </td>
                      <td className="px-4 py-3 text-zinc-400">{shipment.origin}</td>
                      <td className="px-4 py-3 text-zinc-400">
                        {shipment.destination}
                      </td>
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
      ) : null}
    </section>
  );
}
