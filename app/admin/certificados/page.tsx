"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Printer, Send } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, ordenarCharlas } from "@/lib/format";
import { Boton, Etiqueta, Tarjeta, useAviso } from "@/components/ui";
import { Certificado, codigoCertificado, codigoDisertante, TextoDisertante } from "@/components/Certificado";

type Tipo = "asistentes" | "disertantes";

function Certificados() {
  const tipo: Tipo = useSearchParams().get("tipo") === "disertantes" ? "disertantes" : "asistentes";
  const router = useRouter();
  const path = usePathname();
  const [aviso, avisar] = useAviso();

  return (
    <main>
      {aviso}
      <div className="no-print">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold">Certificados</h1>
          <Etiqueta tono="sol">Visión · a confirmar para esta edición</Etiqueta>
        </div>
        <div role="tablist" aria-label="Tipo de certificado" className="mt-4 inline-flex rounded-xl border border-borde bg-white p-1 text-sm">
          {(
            [
              ["asistentes", "Asistentes"],
              ["disertantes", "Disertantes"],
            ] as const
          ).map(([id, txt]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tipo === id}
              onClick={() => router.replace(id === "asistentes" ? `${path}` : `${path}?tipo=disertantes`, { scroll: false })}
              className={`rounded-lg px-4 py-1.5 font-medium transition ${tipo === id ? "bg-yerba text-white" : "text-gris hover:text-tinta"}`}
            >
              {txt}
            </button>
          ))}
        </div>
      </div>
      {tipo === "asistentes" ? <Asistentes avisar={avisar} /> : <Disertantes avisar={avisar} />}
    </main>
  );
}

