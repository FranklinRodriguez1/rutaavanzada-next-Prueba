import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import SuperadminShipmentReview from "@/app/dashboard/superadmin-shipment-review";
import type { ShipmentRow } from "@/app/dashboard/shipment-manager";
import { getCurrentUser } from "@/backend/services/authService";
import { listAllShipmentsForSuperadmin } from "@/backend/services/shipmentService";

export default async function SuperadminShipmentsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== UserRole.SUPERADMIN) {
    redirect("/dashboard");
  }

  const shipmentData = await listAllShipmentsForSuperadmin(user);

  const shipments: ShipmentRow[] = shipmentData.map((shipment) => ({
    ...shipment,
    createdAt: shipment.createdAt.toISOString(),
    updatedAt: shipment.updatedAt.toISOString(),
  }));

  return <SuperadminShipmentReview shipments={shipments} />;
}
