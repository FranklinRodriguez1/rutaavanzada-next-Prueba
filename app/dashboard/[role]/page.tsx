import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import DriverShipmentsPanel from "../driver-shipments-panel";
import ShipmentManager, { type ShipmentRow } from "../shipment-manager";
import { getCurrentUser } from "@/backend/services/authService";
import { getCompanyStats } from "@/backend/services/companyService";
import {
  getShipmentStats,
  listDriverShipments,
  listShipmentCompanies,
  listShipments,
} from "@/backend/services/shipmentService";

function roleToRoute(role: UserRole) {
  switch (role) {
    case UserRole.SUPERADMIN:
      return "/dashboard/superadmin";
    case UserRole.CLIENT:
      return "/dashboard/admin";
    case UserRole.DRIVER:
      return "/dashboard/driver";
    default:
      return "/dashboard";
  }
}

function routeToRole(routeRole: string) {
  switch (routeRole.toLowerCase()) {
    case "admin":
    case "client":
      return UserRole.CLIENT;
    case "superadmin":
      return UserRole.SUPERADMIN;
    case "driver":
      return UserRole.DRIVER;
    default:
      return null;
  }
}

function roleTitle(role: UserRole) {
  switch (role) {
    case UserRole.SUPERADMIN:
      return "Superadmin";
    case UserRole.CLIENT:
      return "Admin";
    case UserRole.DRIVER:
      return "Conductor";
  }
}

function roleDescription(role: UserRole) {
  switch (role) {
    case UserRole.SUPERADMIN:
      return "Gestiona empresas, revisa sus cargamentos, ve los conductores operativos y registra solicitudes de nuevos perfiles.";
    case UserRole.CLIENT:
      return "Gestiona cargamentos, revisa su estado y mantiene el flujo operativo al día.";
    case UserRole.DRIVER:
      return "Revisa tu perfil operativo, vehículo y cargas asignadas.";
  }
}

export default async function RoleDashboard({
  params,
}: Readonly<{
  params: Promise<{ role: string }>;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { role } = await params;
  const normalizedRole = routeToRole(role);

  if (!normalizedRole || normalizedRole !== user.role) {
    redirect(roleToRoute(user.role));
  }

  const isSuperadmin = user.role === UserRole.SUPERADMIN;
  const isAdmin = user.role === UserRole.CLIENT;
  const isDriver = user.role === UserRole.DRIVER;

  const companyStats = isSuperadmin ? await getCompanyStats(user) : null;

  const shipmentData = isAdmin ? await listShipments(user) : [];
  const shipmentCompanies = isAdmin ? await listShipmentCompanies(user) : [];
  const shipmentStats = isAdmin ? await getShipmentStats(user) : null;
  const driverShipmentData = isDriver ? await listDriverShipments(user) : [];

  const normalizedShipments: ShipmentRow[] = shipmentData.map((shipment) => ({
    ...shipment,
    createdAt: shipment.createdAt.toISOString(),
    updatedAt: shipment.updatedAt.toISOString(),
  }));

  const normalizedDriverShipments: ShipmentRow[] = driverShipmentData.map(
    (shipment) => ({
      ...shipment,
      createdAt: shipment.createdAt.toISOString(),
      updatedAt: shipment.updatedAt.toISOString(),
    })
  );

  if (isDriver) {
    return (
      <div className="space-y-8">
        <DriverShipmentsPanel shipments={normalizedDriverShipments} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr_0.7fr]">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-yellow-400">
            {roleTitle(user.role)}
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-zinc-100">
            {roleDescription(user.role)}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
            {user.role === UserRole.SUPERADMIN
              ? "Desde aquí puedes abrir el perfil de cada empresa, revisar los conductores que ya operan sus cargamentos y dejar solicitada una nueva incorporación cuando haga falta."
              : user.role === UserRole.CLIENT
                ? "Desde aquí puedes abrir tus cargamentos, ajustar su información y seguir el estado operativo sin perder de vista la trazabilidad."
                : "Desde aquí puedes consultar tu operación, tus asignaciones y el vehículo con el que sales a ruta."}
          </p>
        </div>

        {companyStats ? (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Empresas visibles</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-100">
                {companyStats.totalCompanies}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Usuarios operativos</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-100">
                {companyStats.totalClients + companyStats.totalDrivers}
              </p>
            </div>
          </>
        ) : shipmentStats ? (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Cargamentos totales</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-100">
                {shipmentStats.totalShipments}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Cargamentos activos</p>
              <p className="mt-3 text-3xl font-semibold text-zinc-100">
                {shipmentStats.activeShipments}
              </p>
            </div>
          </>
        ) : null}
      </section>

      {isAdmin ? (
        <ShipmentManager
          title="Cargamentos"
          description="Crea y revisa cargamentos desde el panel del admin."
          shipments={normalizedShipments}
          companies={shipmentCompanies}
        />
      ) : null}
    </div>
  );
}
