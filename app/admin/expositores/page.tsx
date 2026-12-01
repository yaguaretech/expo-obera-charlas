"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CircleCheck, Clock, Download, FileUp, Link2, Mail, Map as MapaIcono, PencilLine, Printer, Send, Undo2 } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, fechaCorta } from "@/lib/format";
import { ruta } from "@/lib/ruta";
import type { Expositor } from "@/lib/types";
import { BotonLink, Boton, Etiqueta, Modal, Tarjeta, useAviso } from "@/components/ui";
import { EmailSimulado } from "@/components/EmailSimulado";

type Filtro = "todas" | "validar" | "validadas" | "sin-revisar";

/** En qué paso está el certificado de cada empresa. */
const estado = (e: Expositor) => (e.validadoEn ? "validado" : e.revisadoEn ? "validar" : "pendiente");

const MAIL_ORGANIZACION = "organizacion@expo-ejemplo.com.ar";

function Expositores() {
  const { s, a } = useDemo();
  const params = useSearchParams();
  const destacada = params.get("empresa");
  const [filtro, setFiltro] = useState<Filtro>((params.get("filtro") as Filtro | null) ?? "todas");
  const [recordadas, setRecordadas] = useState<Set<string>>(new Set());
  const [envio, setEnvio] = useState(false);
  const [aviso, avisar] = useAviso();

  const lista = [...s.expositores].sort((a, b) => a.stand.localeCompare(b.stand, "es", { numeric: true }));
  const paraValidar = lista.filter((e) => estado(e) === "validar");
  const validadas = lista.filter((e) => e.validadoEn);
  const sinRevisar = lista.filter((e) => !e.revisadoEn);
  const visibles = { todas: lista, validar: paraValidar, validadas, "sin-revisar": sinRevisar }[filtro];

  const copiarEnlace = (e: Expositor) => {
    const url = `${window.location.origin}${ruta(`/expositor/?t=${e.token}`)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    avisar(`Enlace de ${e.razonSocial} copiado`);
  };

  const excelValidados = () =>
    descargarCSV("certificados-validados.csv", [
      ["Stand", "Empresa (como sale en el certificado)", "Responsable", "Email", "Rubro", "Validado el"],
      ...validadas.map((e) => [e.stand, e.razonSocial, e.responsable, e.email, e.rubro, fechaCorta(e.validadoEn!)]),
    ]);

  return (
    <main>
      {aviso}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Certificados de expositores</h1>
          <p className="mt-1 max-w-3xl text-sm text-gris">
            Cada empresa revisa sus datos desde su enlace. Ustedes los validan, y recién ahí se emite el certificado: se imprime para entregarlo en la Expo y la empresa también lo puede descargar.
          </p>
        </div>
        <BotonLink v="secundario" href="/admin/stands/">
          <MapaIcono size={16} /> Mapa de stands
        </BotonLink>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Validados</p>
          <p className="num mt-1 font-display text-4xl font-semibold text-yerba">
            {validadas.length}
            <span className="text-xl text-gris"> / {lista.length}</span>
          </p>
          <p className="text-xs text-gris">listos para imprimir</p>
        </Tarjeta>
        <Tarjeta className="flex flex-col justify-between p-5">
          <div>
            <p className="text-sm text-gris">Para validar</p>
            <p className="num mt-1 font-display text-4xl font-semibold">{paraValidar.length}</p>
            <p className="text-xs text-gris">ya revisaron sus datos</p>
          </div>
          <Boton
            className="mt-3"
            disabled={paraValidar.length === 0}
            onClick={() => {
              a.validarExpositores(paraValidar.map((e) => e.id));
              avisar(`${paraValidar.length} certificados validados`);
            }}
          >
            <BadgeCheck size={16} /> Validar todos
          </Boton>
        </Tarjeta>
        <Tarjeta className="flex flex-col justify-between p-5">
          <div>
            <p className="text-sm text-gris">Todavía no revisaron</p>
            <p className="num mt-1 font-display text-4xl font-semibold">{sinRevisar.length}</p>
          </div>
          <Boton
            v="secundario"
            className="mt-3"
            disabled={sinRevisar.length === 0}
            onClick={() => {
              setRecordadas(new Set(sinRevisar.map((e) => e.id)));
              avisar(`Se enviaría un recordatorio a ${sinRevisar.length} empresas (simulado)`);
            }}
          >
            <Send size={16} /> Recordarles
          </Boton>
        </Tarjeta>
      </div>

      <Tarjeta className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-yerba-claro/60 p-4">
        <p className="text-sm">
          <b>Certificados para imprimir antes de la Expo:</b> {validadas.length} validados.
        </p>
        <div className="flex flex-wrap gap-2">
          <BotonLink href="/admin/expositores/imprimir/" className={validadas.length ? "" : "pointer-events-none opacity-40"}>
            <Printer size={16} /> Descargar para imprimir
          </BotonLink>
          <Boton v="secundario" disabled={!validadas.length} onClick={() => setEnvio(true)}>
            <Mail size={16} /> Enviar al mail de la organización
          </Boton>
        </div>
      </Tarjeta>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filtrar empresas" className="flex max-w-full overflow-x-auto rounded-xl border border-borde bg-white p-1 text-sm">
          {(
            [
              ["todas", `Todas (${lista.length})`],
              ["validar", `Para validar (${paraValidar.length})`],
              ["validadas", `Validadas (${validadas.length})`],
              ["sin-revisar", `Sin revisar (${sinRevisar.length})`],
            ] as const
          ).map(([id, txt]) => (
            <button
              key={id}
              role="tab"
              aria-selected={filtro === id}
              onClick={() => setFiltro(id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition ${filtro === id ? "bg-yerba text-white" : "text-gris hover:text-tinta"}`}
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
                ["Stand", "Empresa", "Responsable", "Email", "Rubro", "Estado", "Corrigió datos", "Descargó"],
                ...lista.map((e) => [
                  e.stand,
                  e.razonSocial,
                  e.responsable,
                  e.email,
                  e.rubro,
                  { validado: "Validado", validar: "Para validar", pendiente: "No revisó" }[estado(e)],
                  e.corregido ? "Sí" : "No",
                  e.descargadoEn ? "Sí" : "No",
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
            <div key={e.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm ${destacada === e.id ? "bg-sol-claro" : ""}`}>
              <Link href={`/admin/stands/?stand=${e.stand}`} className="w-10 shrink-0 font-display text-base font-semibold text-gris hover:text-yerba" title="Ver en el mapa">
                {e.stand}
              </Link>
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
                {st === "validado" ? (
                  <Etiqueta tono="yerba">
                    <CircleCheck size={11} /> Validado{e.descargadoEn ? " · descargó" : ""}
                  </Etiqueta>
                ) : st === "validar" ? (
                  <Etiqueta tono="sol">
                    <Clock size={11} /> Para validar
                  </Etiqueta>
                ) : (
                  <Etiqueta tono="aviso">
                    <Clock size={11} /> No revisó
                  </Etiqueta>
                )}
                {recordadas.has(e.id) && (
                  <Etiqueta>
                    <Send size={11} /> recordatorio
                  </Etiqueta>
                )}
              </span>
              <span className="flex items-center gap-1">
                {st === "validar" && (
                  <button
                    onClick={() => {
                      a.validarExpositores([e.id]);
                      avisar(`Certificado de ${e.razonSocial} validado`);
                    }}
                    className="flex items-center gap-1 rounded-full bg-yerba px-3 py-1.5 text-xs font-semibold text-white hover:bg-yerba-oscuro"
                  >
                    <BadgeCheck size={14} /> Validar
                  </button>
                )}
                {st === "validado" && (
                  <button onClick={() => a.quitarValidacion(e.id)} className="rounded-lg p-2 text-gris hover:bg-black/5 hover:text-tinta" aria-label={`Quitar validación de ${e.razonSocial}`} title="Quitar validación">
                    <Undo2 size={16} />
                  </button>
                )}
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

      <Modal abierto={envio} onCerrar={() => setEnvio(false)} titulo="Enviar la lista a la organización">
        <EmailSimulado para={MAIL_ORGANIZACION} asunto={`Certificados de expositores validados (${validadas.length})`}>
          <p>Hola, equipo:</p>
          <p className="mt-2">
            Adjuntamos los <b>{validadas.length} certificados de expositores validados</b>, uno por página, listos para imprimir, y la planilla con los datos de cada empresa.
          </p>
          <ul className="mt-3 space-y-1 text-xs">
            <li>📎 certificados-expositores.pdf</li>
            <li>📎 certificados-validados.xlsx</li>
          </ul>
        </EmailSimulado>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Boton v="fantasma" onClick={excelValidados}>
            <Download size={16} /> Bajar la planilla
          </Boton>
          <Boton
            onClick={() => {
              setEnvio(false);
              avisar(`Enviado a ${MAIL_ORGANIZACION} (simulado)`);
            }}
          >
            <Send size={16} /> Enviar
          </Boton>
        </div>
      </Modal>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Expositores />
    </Suspense>
  );
}
