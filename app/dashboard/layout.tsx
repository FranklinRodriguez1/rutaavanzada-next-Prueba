import Link from "next/link";
import { redirect } from "next/navigation";
import LogoutButton from "./logout-button";
import SessionActivityTracker from "./session-activity-tracker";
import { getCurrentUser } from "@/backend/services/authService";

function roleLabel(role: string) {
  switch (role) {
    case "SUPERADMIN":
      return "Superadmin";
    case "CLIENT":
      return "Admin";
    case "DRIVER":
      return "Conductor";
    default:
      return role;
  }
}

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  const navItems =
    user.role === "SUPERADMIN"
      ? [
          { href: "/dashboard/superadmin", label: "Resumen" },
          { href: "/dashboard/superadmin/empresas", label: "Empresas" },
          { href: "/dashboard/superadmin/pedidos", label: "Pedidos de viaje" },
        ]
      : user.role === "CLIENT"
        ? [
            { href: "/dashboard/admin", label: "Cargamentos" },
          ]
        : [
          { href: "/dashboard/driver", label: "Panel" },
        ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="grid min-h-screen lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="flex flex-col border-r border-zinc-800 bg-zinc-900/70 px-6 py-6">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-[0.24em] text-yellow-400">
              Trux Control
            </p>
            <h1 className="mt-3 text-2xl font-semibold">Dashboard</h1>
            <p className="mt-2 text-sm text-zinc-400">
              {user.email} · {roleLabel(user.role)}
            </p>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-md border border-zinc-800 px-3 py-2 text-sm text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <LogoutButton />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <SessionActivityTracker />
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/80 px-6 py-5 backdrop-blur">
            <div>
              <p className="text-sm text-zinc-400">Sesión activa</p>
              <h2 className="text-lg font-semibold">{roleLabel(user.role)}</h2>
            </div>
            <div className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
              {user.email}
            </div>
          </header>

          <main className="flex-1 px-6 py-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
