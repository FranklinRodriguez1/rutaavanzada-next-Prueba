import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import CompanyManager, { type CompanyRow } from "@/app/dashboard/company-manager";
import { getCurrentUser } from "@/backend/services/authService";
import { listCompanyOperations } from "@/backend/services/companyService";

export default async function SuperadminCompaniesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== UserRole.SUPERADMIN) {
    redirect("/dashboard");
  }

  const companyData = await listCompanyOperations(user);

  const normalizedCompanies: CompanyRow[] = companyData.map((company) => ({
    ...company,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
    owner: company.owner
      ? {
          ...company.owner,
        }
      : null,
    shipments: company.shipments?.map((shipment) => ({
      ...shipment,
      createdAt: shipment.createdAt.toISOString(),
      updatedAt: shipment.updatedAt.toISOString(),
      company: {
        id: company.id,
        name: company.name,
        nit: company.nit,
      },
      driver: shipment.driver
        ? {
            ...shipment.driver,
            user: {
              ...shipment.driver.user,
            },
            vehicle: {
              ...shipment.driver.vehicle,
            },
          }
        : null,
    })),
  }));

  return (
    <CompanyManager
      title="Empresas"
      description="Gestiona el CRUD de empresas. Al seleccionar una empresa puedes ver su perfil operativo."
      companies={normalizedCompanies}
    />
  );
}
