import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/services/authService";

function roleRoute(role: string) {
  switch (role) {
    case "SUPERADMIN":
      return "/dashboard/superadmin";
    case "CLIENT":
      return "/dashboard/admin";
    case "DRIVER":
      return "/dashboard/driver";
    default:
      return "/auth/login";
  }
}

export default async function DashboardIndex() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  redirect(roleRoute(user.role));
}
