import { ShipmentStatus, UserRole } from "@prisma/client";
import { prisma } from "../utils/prisma";

export type CurrentUser = {
  id: string;
  email: string;
  role: UserRole;
};

export type ShipmentInput = {
  trackingNumber: string;
  description: string;
  weight: number;
  origin: string;
  destination: string;
  companyId: string;
};

export type ShipmentUpdateInput = {
  description?: string;
  weight?: number;
  origin?: string;
  destination?: string;
  status?: ShipmentStatus;
  driverId?: string | null;
};

const shipmentCompanySelect = {
  id: true,
  name: true,
  nit: true,
} as const;

const shipmentSelect = {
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
  company: {
    select: shipmentCompanySelect,
  },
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
} as const;

function ensureAdmin(currentUser: CurrentUser) {
  if (currentUser.role !== UserRole.CLIENT) {
    throw new Error("Solo el admin puede administrar cargamentos");
  }
}

function ensureDriver(currentUser: CurrentUser) {
  if (currentUser.role !== UserRole.DRIVER) {
    throw new Error("Solo el conductor puede gestionar esta operación");
  }
}

function ensureSuperadmin(currentUser: CurrentUser) {
  if (currentUser.role !== UserRole.SUPERADMIN) {
    throw new Error("Solo el superadmin puede editar cargamentos de empresa");
  }
}

export async function listShipmentCompanies(currentUser: CurrentUser) {
  ensureAdmin(currentUser);

  return prisma.company.findMany({
    select: shipmentCompanySelect,
    orderBy: {
      name: "asc",
    },
  });
}

export async function listShipments(currentUser: CurrentUser) {
  ensureAdmin(currentUser);

  return prisma.shipment.findMany({
    select: shipmentSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function listAllShipmentsForSuperadmin(currentUser: CurrentUser) {
  ensureSuperadmin(currentUser);

  return prisma.shipment.findMany({
    select: shipmentSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function listDriverShipments(currentUser: CurrentUser) {
  ensureDriver(currentUser);

  return prisma.shipment.findMany({
    where: {
      status: ShipmentStatus.AVAILABLE,
      driverId: null,
    },
    select: shipmentSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function createShipment(currentUser: CurrentUser, input: ShipmentInput) {
  ensureAdmin(currentUser);

  const trackingNumber = input.trackingNumber.trim();
  const description = input.description.trim();
  const origin = input.origin.trim();
  const destination = input.destination.trim();
  const companyId = input.companyId.trim();

  if (!trackingNumber || !description || !origin || !destination || !companyId) {
    throw new Error("Todos los campos del cargamento son obligatorios");
  }

  const weight = Number(input.weight);

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error("El peso debe ser un número mayor a cero");
  }

  const existingShipment = await prisma.shipment.findUnique({
    where: { trackingNumber },
    select: { id: true },
  });

  if (existingShipment) {
    throw new Error("Ya existe un cargamento con ese número de seguimiento");
  }

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { id: true },
  });

  if (!company) {
    throw new Error("La empresa seleccionada no existe");
  }

  return prisma.shipment.create({
    data: {
      trackingNumber,
      description,
      weight,
      origin,
      destination,
      companyId,
      status: ShipmentStatus.PENDING,
    },
    select: shipmentSelect,
  });
}

export async function getShipmentStats(currentUser: CurrentUser) {
  ensureAdmin(currentUser);

  const [totalShipments, pendingShipments, activeShipments] = await Promise.all([
    prisma.shipment.count(),
    prisma.shipment.count({ where: { status: ShipmentStatus.PENDING } }),
    prisma.shipment.count({
      where: {
        status: {
          in: [ShipmentStatus.ASSIGNED, ShipmentStatus.IN_TRANSIT],
        },
      },
    }),
  ]);

  return {
    totalShipments,
    pendingShipments,
    activeShipments,
  };
}

export async function updateShipment(
  currentUser: CurrentUser,
  shipmentId: string,
  input: ShipmentUpdateInput
) {
  ensureSuperadmin(currentUser);

  const existingShipment = await prisma.shipment.findUnique({
    where: { id: shipmentId },
    select: {
      id: true,
    },
  });

  if (!existingShipment) {
    throw new Error("El cargamento no existe");
  }

  const data: {
    description?: string;
    weight?: number;
    origin?: string;
    destination?: string;
    status?: ShipmentStatus;
    driverId?: string | null;
  } = {};

  if (input.description !== undefined) {
    const description = input.description.trim();
    if (!description) {
      throw new Error("La descripción es obligatoria");
    }
    data.description = description;
  }

  if (input.weight !== undefined) {
    const weight = Number(input.weight);
    if (!Number.isFinite(weight) || weight <= 0) {
      throw new Error("El peso debe ser un número mayor a cero");
    }
    data.weight = weight;
  }

  if (input.origin !== undefined) {
    const origin = input.origin.trim();
    if (!origin) {
      throw new Error("El origen es obligatorio");
    }
    data.origin = origin;
  }

  if (input.destination !== undefined) {
    const destination = input.destination.trim();
    if (!destination) {
      throw new Error("El destino es obligatorio");
    }
    data.destination = destination;
  }

  if (input.status !== undefined) {
    data.status = input.status;
  }

  if (input.driverId !== undefined) {
    if (input.driverId === null || input.driverId.trim() === "") {
      data.driverId = null;
    } else {
      const driver = await prisma.driver.findUnique({
        where: { id: input.driverId.trim() },
        select: {
          id: true,
        },
      });

      if (!driver) {
        throw new Error("El conductor seleccionado no existe");
      }

      data.driverId = driver.id;
    }
  }

  if (Object.keys(data).length === 0) {
    throw new Error("Debes enviar al menos un campo para actualizar");
  }

  return prisma.shipment.update({
    where: { id: shipmentId },
    data,
    select: shipmentSelect,
  });
}