function Asistentes({ avisar }: { avisar: (t: string) => void }) {
  const { s, activasPorCharla, personaPorId } = useDemo();
  const conPresentes = [...s.charlas].sort(ordenarCharlas).filter((c) => activasPorCharla.get(c.id)?.some((i) => i.presenteEn));
  const [charlaId, setCharlaId] = useState(conPresentes[0]?.id ?? "");
  const [personaSel, setPersonaSel] = useState<string | null>(null);
  const [enviadas, setEnviadas] = useState<Set<string>>(new Set());

  const totalPresentes = s.inscripciones.filter((i) => i.estado === "confirmada" && i.presenteEn).length;
  const totalInscriptos = s.inscripciones.filter((i) => i.estado === "confirmada" && activasPorCharla.get(i.charlaId)?.some((x) => x.presenteEn)).length;

  const c = s.charlas.find((x) => x.id === charlaId);
  const lista = c ? (activasPorCharla.get(c.id) ?? []) : [];
  const presentes = lista
    .filter((i) => i.presenteEn)
    .map((i) => ({ i, p: personaPorId.get(i.personaId)! }))
    .sort((a, b) => a.p.apellido.localeCompare(b.p.apellido, "es"));
  const ausentes = lista.length - presentes.length;
  const elegido = presentes.find((x) => x.p.id === personaSel) ?? presentes[0];
  const casa = c && s.casas.find((x) => x.id === c.casaId);

  return (
    <>
      <div className="no-print">
        <p className="mt-4 max-w-3xl text-sm text-gris">
          Después de la Expo, el certificado digital se envía por email <b className="text-tinta">solo a quienes se marcaron presentes</b> en la sala. Quien se inscribió y no fue, no lo recibe.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Tarjeta className="p-5">
            <p className="text-sm text-gris">Presentes validados</p>
            <p className="mt-1 font-display text-4xl font-semibold text-yerba">{totalPresentes}</p>
            <p className="text-xs text-gris">en {conPresentes.length} charlas con asistencia tomada</p>
          </Tarjeta>
          <Tarjeta className="p-5">
            <p className="text-sm text-gris">Asistencia real</p>
            <p className="mt-1 font-display text-4xl font-semibold">{totalInscriptos ? Math.round((totalPresentes / totalInscriptos) * 100) : 0}%</p>
            <p className="text-xs text-gris">de los inscriptos de esas charlas. Hoy este dato no existe.</p>
          </Tarjeta>
          <Tarjeta className="flex flex-col justify-between p-5">
            <p className="text-sm text-gris">Envío en lote</p>
            <Boton
              className="mt-3"
              disabled={totalPresentes === 0}
              onClick={() => {
                setEnviadas(new Set(s.inscripciones.filter((i) => i.presenteEn && i.estado === "confirmada").map((i) => i.id)));
                avisar(`Se enviarían ${totalPresentes} certificados por email (simulado)`);
              }}
            >
              <Send size={16} /> Enviar a todos los presentes
            </Boton>
          </Tarjeta>
        </div>
      </div>

      {conPresentes.length === 0 ? (
        <Tarjeta className="mt-6 p-8 text-center text-gris">Todavía no hay presentes marcados. Probá el recorrido «Recepción de sala».</Tarjeta>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <Tarjeta className="no-print h-fit p-4">
            <select
              value={charlaId}
              onChange={(e) => {
                setCharlaId(e.target.value);
                setPersonaSel(null);
              }}
              className="w-full rounded-xl border border-borde bg-white px-3 py-2 text-sm"
            >
              {conPresentes.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.titulo}
                </option>
              ))}
            </select>
            <p className="mt-3 text-xs text-gris">
              {presentes.length} presentes · {ausentes} inscriptos no asistieron
            </p>
            <ul className="mt-2 max-h-[420px] space-y-0.5 overflow-y-auto">
              {presentes.map(({ i, p }) => (
                <li key={i.id}>
                  <button
                    onClick={() => setPersonaSel(p.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm ${elegido?.p.id === p.id ? "bg-yerba-claro font-semibold text-yerba-oscuro" : "hover:bg-black/5"}`}
                  >
                    {p.apellido}, {p.nombre}
                    {enviadas.has(i.id) && <Send size={12} className="text-yerba" />}
                  </button>
                </li>
              ))}
            </ul>
          </Tarjeta>

          {c && elegido && (
            <div>
              <div className="no-print mb-3 flex justify-end">
                <Boton v="secundario" onClick={() => window.print()}>
                  <Printer size={16} /> Descargar PDF
                </Boton>
              </div>
              <Certificado tipo="asistencia" nombre={`${elegido.p.nombre} ${elegido.p.apellido}`} codigo={codigoCertificado(elegido.i.id)}>
                asistió a la charla técnica <b>«{c.titulo}»</b>, a cargo de {c.disertante.nombre} ({c.disertante.institucion}), el {diaLargo(c.dia).toLowerCase()} de 2027 en {casa?.nombre}.
              </Certificado>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Disertantes({ avisar }: { avisar: (t: string) => void }) {
  const { s, activasPorCharla } = useDemo();
  const charlas = [...s.charlas].sort(ordenarCharlas);
  const [charlaId, setCharlaId] = useState(charlas[0]?.id ?? "");
  const [enviadas, setEnviadas] = useState<Set<string>>(new Set());

  const c = charlas.find((x) => x.id === charlaId) ?? charlas[0];
  const casa = c && s.casas.find((x) => x.id === c.casaId);
  const presentes = (id: string) => (activasPorCharla.get(id) ?? []).filter((i) => i.presenteEn).length;
  const conAsistencia = charlas.filter((x) => presentes(x.id) > 0).length;

  return (
    <>
      <div className="no-print">
        <p className="mt-4 max-w-3xl text-sm text-gris">
          Cada disertante recibe su certificado por haber dado la charla. Le llega por email y además lo puede descargar <b className="text-tinta">desde su enlace privado</b>, sin pedírselo a la
          organización. Si se tomó asistencia, el certificado dice cuántas personas estuvieron.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Tarjeta className="p-5">
            <p className="text-sm text-gris">Disertantes</p>
            <p className="mt-1 font-display text-4xl font-semibold text-yerba">{charlas.length}</p>
            <p className="text-xs text-gris">uno por charla de la grilla</p>
          </Tarjeta>
          <Tarjeta className="p-5">
            <p className="text-sm text-gris">Con asistencia tomada</p>
            <p className="mt-1 font-display text-4xl font-semibold">{conAsistencia}</p>
            <p className="text-xs text-gris">su certificado incluye la cantidad de presentes</p>
          </Tarjeta>
          <Tarjeta className="flex flex-col justify-between p-5">
            <p className="text-sm text-gris">Envío en lote</p>
            <Boton
              className="mt-3"
              onClick={() => {
                setEnviadas(new Set(charlas.map((x) => x.id)));
                avisar(`Se enviarían ${charlas.length} certificados a los disertantes (simulado)`);
              }}
            >
              <Send size={16} /> Enviar a todos los disertantes
            </Boton>
          </Tarjeta>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Tarjeta className="no-print h-fit p-2">
          <ul className="max-h-[480px] space-y-0.5 overflow-y-auto">
            {charlas.map((x) => (
              <li key={x.id}>
                <button
                  onClick={() => setCharlaId(x.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm ${c?.id === x.id ? "bg-yerba-claro text-yerba-oscuro" : "hover:bg-black/5"}`}
                >
                  <span>
                    <span className={`block ${c?.id === x.id ? "font-semibold" : ""}`}>{x.disertante.nombre}</span>
                    <span className="line-clamp-1 block text-xs text-gris">{x.titulo}</span>
                  </span>
                  {enviadas.has(x.id) && <Send size={12} className="mt-1 shrink-0 text-yerba" />}
                </button>
              </li>
            ))}
          </ul>
        </Tarjeta>

        {c && (
          <div>
            <div className="no-print mb-3 flex justify-end">
              <Boton v="secundario" onClick={() => window.print()}>
                <Printer size={16} /> Descargar PDF
              </Boton>
            </div>
            <Certificado tipo="disertante" nombre={c.disertante.nombre} codigo={codigoDisertante(c.token)}>
              <TextoDisertante charla={c} casa={casa?.nombre} presentes={presentes(c.id)} />
            </Certificado>
          </div>
        )}
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Certificados />
    </Suspense>
  );
}
