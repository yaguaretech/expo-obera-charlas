"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, Eye, Lock, MapPin, Printer } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, diaLargo, horario, ordenarCharlas, slug } from "@/lib/format";
import { Boton, Tarjeta } from "@/components/ui";
import { Certificado, codigoDisertante, TextoDisertante } from "@/components/Certificado";

function Disertante() {
  const t = useSearchParams().get("t");
  const { s, activasPorCharla, personaPorId } = useDemo();
  const c = s.charlas.find((x) => x.token === t);

  // Sin token: en la demo mostramos la lista de enlaces para elegir uno.
  if (!c) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mt-1 font-display text-3xl font-semibold">Elegí un disertante para ver su enlace</h1>
        <p className="mt-2 text-gris">En el sistema real, cada disertante recibe por email su enlace privado. Acá los listamos solo para la demo.</p>
        <Tarjeta className="mt-6 divide-y divide-linea">
          {[...s.charlas].sort(ordenarCharlas).map((x) => (
            <Link key={x.id} href={`/disertante/?t=${x.token}`} className="flex items-center justify-between gap-3 p-4 hover:bg-crema/60">
              <span>
                <span className="block font-semibold">{x.disertante.nombre}</span>
                <span className="block text-sm text-gris">{x.titulo}</span>
              </span>
              <span className="font-display text-lg font-semibold">{activasPorCharla.get(x.id)?.length ?? 0}</span>
            </Link>
          ))}
        </Tarjeta>
      </main>
    );
  }

  const casa = s.casas.find((x) => x.id === c.casaId);
  const personas = (activasPorCharla.get(c.id) ?? [])
    .map((i) => personaPorId.get(i.personaId)!)
    .filter(Boolean)
    .sort((a, b) => a.apellido.localeCompare(b.apellido, "es"));
  const presentes = (activasPorCharla.get(c.id) ?? []).filter((i) => i.presenteEn).length;
  const perfiles = new Map<string, number>();
  personas.forEach((p) => perfiles.set(p.perfil, (perfiles.get(p.perfil) ?? 0) + 1));

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="no-print">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-gris">
          <Lock size={13} /> Enlace privado · solo lectura
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Hola, {c.disertante.nombre}</h1>
        <p className="mt-1 text-gris">Gracias por sumarte a las charlas técnicas de la Expo Agroindustrial Oberá 2027.</p>

        <Tarjeta className="mt-6 overflow-hidden">
          <div className="bg-yerba-oscuro p-6 text-white">
            <p className="font-display text-xl font-semibold">{c.titulo}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
              <MapPin size={14} /> {casa?.nombre} · {diaLargo(c.dia)} · {horario(c)}
            </p>
            <p className="mt-5">
              <span className="font-display text-6xl font-semibold">{personas.length}</span>
              <span className="ml-2 text-white/75">personas inscriptas hasta ahora</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 p-4 text-xs">
            {[...perfiles.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([k, n]) => (
                <span key={k} className="rounded-full bg-crema px-3 py-1">
                  {k}: <b>{n}</b>
                </span>
              ))}
          </div>
        </Tarjeta>
      </div>

      <section className="mt-8" aria-labelledby="tu-certificado">
        <div className="no-print flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="tu-certificado" className="font-display text-lg font-semibold">
              Tu certificado de disertante
            </h2>
            <p className="mt-0.5 text-sm text-gris">Queda disponible acá después de la charla. También te llega por email.</p>
          </div>
          <Boton v="secundario" onClick={() => window.print()}>
            <Printer size={16} /> Descargar PDF
          </Boton>
        </div>
        <div className="mt-3">
          <Certificado tipo="disertante" nombre={c.disertante.nombre} codigo={codigoDisertante(c.token)}>
            <TextoDisertante charla={c} casa={casa?.nombre} presentes={presentes} />
          </Certificado>
        </div>
      </section>

      <div className="no-print">
        <div className="mt-6 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Lista de inscriptos</h2>
          <Boton
            v="secundario"
            onClick={() =>
              descargarCSV(`inscriptos-${slug(c.titulo)}.csv`, [
                ["Apellido", "Nombre", "Localidad", "Institución", "Perfil"],
                ...personas.map((p) => [p.apellido, p.nombre, p.localidad, p.institucion, p.perfil]),
              ])
            }
          >
            <Download size={16} /> Descargar
          </Boton>
        </div>
        <Tarjeta className="mt-3 divide-y divide-linea">
          {personas.map((p, n) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span>
                <span className="mr-3 text-gris">{n + 1}</span>
                <b>
                  {p.apellido}, {p.nombre}
                </b>
              </span>
              <span className="text-gris">
                {p.localidad} · {p.perfil}
              </span>
            </div>
          ))}
        </Tarjeta>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-gris">
          <Eye size={13} /> Por privacidad, el disertante no ve emails ni teléfonos.
        </p>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Disertante />
    </Suspense>
  );
}
