"use client";

import { useState } from "react";
import { Award, Printer, Send } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, ordenarCharlas } from "@/lib/format";
import { Boton, Etiqueta, Tarjeta, useAviso } from "@/components/ui";

export default function Certificados() {
  const { s, activasPorCharla, personaPorId } = useDemo();
  const conPresentes = [...s.charlas].sort(ordenarCharlas).filter((c) => activasPorCharla.get(c.id)?.some((i) => i.presenteEn));
  const [charlaId, setCharlaId] = useState(conPresentes[0]?.id ?? "");
  const [personaSel, setPersonaSel] = useState<string | null>(null);
  const [enviadas, setEnviadas] = useState<Set<string>>(new Set());
  const [aviso, avisar] = useAviso();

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
    <main>
      {aviso}
      <div className="no-print">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold">Certificados de asistencia</h1>
          <Etiqueta tono="sol">Visión · a confirmar para esta edición</Etiqueta>
        </div>
        <p className="mt-1 max-w-3xl text-sm text-gris">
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
              <div className="@container relative aspect-[1.414] w-full overflow-hidden rounded-sm border-[10px] border-expo bg-white p-[5%]">
                <div className="absolute inset-3 rounded border border-sol/70" />
                <div className="relative flex h-full flex-col items-center justify-between text-center">
                  <div>
                    <p className="text-[2.2cqw] font-semibold text-yerba">Expo Agroindustrial Oberá 2027</p>
                    <h2 className="mt-[3%] flex items-center justify-center gap-2 font-display text-[4.6cqw] font-semibold">
                      <Award className="h-[4cqw] w-[4cqw] text-sol" /> Certificado de asistencia
                    </h2>
                  </div>
                  <div className="max-w-[85%]">
                    <p className="text-[2.3cqw] text-gris">Se certifica que</p>
                    <p className="my-[2%] font-display text-[5.2cqw] font-semibold text-yerba-oscuro">
                      {elegido.p.nombre} {elegido.p.apellido}
                    </p>
                    <p className="text-[2.3cqw] leading-relaxed text-tinta">
                      asistió a la charla técnica <b>«{c.titulo}»</b>, a cargo de {c.disertante.nombre} ({c.disertante.institucion}), el {diaLargo(c.dia).toLowerCase()} de 2027 en {casa?.nombre}.
                    </p>
                  </div>
                  <div className="flex w-full items-end justify-between text-[1.7cqw] text-gris">
                    <span className="text-left">
                      Código de verificación
                      <br />
                      <b className="font-mono text-tinta">EXPO27-{elegido.i.id.slice(-6).toUpperCase()}</b>
                    </span>
                    <span className="border-t border-tinta/40 px-8 pt-1">Comisión organizadora</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
