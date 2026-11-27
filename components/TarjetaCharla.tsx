"use client";

import Link from "next/link";
import { Check, MapPin, Plus, TriangleAlert } from "lucide-react";
import { useDemo } from "@/lib/store";
import { horario, seSuperponen } from "@/lib/format";
import type { Charla } from "@/lib/types";
import { Etiqueta } from "./ui";

export function TarjetaCharla({ charla }: { charla: Charla }) {
  const { s, a } = useDemo();
  const casa = s.casas.find((c) => c.id === charla.casaId);
  const elegida = s.seleccion.includes(charla.id);
  const choca = elegida && s.charlas.some((o) => s.seleccion.includes(o.id) && seSuperponen(o, charla));

  return (
    <article className={`flex flex-col rounded-2xl border bg-papel p-4 transition ${elegida ? "border-yerba ring-2 ring-yerba/15" : "border-linea hover:border-borde"}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="num font-semibold text-tinta">{horario(charla)}</span>
        <span className="flex items-center gap-1 text-gris">
          <MapPin size={12} /> {casa?.nombre}
        </span>
        <Etiqueta tono="yerba" className="ml-auto">
          {charla.tematica}
        </Etiqueta>
      </div>
      <Link href={`/charlas/detalle/?id=${charla.id}`} className="mt-3 text-lg font-semibold leading-snug hover:text-yerba">
        {charla.titulo}
      </Link>
      <p className="mt-1.5 text-sm text-gris">
        {charla.disertante.nombre} · {charla.disertante.institucion}
      </p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        {choca ? (
          <span className="flex items-center gap-1 text-xs font-medium text-aviso">
            <TriangleAlert size={13} /> Se superpone con otra elegida
          </span>
        ) : (
          <span />
        )}
        <button
          onClick={() => a.toggleSeleccion(charla.id)}
          className={`flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${elegida ? "bg-yerba text-white hover:bg-yerba-oscuro" : "border border-borde bg-white hover:border-yerba hover:text-yerba"}`}
        >
          {elegida ? (
            <>
              <Check size={15} /> Agregada
            </>
          ) : (
            <>
              <Plus size={15} /> Agregar
            </>
          )}
        </button>
      </div>
    </article>
  );
}
