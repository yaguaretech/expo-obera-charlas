"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { useDemo } from "@/lib/store";
import { DIAS, normalizarNombre } from "@/lib/format";
import type { Charla, Dia } from "@/lib/types";
import { Boton, Campo, Tarjeta, inputCls } from "@/components/ui";

const HORAS = ["10:00", "10:30", "11:00", "11:30", "12:00", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"];

function Editar() {
  const id = useSearchParams().get("id");
  const { s, a } = useDemo();
  const router = useRouter();
  const existente = s.charlas.find((c) => c.id === id);
  const [c, setC] = useState<Charla>(
    existente ?? {
      id: `c${Date.now().toString(36)}`,
      titulo: "",
      descripcion: "",
      tematica: "",
      dia: "2027-04-10",
      inicio: "10:00",
      fin: "11:00",
      casaId: s.casas[0].id,
      disertante: { nombre: "", institucion: "", email: "" },
      token: `d-${Date.now().toString(36)}`,
    },
  );
  const [error, setError] = useState("");
  const set = <K extends keyof Charla>(k: K, v: Charla[K]) => setC((p) => ({ ...p, [k]: v }));
  const setD = (k: keyof Charla["disertante"], v: string) => setC((p) => ({ ...p, disertante: { ...p.disertante, [k]: v } }));

  const choque = s.charlas.find((o) => o.id !== c.id && o.casaId === c.casaId && o.dia === c.dia && o.inicio < c.fin && c.inicio < o.fin);
  const tematicas = [...new Set(s.charlas.map((x) => x.tematica))].sort();

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!c.titulo.trim() || !c.disertante.nombre.trim()) return setError("Completá al menos el título y el disertante.");
    if (c.fin <= c.inicio) return setError("La hora de fin tiene que ser posterior al inicio.");
    a.guardarCharla({ ...c, titulo: c.titulo.trim(), disertante: { ...c.disertante, nombre: normalizarNombre(c.disertante.nombre) } });
    router.push(`/admin/charlas/detalle/?id=${c.id}`);
  };

  return (
    <main className="max-w-3xl">
      <Link href="/admin/charlas/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
        <ArrowLeft size={15} /> Charlas
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold">{existente ? "Editar charla" : "Nueva charla"}</h1>
      <form onSubmit={guardar}>
        <Tarjeta className="mt-6 grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Campo label="Título">
              <input className={inputCls} value={c.titulo} onChange={(e) => set("titulo", e.target.value)} />
            </Campo>
          </div>
          <div className="sm:col-span-2">
            <Campo label="Descripción">
              <textarea className={inputCls} rows={3} value={c.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
            </Campo>
          </div>
          <Campo label="Temática">
            <input className={inputCls} list="tematicas" value={c.tematica} onChange={(e) => set("tematica", e.target.value)} />
            <datalist id="tematicas">
              {tematicas.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Campo>
          <Campo label="Casa">
            <select className={inputCls} value={c.casaId} onChange={(e) => set("casaId", e.target.value)}>
              {s.casas.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nombre} (hasta {x.capacidad})
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Día">
            <select className={inputCls} value={c.dia} onChange={(e) => set("dia", e.target.value as Dia)}>
              {DIAS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.largo}
                </option>
              ))}
            </select>
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Inicio">
              <select className={inputCls} value={c.inicio} onChange={(e) => set("inicio", e.target.value)}>
                {HORAS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </Campo>
            <Campo label="Fin">
              <select className={inputCls} value={c.fin} onChange={(e) => set("fin", e.target.value)}>
                {HORAS.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </Campo>
          </div>
          {choque && (
            <p className="flex items-start gap-2 rounded-lg bg-aviso-claro px-3 py-2 text-sm text-aviso sm:col-span-2">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" /> En ese horario la casa ya tiene «{choque.titulo}». Podés guardar igual, pero revisalo.
            </p>
          )}
          <p className="pt-2 text-sm font-medium text-gris sm:col-span-2">Disertante</p>
          <Campo label="Nombre">
            <input className={inputCls} value={c.disertante.nombre} onChange={(e) => setD("nombre", e.target.value)} />
          </Campo>
          <Campo label="Institución">
            <input className={inputCls} value={c.disertante.institucion} onChange={(e) => setD("institucion", e.target.value)} />
          </Campo>
          <Campo label="Email" ayuda="A este email le mandamos su enlace privado.">
            <input className={inputCls} type="email" value={c.disertante.email} onChange={(e) => setD("email", e.target.value)} />
          </Campo>
        </Tarjeta>
        {error && <p className="mt-3 text-sm font-medium text-aviso">{error}</p>}
        <div className="mt-6 flex gap-2">
          <Boton type="submit">Guardar charla</Boton>
          <Boton type="button" v="fantasma" onClick={() => router.back()}>
            Cancelar
          </Boton>
        </div>
      </form>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Editar />
    </Suspense>
  );
}
