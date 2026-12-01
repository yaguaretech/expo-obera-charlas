"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Clock, Download, FileUp, Link2, PencilLine, Send } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, fechaCorta } from "@/lib/format";
import { ruta } from "@/lib/ruta";
import type { Expositor } from "@/lib/types";
import { BotonLink, Boton, Etiqueta, Tarjeta, useAviso } from "@/components/ui";

type Filtro = "todas" | "faltan" | "descargaron";

const estado = (e: Expositor) => (e.descargadoEn ? "descargo" : e.revisadoEn ? "reviso" : "pendiente");

export default function Expositores() {
  const { s } = useDemo();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [recordadas, setRecordadas] = useState<Set<string>>(new Set());
  const [aviso, avisar] = useAviso();

  const lista = [...s.expositores].sort((a, b) => a.stand.localeCompare(b.stand, "es", { numeric: true }));
  const descargaron = lista.filter((e) => e.descargadoEn);
  const faltan = lista.filter((e) => !e.descargadoEn);
  const corrigieron = lista.filter((e) => e.corregido).length;
  const visibles = filtro === "faltan" ? faltan : filtro === "descargaron" ? descargaron : lista;

  const copiarEnlace = (e: Expositor) => {
    const url = `${window.location.origin}${ruta(`/expositor/?t=${e.token}`)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    avisar(`Enlace de ${e.razonSocial} copiado`);
  };

  return (
    <main>
      {aviso}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold">Certificados de expositores</h1>
        <Etiqueta tono="sol">Bonus · después de la Expo</Etiqueta>
      </div>
      <p className="mt-1 max-w-3xl text-sm text-gris">
        Cada empresa con stand entra con su enlace, corrige sus datos y descarga su certificado. Ustedes solo miran quién falta. No se mandan certificados uno por uno ni se corrigen nombres a mano.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Ya descargaron</p>
          <p className="mt-1 font-display text-4xl font-semibold text-yerba">
            {descargaron.length}
            <span className="text-xl text-gris"> / {lista.length}</span>
          </p>
          <p className="text-xs text-gris">empresas con su certificado</p>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Corrigieron sus datos</p>
          <p className="mt-1 font-display text-4xl font-semibold">{corrigieron}</p>
          <p className="text-xs text-gris">razón social o responsable, desde su enlace</p>
        </Tarjeta>
        <Tarjeta className="flex flex-col justify-between p-5">
          <p className="text-sm text-gris">Faltan {faltan.length}</p>
          <Boton
            className="mt-3"
            disabled={faltan.length === 0}
            onClick={() => {
              setRecordadas(new Set(faltan.map((e) => e.id)));
              avisar(`Se enviaría un recordatorio a ${faltan.length} empresas (simulado)`);
            }}
          >
            <Send size={16} /> Recordar a las que faltan
          </Boton>
        </Tarjeta>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filtrar empresas" className="inline-flex rounded-xl border border-borde bg-white p-1 text-sm">
          {(
            [
              ["todas", `Todas (${lista.length})`],
              ["faltan", `Faltan (${faltan.length})`],
              ["descargaron", `Descargaron (${descargaron.length})`],
            ] as const
          ).map(([id, txt]) => (
            <button
              key={id}
              role="tab"
              aria-selected={filtro === id}
              onClick={() => setFiltro(id)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${filtro === id ? "bg-yerba text-white" : "text-gris hover:text-tinta"}`}
            >
              {txt}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Boton
            v="secundario"
            onClick={() =>
              descargarCSV("expositores-certificados.csv", [
                ["Stand", "Empresa", "Responsable", "Email", "Rubro", "Estado", "Corrigió datos"],
                ...lista.map((e) => [
                  e.stand,
                  e.razonSocial,
                  e.responsable,
                  e.email,
                  e.rubro,
                  { descargo: "Descargó", reviso: "Revisó, sin descargar", pendiente: "No entró" }[estado(e)],
                  e.corregido ? "Sí" : "No",
                ]),
              ])
            }
          >
            <Download size={16} /> Excel
          </Boton>
          <BotonLink v="secundario" href="/admin/expositores/importar/">
            <FileUp size={16} /> Importar lista
          </BotonLink>
        </div>
      </div>

      <Tarjeta className="mt-3 divide-y divide-linea">
        {visibles.length === 0 && <p className="p-6 text-center text-sm text-gris">No hay empresas en este filtro.</p>}
        {visibles.map((e) => {
          const st = estado(e);
          return (
            <div key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm">
              <span className="w-10 shrink-0 font-display text-base font-semibold text-gris">{e.stand}</span>
              <span className="min-w-0 basis-[calc(100%-3.5rem)] sm:basis-0 sm:flex-1">
                <span className="block font-semibold">{e.razonSocial}</span>
                <span className="block text-xs text-gris">
                  {e.responsable} · {e.rubro}
                </span>
              </span>
              <span className="flex flex-1 flex-wrap items-center gap-1.5 pl-14 sm:flex-none sm:pl-0">
                {e.corregido && (
                  <Etiqueta>
                    <PencilLine size={11} /> corrigió datos
                  </Etiqueta>
                )}
                {st === "descargo" ? (
                  <Etiqueta tono="yerba">
                    <CircleCheck size={11} /> Descargó el {fechaCorta(e.descargadoEn!)}
                  </Etiqueta>
                ) : st === "reviso" ? (
                  <Etiqueta tono="sol">
                    <Clock size={11} /> Revisó, sin descargar
                  </Etiqueta>
                ) : (
                  <Etiqueta tono="aviso">
                    <Clock size={11} /> No entró
                  </Etiqueta>
                )}
                {recordadas.has(e.id) && (
                  <Etiqueta>
                    <Send size={11} /> recordatorio
                  </Etiqueta>
                )}
              </span>
              <span className="flex gap-1">
                <button onClick={() => copiarEnlace(e)} className="rounded-lg p-2 text-gris hover:bg-black/5 hover:text-tinta" aria-label={`Copiar enlace de ${e.razonSocial}`} title="Copiar enlace">
                  <Link2 size={16} />
                </button>
                <Link href={`/expositor/?t=${e.token}`} className="rounded-lg px-2.5 py-2 text-xs font-semibold text-yerba hover:bg-yerba-claro">
                  Ver su página
                </Link>
              </span>
            </div>
          );
        })}
      </Tarjeta>
    </main>
  );
}
