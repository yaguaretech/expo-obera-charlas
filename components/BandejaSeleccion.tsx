"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { useDemo } from "@/lib/store";
import { seSuperponen } from "@/lib/format";

export function BandejaSeleccion() {
  const { s } = useDemo();
  const path = usePathname();
  if (!path.startsWith("/charlas") || s.seleccion.length === 0) return null;
  const elegidas = s.charlas.filter((c) => s.seleccion.includes(c.id));
  const choques = elegidas.some((a) => elegidas.some((b) => seSuperponen(a, b)));

  return (
    <div className="no-print fixed bottom-4 left-4 z-30 w-[min(420px,calc(100vw-2rem))] rounded-2xl bg-tinta p-4 text-white shadow-2xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg font-semibold">
            {elegidas.length} {elegidas.length === 1 ? "charla elegida" : "charlas elegidas"}
          </p>
          {choques ? (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-sol">
              <TriangleAlert size={13} /> Hay charlas en el mismo horario
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-white/60">Completás tus datos una sola vez</p>
          )}
        </div>
        <Link href="/inscripcion/" className="flex items-center gap-2 min-h-11 rounded-full bg-expo px-5 py-2.5 text-sm font-bold text-tinta hover:bg-[#4cc174]">
          Inscribirme <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
