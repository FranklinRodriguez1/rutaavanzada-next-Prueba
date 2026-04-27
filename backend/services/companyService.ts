import { UserRole } from "@prisma/client";
import { prisma } from "../utils/prisma";

export type CurrentUser = {
  id: string;
  email: string;
  role: UserRole;
};

export type CompanyInput = {
  name: string;
  nit: string;
  address: string;
};

export type CompanyUpdateInput = CompanyInput;

export type CompanyOperationShipment = {
  id: string;
  trackingNumber: string;
  description: string;
  weight: number;
  origin: string;
  destination: string;
  status: string;
  companyId: string;
  driverId: string | null;
  createdAt: Date;
  updatedAt: Date;
  driver: {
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
};

export type CompanyOperationRow = {
  id: string;
  name: string;
  nit: string;
  address: string;
  ownerId: string | null;
  createdAt: Date;
  updatedAt: Date;
  owner: {
    id: string;
    email: string;
    role: string;
  } | null;
  shipments: CompanyOperationShipment[];
};

const companySelect = {
  id: true,
  name: true,
  nit: true,
  address: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  owner: {
    select: {
      id: true,
      email: true,
      role: true,
    },
  },
} as const;

const companyOperationsSelect = {
  ...companySelect,
  shipments: {
    select: {
      id: true,
      trackingNumber: true,
      description: true,
      weight: true,
      origin: true,
      destination: true,
      status: true,
      companyId: true,
      driverId: true,
      createdAt: true,
      updatedAt: true,
      driver: {
        select: {
          id: true,
          licenseNumber: true,
          kycStatus: true,
          user: {
            select: {
              id: true,
              email: true,
              role: true,
            },
          },
          vehicle: {
            select: {
              id: true,
              plate: true,
              brand: true,
              model: true,
              capacity: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  },
} as const;

function ensureSuperadmin(currentUser: CurrentUser) {
  if (currentUser.role !== UserRole.SUPERADMIN) {
    throw new Error("Solo el superadmin puede administrar empresas");
  }
}

export async function listCompanies(currentUser: CurrentUser) {
  ensureSuperadmin(currentUser);

  return prisma.company.findMany({
    select: companySelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function listCompanyOperations(currentUser: CurrentUser) {
  ensureSuperadmin(currentUser);

  return prisma.company.findMany({
    select: companyOperationsSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function createCompany(currentUser: CurrentUser, input: CompanyInput) {
  ensureSuperadmin(currentUser);

  const name = input.name.trim();
  const nit = input.nit.trim();
  const address = input.address.trim();

  if (!name || !nit || !address) {
    throw new Error("Nombre, NIT y dirección son obligatorios");
  }

  const existingCompany = await prisma.company.findUnique({
    where: { nit },
    select: { id: true },
  });

  if (existingCompany) {
    throw new Error("Ya existe una empresa con ese NIT");
  }

  return prisma.company.create({
    data: {
      name,
      nit,
      address,
      ownerId: currentUser.id,
    },
    select: companySelect,
  });
}

export async function updateCompany(
  currentUser: CurrentUser,
  companyId: string,
  input: CompanyUpdateInput
) {
  ensureSuperadmin(currentUser);

  const existingCompany = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!existingCompany) {
    throw new Error("La empresa no existe");
  }

  const name = input.name.trim();
  const nit = input.nit.trim();
  const address = input.address.trim();

  if (!name || !nit || !address) {
    throw new Error("Nombre, NIT y dirección son obligatorios");
  }

  return prisma.company.update({
    where: { id: companyId },
    data: {
      name,
      nit,
      address,
    },
    select: companySelect,
  });
}

export async function deleteCompany(currentUser: CurrentUser, companyId: string) {
  ensureSuperadmin(currentUser);

  const existingCompany = await prisma.company.findUnique({
    where: { id: companyId },
    select: {
      id: true,
      ownerId: true,
    },
  });

  if (!existingCompany) {
    throw new Error("La empresa no existe");
  }

  await prisma.company.delete({
    where: { id: companyId },
  });

  return { success: true };
}

export async function getCompanyStats(currentUser: CurrentUser) {
  ensureSuperadmin(currentUser);

  const [totalCompanies, totalClients, totalDrivers] = await Promise.all([
    prisma.company.count(),
    prisma.user.count({ where: { role: UserRole.CLIENT } }),
    prisma.user.count({ where: { role: UserRole.DRIVER } }),
  ]);

  return {
    totalCompanies,
    totalClients,
    totalDrivers,
  };
}

export async function requestDriverForCompany(
  currentUser: CurrentUser,
  companyId: string,
  notes?: string
) {
  ensureSuperadmin(currentUser);

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: {
      id: true,
      name: true,
      nit: true,
    },
  });

  if (!company) {
    throw new Error("La empresa no existe");
  }

  await prisma.auditLog.create({
    data: {
      action: "REQUEST_DRIVER",
      details: JSON.stringify({
        companyId: company.id,
        companyName: company.name,
        nit: company.nit,
        notes: notes?.trim() || "",
      }),
      userId: currentUser.id,
    },
  });

  return {
    success: true,
  };
}
