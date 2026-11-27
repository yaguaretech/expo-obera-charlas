"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ruta } from "@/lib/ruta";

export function PublicHeader() {
  const path = usePathname();
  const link = (href: string, txt: string) => (
    <Link href={href} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${path.startsWith(href.replace(/\/$/, "")) ? "bg-white/15 text-white" : "text-white/75 hover:text-white"}`}>
      {txt}
    </Link>
  );
  return (
    <header className="bg-yerba-oscuro text-white no-print">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:py-4">
        <Link href="/charlas/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ruta("/marca/logo-blanco.png")} alt="Exposición Agroindustrial Oberá" width={96} height={44} className="h-11 w-auto" />
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-base font-semibold sm:text-lg">Charlas técnicas</span>
            <span className="block whitespace-nowrap text-sm text-white/80">10 y 11 de abril 2027 · Oberá</span>
          </span>
        </Link>
        <nav className="-mx-1 flex gap-1">
          {link("/charlas/", "Charlas")}
          {link("/mis-inscripciones/", "Mis inscripciones")}
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="no-print mt-16 border-t border-linea py-8 text-center text-xs text-gris">
      Demo del sistema de inscripción · Datos ficticios · Desarrollado por Yaguaretech
    </footer>
  );
}
