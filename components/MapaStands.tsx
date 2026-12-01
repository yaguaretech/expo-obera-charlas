"use client";

import { PLANOS, STANDS_CATALOGO, ZONAS, ZONAS_EN_GENERAL } from "@/lib/plano";
import { ruta } from "@/lib/ruta";
import type { Stand, ZonaStand } from "@/lib/types";

export const ESTADOS: Record<Stand["estado"], { nombre: string; chip: string; punto: string }> = {
  libre: { nombre: "Libre", chip: "bg-expo text-white", punto: "bg-expo" },
  reservado: { nombre: "Reservado", chip: "bg-sol text-tinta", punto: "bg-sol" },
  ocupado: { nombre: "Ocupado", chip: "bg-[#7a837d] text-white", punto: "bg-[#7a837d]" },
};

const POS = new Map(STANDS_CATALOGO.map((c) => [c.id, c.pos]));

/**
 * Plano de una zona, tomado del catálogo de ventas, con un botón sobre la etiqueta de cada stand.
 * El color dice el estado; con `original` se ve el plano tal cual (categorías y medidas).
 */
export function MapaZona({
  zona,
  stands,
  elegido,
  onElegir,
  original = false,
  soloLibres = false,
}: {
  zona: ZonaStand;
  stands: Stand[];
  elegido?: string;
  onElegir: (id: string) => void;
  original?: boolean;
  soloLibres?: boolean;
}) {
  const [ancho, alto] = PLANOS[zona];
  const apaisado = ancho > alto;
  return (
    <div className={apaisado ? "-mx-1 overflow-x-auto px-1 pb-2" : ""}>
      <div className={`@container relative mx-auto ${apaisado ? "min-w-[600px]" : "max-w-[540px]"}`} style={{ aspectRatio: `${ancho} / ${alto}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ruta(`/planos/plano-${zona}.webp`)} alt={`Plano de ${ZONAS.find((z) => z.id === zona)?.nombre}`} className="absolute inset-0 h-full w-full rounded-lg" draggable={false} />
        {stands.map((st) => {
          const p = POS.get(st.id)?.[zona];
          if (!p) return null;
          const activo = st.id === elegido;
          const atenuado = soloLibres && st.estado !== "libre";
          // El texto se escala con el ancho del plano (cqw), así acompaña al tamaño de la etiqueta.
          const fuente = Math.min(p.h * (alto / ancho), p.w) * 0.5;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onElegir(st.id)}
              aria-label={`Stand ${st.id}, ${ESTADOS[st.estado].nombre.toLowerCase()}`}
              aria-pressed={activo}
              title={`Stand ${st.id} · ${ESTADOS[st.estado].nombre}`}
              className={`absolute flex cursor-pointer items-center justify-center rounded-[3px] font-bold leading-none transition-[transform,opacity,box-shadow] duration-150 hover:z-10 hover:scale-125 ${
                original ? "bg-transparent text-transparent hover:ring-2 hover:ring-tinta" : `${ESTADOS[st.estado].chip} shadow-[0_0_0_1.5px_white]`
              } ${atenuado ? "opacity-25" : ""} ${activo ? "z-20 scale-125 !opacity-100 ring-[3px] ring-tinta ring-offset-1" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, height: `${p.h}%`, fontSize: `${fuente}cqw` }}
            >
              {Number(st.id)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Mapa general del predio: cada zona se puede tocar y muestra cuántos stands libres tiene. */
export function MapaGeneral({ stands, onZona }: { stands: Stand[]; onZona: (z: ZonaStand) => void }) {
  const [ancho, alto] = PLANOS.general;
  const libres = (z: ZonaStand) => stands.filter((s) => s.zona === z && s.estado === "libre").length;
  return (
    <>
      <div className="@container relative mx-auto max-w-[560px]" style={{ aspectRatio: `${ancho} / ${alto}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ruta("/planos/plano-general.webp")} alt="Mapa general del Parque de las Naciones" className="absolute inset-0 h-full w-full rounded-lg" draggable={false} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {ZONAS.map((z) =>
            ZONAS_EN_GENERAL[z.id].areas.map((a, i) => (
              <polygon
                key={`${z.id}-${i}`}
                points={a.map(([x, y]) => `${x},${y}`).join(" ")}
                onClick={() => onZona(z.id)}
                className="cursor-pointer fill-white/0 stroke-transparent transition hover:fill-white/30 hover:stroke-tinta"
                strokeWidth={0.4}
                vectorEffect="non-scaling-stroke"
              />
            )),
          )}
        </svg>
        {ZONAS.map((z) => {
          const p = ZONAS_EN_GENERAL[z.id].cartel;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onZona(z.id)}
              aria-label={`${z.nombre}: ${libres(z.id)} stands libres`}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-full bg-tinta px-[1.4cqw] py-[0.5cqw] text-[2.2cqw] font-bold text-white shadow-md ring-2 ring-white transition hover:scale-110 hover:bg-yerba"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {libres(z.id)} libres
            </button>
          );
        })}
      </div>
      <div className="mx-auto mt-4 grid max-w-[560px] grid-cols-2 gap-2">
        {ZONAS.map((z) => (
          <button key={z.id} type="button" onClick={() => onZona(z.id)} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-borde bg-white px-3 py-2.5 text-left text-sm transition hover:border-yerba">
            <span className="font-medium">{z.nombre.replace("Espacios externos · ", "Externos · ")}</span>
            <span className="num shrink-0 text-xs font-semibold text-yerba">{libres(z.id)} libres</span>
          </button>
        ))}
      </div>
    </>
  );
}
