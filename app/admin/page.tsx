"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, TrendingDown } from "lucide-react";
import { useDemo } from "@/lib/store";
import { DIAS, descargarCSV, diaCorto, fechaCorta, horario } from "@/lib/format";
import type { Dia } from "@/lib/types";
import { Barra, Boton, Etiqueta, Tarjeta } from "@/components/ui";

const UMBRAL_REFORZAR = 15;

export default function Tablero() {
  const { s, activasPorCharla, personaPorId } = useDemo();
  const router = useRouter();
  const [dia, setDia] = useState<Dia | "todos">("todos");
  const [orden, setOrden] = useState<"inscriptos" | "horario">("inscriptos");

  const datos = useMemo(() => {
    const activas = s.inscripciones.filter((i) => i.estado === "confirmada");
    const personas = new Set(activas.map((i) => i.personaId));
    const presentes = activas.filter((i) => i.presenteEn).length;

    const porFecha = new Map<string, number>();
    activas.forEach((i) => {
      const k = i.creadaEn.slice(0, 10);
      porFecha.set(k, (porFecha.get(k) ?? 0) + 1);
    });
    const fechas = [...porFecha.entries()].sort(([a], [b]) => a.localeCompare(b));

    const perfiles = new Map<string, number>();
    const localidades = new Map<string, number>();
    personas.forEach((pid) => {
      const p = personaPorId.get(pid);
      if (!p) return;
      perfiles.set(p.perfil, (perfiles.get(p.perfil) ?? 0) + 1);
      const loc = p.localidad || "Sin dato";
      localidades.set(loc, (localidades.get(loc) ?? 0) + 1);
    });

    return {
      activas: activas.length,
      personas: personas.size,
      presentes,
      fechas,
      perfiles: [...perfiles.entries()].sort((a, b) => b[1] - a[1]),
      localidades: [...localidades.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  }, [s.inscripciones, personaPorId]);

  const filas = s.charlas
    .filter((c) => dia === "todos" || c.dia === dia)
    .map((c) => {
      const l = activasPorCharla.get(c.id) ?? [];
      return { c, inscriptos: l.length, presentes: l.filter((i) => i.presenteEn).length };
    })
    .sort((a, b) => (orden === "inscriptos" ? b.inscriptos - a.inscriptos : a.c.dia.localeCompare(b.c.dia) || a.c.inicio.localeCompare(b.c.inicio)));
  const max = Math.max(1, ...filas.map((f) => f.inscriptos));
  const aReforzar = s.charlas.filter((c) => (activasPorCharla.get(c.id)?.length ?? 0) < UMBRAL_REFORZAR).length;
  const maxFecha = Math.max(1, ...datos.fechas.map(([, n]) => n));
  const casa = (id: string) => s.casas.find((x) => x.id === id)?.nombre;

  const exportarResumen = () =>
    descargarCSV("resumen-charlas.csv", [
      ["Día", "Horario", "Casa", "Charla", "Disertante", "Inscriptos", "Presentes"],
      ...filas.map((f) => [diaCorto(f.c.dia), horario(f.c), casa(f.c.casaId) ?? "", f.c.titulo, f.c.disertante.nombre, f.inscriptos, f.presentes]),
    ]);

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Tablero de inscripciones</h1>
          <p className="mt-1 text-sm text-gris">Se actualiza solo a medida que la gente se inscribe.</p>
        </div>
        <Boton v="secundario" onClick={exportarResumen}>
          <Download size={16} /> Exportar resumen
        </Boton>
      </div>

      <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-linea bg-papel xl:grid-cols-4 [&>*]:border-linea max-xl:[&>*:nth-child(n+3)]:border-t [&>*:nth-child(even)]:border-l xl:[&>*+*]:border-l">
        <Kpi titulo="Personas inscriptas" valor={datos.personas} />
        <Kpi titulo="Inscripciones a charlas" valor={datos.activas} nota={`${(datos.activas / Math.max(1, datos.personas)).toFixed(1)} charlas por persona`} />
        <Kpi titulo="Promedio por charla" valor={Math.round(datos.activas / Math.max(1, s.charlas.length))} nota={`${s.charlas.length} charlas`} />
        <Kpi titulo="Charlas a reforzar" valor={aReforzar} nota={`menos de ${UMBRAL_REFORZAR} inscriptos`} tono="aviso" />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_320px]">
        <Tarjeta className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Inscriptos por charla</h2>
            <div className="flex flex-wrap gap-2 text-sm">
              <select value={dia} onChange={(e) => setDia(e.target.value as Dia | "todos")} className="rounded-full border border-borde bg-white px-3 py-1.5">
                <option value="todos">Ambos días</option>
                {DIAS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.largo}
                  </option>
                ))}
              </select>
              <select value={orden} onChange={(e) => setOrden(e.target.value as "inscriptos" | "horario")} className="rounded-full border border-borde bg-white px-3 py-1.5">
                <option value="inscriptos">Más inscriptos primero</option>
                <option value="horario">Por horario</option>
              </select>
            </div>
          </div>
          <div className="mt-4 divide-y divide-linea">
            {filas.map(({ c, inscriptos, presentes }) => (
              <button key={c.id} onClick={() => router.push(`/admin/charlas/detalle/?id=${c.id}`)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-3 text-left hover:bg-crema/60 sm:grid-cols-[minmax(0,1fr)_180px_70px]">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{c.titulo}</span>
                  <span className="block text-xs text-gris">
                    {diaCorto(c.dia)} · {c.inicio} · {casa(c.casaId)}
                    {inscriptos < UMBRAL_REFORZAR && (
                      <Etiqueta tono="aviso" className="ml-2 !py-0">
                        <TrendingDown size={11} /> a reforzar
                      </Etiqueta>
                    )}
                  </span>
                </span>
                <span className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                  <Barra valor={inscriptos} max={max} tono={inscriptos < UMBRAL_REFORZAR ? "aviso" : "yerba"} />
                </span>
                <span className="col-start-2 row-start-1 text-right sm:col-start-auto sm:row-start-auto">
                  <span className="font-display text-lg font-semibold">{inscriptos}</span>
                  {presentes > 0 && <span className="block text-[11px] text-yerba">{presentes} presentes</span>}
                </span>
              </button>
            ))}
          </div>
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <h2 className="font-display text-lg font-semibold">Inscripciones por día</h2>
            <p className="text-xs text-gris">Desde la apertura (10 de marzo)</p>
            <div className="mt-4 flex h-32 items-end gap-1">
              {datos.fechas.map(([f, n]) => (
                <div key={f} className="group relative flex-1">
                  <div className="rounded-t bg-expo transition group-hover:bg-yerba" style={{ height: `${(n / maxFecha) * 120}px` }} />
                  <span className="pointer-events-none absolute -top-6 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-tinta px-1.5 py-0.5 text-[10px] text-white group-hover:block">
                    {fechaCorta(f + "T12:00:00")}: {n}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-gris">
              <span>{datos.fechas[0] && fechaCorta(datos.fechas[0][0] + "T12:00:00")}</span>
              <span>{datos.fechas.at(-1) && fechaCorta(datos.fechas.at(-1)![0] + "T12:00:00")}</span>
            </div>
          </Tarjeta>
          <Desglose titulo="Perfil de los inscriptos" filas={datos.perfiles} total={datos.personas} />
          <Desglose titulo="De dónde vienen" filas={datos.localidades} total={datos.personas} />
        </div>
      </div>
    </main>
  );
}

function Kpi({ titulo, valor, nota, tono }: { titulo: string; valor: number; nota?: string; tono?: "aviso" }) {
  return (
    <div className="p-5">
      <p className="text-sm text-gris">{titulo}</p>
      <p className={`num mt-1 text-[32px] font-semibold leading-none tracking-tight ${tono === "aviso" ? "text-aviso" : ""}`}>{valor}</p>
      {nota && <p className="mt-2 text-xs text-gris">{nota}</p>}
    </div>
  );
}

function Desglose({ titulo, filas, total }: { titulo: string; filas: [string, number][]; total: number }) {
  return (
    <Tarjeta className="p-5">
      <h2 className="font-display text-base font-semibold">{titulo}</h2>
      <div className="mt-3 space-y-2.5">
        {filas.map(([k, n]) => (
          <div key={k}>
            <div className="flex justify-between text-xs">
              <span>{k}</span>
              <span className="text-gris">{Math.round((n / Math.max(1, total)) * 100)}%</span>
            </div>
            <Barra valor={n} max={total} tono="sol" />
          </div>
        ))}
      </div>
    </Tarjeta>
  );
}
