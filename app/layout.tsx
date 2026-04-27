import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Trux Control",
  description: "Registro, login JWT y dashboards por rol con Prisma y Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className="min-h-full bg-zinc-950 font-sans"
    >
      <body className="min-h-full bg-zinc-950 text-zinc-100">{children}</body>
    </html>
  );
}
