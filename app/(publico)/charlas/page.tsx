"use client";

import { useMemo, useState } from "react";
import { Search, Sun, Sunset } from "lucide-react";
import { useDemo } from "@/lib/store";
import { DIAS, franja, ordenarCharlas } from "@/lib/format";
import type { Dia } from "@/lib/types";
import { TarjetaCharla } from "@/components/TarjetaCharla";
import { inputCls } from "@/components/ui";

export default function Grilla() {
  const { s } = useDemo();
  const [dia, setDia] = useState<Dia>("2027-04-10");
  const [casa, setCasa] = useState<string>("todas");
  const [tematica, setTematica] = useState<string>("todas");
  const [q, setQ] = useState("");

  const tematicas = useMemo(() => [...new Set(s.charlas.map((c) => c.tematica))].sort(), [s.charlas]);

  const visibles = s.charlas
    .filter((c) => c.dia === dia)
    .filter((c) => casa === "todas" || c.casaId === casa)
    .filter((c) => tematica === "todas" || c.tematica === tematica)
    .filter((c) => !q || `${c.titulo} ${c.disertante.nombre} ${c.disertante.institucion}`.toLowerCase().includes(q.toLowerCase()))
    .sort(ordenarCharlas);

  const porFranja = (["Mañana", "Tarde"] as const).map((f) => ({ f, charlas: visibles.filter((c) => franja(c.inicio) === f) }));

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Charlas técnicas</h1>
          <p className="mt-2 text-gris">Gratuitas · cupos limitados. Elegí las que te interesan y anotate a todas de una vez.</p>
        </div>
        <div className="flex rounded-full border border-linea bg-papel p-1">
          {DIAS.map((d) => (
            <button
              key={d.id}
              onClick={() => setDia(d.id)}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${dia === d.id ? "bg-yerba text-white" : "text-gris hover:text-tinta"}`}
            >
              {d.largo.replace(" de abril", "")}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {[{ id: "todas", nombre: "Todas las casas" }, ...s.casas].map((c) => (
          <button
            key={c.id}
            onClick={() => setCasa(c.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${casa === c.id ? "border-tinta bg-tinta text-white" : "border-linea bg-papel text-gris hover:text-tinta"}`}
          >
            {c.nombre}
          </button>
        ))}
        <select value={tematica} onChange={(e) => setTematica(e.target.value)} className={`${inputCls} !w-auto !rounded-full !py-1.5`}>
          <option value="todas">Todas las temáticas</option>
          {tematicas.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <div className="relative ml-auto w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gris" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar charla o disertante" className={`${inputCls} !rounded-full !py-1.5 pl-9`} />
        </div>
      </div>

      {porFranja.map(({ f, charlas }) => (
        <section key={f} className="mt-10">
          <h2 className="mb-4 flex items-baseline gap-2 font-display text-xl font-semibold">
            {f === "Mañana" ? <Sun size={16} className="text-sol" /> : <Sunset size={16} className="text-aviso" />}
            {f} <span className="font-normal normal-case tracking-normal">· {f === "Mañana" ? "10 a 12 h" : "15 a 19 h"}</span>
          </h2>
          {charlas.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-linea p-6 text-center text-sm text-gris">No hay charlas con estos filtros.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {charlas.map((c) => (
                <TarjetaCharla key={c.id} charla={c} />
              ))}
            </div>
          )}
        </section>
      ))}
      <div className="h-24" />
    </main>
  );
}
