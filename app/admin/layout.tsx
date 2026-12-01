"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, BarChart3, ClipboardCheck, ExternalLink, FileUp, LayoutDashboard, ListChecks, Map as MapaIcono, Store } from "lucide-react";
import { ruta } from "@/lib/ruta";

// Stands y expositores primero: es lo que más pesa para la organización.
const GRUPOS = [
  {
    titulo: "Stands y expositores",
    links: [
      { href: "/admin/stands/", txt: "Mapa de stands", icono: MapaIcono, exacto: true },
      { href: "/admin/stands/estadisticas/", txt: "Estadísticas", icono: BarChart3 },
      { href: "/admin/expositores/", txt: "Certificados de expositores", icono: Store },
    ],
  },
  {
    titulo: "Charlas técnicas",
    links: [
      { href: "/admin/", txt: "Tablero de charlas", icono: LayoutDashboard, exacto: true },
      { href: "/admin/charlas/", txt: "Charlas", icono: ListChecks },
      { href: "/admin/importar/", txt: "Importar grilla", icono: FileUp },
      { href: "/admin/certificados/", txt: "Certificados de asistencia", icono: Award },
    ],
  },
];
const LINKS = GRUPOS.flatMap((g) => g.links);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin/charlas/imprimir") || path.startsWith("/admin/expositores/imprimir")) return <>{children}</>;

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
        <nav className="space-y-5">
          {GRUPOS.map((g) => (
            <div key={g.titulo}>
              <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wide text-gris/80">{g.titulo}</p>
              <div className="space-y-0.5">
                {g.links.map((l) => {
                  const sinBarra = path.replace(/\/$/, "");
                  const activo = "exacto" in l && l.exacto ? sinBarra === l.href.replace(/\/$/, "") : sinBarra.startsWith(l.href.replace(/\/$/, ""));
                  const I = l.icono;
                  return (
                    <Link key={l.href} href={l.href} className={`flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium transition ${activo ? "bg-black/[0.06] text-tinta" : "text-gris hover:bg-black/5 hover:text-tinta"}`}>
                      <I size={16} className="shrink-0" /> {l.txt}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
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
