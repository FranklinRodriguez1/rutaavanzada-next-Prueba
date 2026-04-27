import Link from "next/link";
import { getUsers } from "@/backend/services/userService";

export default async function UsersPage() {
  const users = await getUsers();

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-yellow-400">
              Prisma backend
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Usuarios creados</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Esta vista lee directo desde la base de datos usando el schema del backend.
            </p>
          </div>

          <Link
            href="/auth/register"
            className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300"
          >
            Crear usuario
          </Link>
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-zinc-950 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Creado</th>
                <th className="px-4 py-3 font-medium">ID</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr className="border-t border-zinc-800">
                  <td className="px-4 py-6 text-zinc-400" colSpan={4}>
                    Todavía no hay usuarios creados.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-t border-zinc-800">
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3 text-yellow-300">{user.role}</td>
                    <td className="px-4 py-3 text-zinc-400">
                      {user.createdAt.toLocaleString("es-CO")}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                      {user.id}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
