"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, ClipboardCheck, ExternalLink, FileUp, LayoutDashboard, ListChecks, Store } from "lucide-react";
import { ruta } from "@/lib/ruta";

const LINKS = [
  { href: "/admin/", txt: "Tablero", icono: LayoutDashboard, exacto: true },
  { href: "/admin/charlas/", txt: "Charlas", icono: ListChecks },
  { href: "/admin/importar/", txt: "Importar grilla", icono: FileUp },
  { href: "/admin/certificados/", txt: "Certificados", icono: Award },
  { href: "/admin/expositores/", txt: "Expositores", icono: Store },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin/charlas/imprimir")) return <>{children}</>;

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
      <aside className="no-print sticky top-14 hidden h-[calc(100vh-5rem)] w-56 shrink-0 flex-col md:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ruta("/marca/logo-circulo.png")} alt="" width={40} height={38} className="h-10 w-auto" />
          <span className="leading-tight">
            <span className="block text-sm font-bold">Expo Oberá 2027</span>
            <span className="block text-xs text-gris">Organización</span>
          </span>
        </div>
        <nav className="space-y-1">
          {LINKS.map((l) => {
            const activo = l.exacto ? path === "/admin" || path === "/admin/" : path.startsWith(l.href.replace(/\/$/, ""));
            const I = l.icono;
            return (
              <Link key={l.href} href={l.href} className={`flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium transition ${activo ? "bg-black/[0.06] text-tinta" : "text-gris hover:bg-black/5 hover:text-tinta"}`}>
                <I size={16} /> {l.txt}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-1 border-t border-linea pt-4 text-sm">
          <Link href="/sala/" className="flex items-center gap-2.5 rounded-full px-3 py-2 text-gris hover:bg-black/5 hover:text-tinta">
            <ClipboardCheck size={16} /> Modo sala
          </Link>
          <Link href="/charlas/" className="flex items-center gap-2.5 rounded-full px-3 py-2 text-gris hover:bg-black/5 hover:text-tinta">
            <ExternalLink size={16} /> Página pública
          </Link>
          <p className="px-3 pt-2 text-xs text-gris">Sesión: organizacion@expo (demo)</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <nav className="no-print mb-4 flex gap-1 overflow-x-auto md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-full border border-linea bg-papel px-3 py-1.5 text-sm">
              {l.txt}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </div>
  );
}
