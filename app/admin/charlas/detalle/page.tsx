"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Copy, FileSpreadsheet, Pencil, Printer, Search } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, diaLargo, horaCorta, horario, slug } from "@/lib/format";
import { Boton, BotonLink, Etiqueta, Tarjeta, inputCls, useAviso } from "@/components/ui";
import { ruta } from "@/lib/ruta";

function Detalle() {
  const id = useSearchParams().get("id");
  const { s, activasPorCharla, personaPorId } = useDemo();
  const [q, setQ] = useState("");
  const [aviso, avisar] = useAviso();
  const c = s.charlas.find((x) => x.id === id);
  if (!c) return <p className="p-10 text-center text-gris">No encontramos esa charla.</p>;

  const casa = s.casas.find((x) => x.id === c.casaId);
  const filas = (activasPorCharla.get(c.id) ?? [])
    .map((i) => ({ i, p: personaPorId.get(i.personaId)! }))
    .filter((x) => x.p)
    .sort((a, b) => a.p.apellido.localeCompare(b.p.apellido, "es") || a.p.nombre.localeCompare(b.p.nombre, "es"));
  const visibles = filas.filter(({ p }) => !q || `${p.nombre} ${p.apellido} ${p.email} ${p.localidad}`.toLowerCase().includes(q.toLowerCase()));
  const presentes = filas.filter((f) => f.i.presenteEn).length;

  const exportar = () => {
    descargarCSV(`inscriptos-${slug(c.titulo)}.csv`, [
      [c.titulo],
      [`${diaLargo(c.dia)} · ${horario(c)} · ${casa?.nombre}`],
      [],
      ["#", "Apellido", "Nombre", "Email", "Teléfono", "Localidad", "País", "Institución", "Perfil", "Origen", "Presente"],
      ...filas.map(({ i, p }, n) => [n + 1, p.apellido, p.nombre, p.email, p.telefono, p.localidad, p.pais, p.institucion, p.perfil, i.origen === "sala" ? "Alta en sala" : "Web", i.presenteEn ? "Sí" : ""]),
    ]);
    avisar("Se descargó la lista (se abre con Excel)");
  };

  const enlaceDisertante = typeof window !== "undefined" ? `${window.location.origin}${ruta(`/disertante/?t=${c.token}`)}` : "";

  return (
    <main>
      {aviso}
      <Link href="/admin/charlas/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
        <ArrowLeft size={15} /> Charlas
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <Etiqueta tono="yerba">{c.tematica}</Etiqueta>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight">{c.titulo}</h1>
          <p className="mt-2 text-sm text-gris">
            {diaLargo(c.dia)} · {horario(c)} · {casa?.nombre} (capacidad {casa?.capacidad})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Boton onClick={exportar}>
            <FileSpreadsheet size={16} /> Exportar a Excel
          </Boton>
          <BotonLink href={`/admin/charlas/imprimir/?id=${c.id}`} v="secundario">
            <Printer size={16} /> Imprimir lista
          </BotonLink>
          <BotonLink href={`/admin/charlas/editar/?id=${c.id}`} v="fantasma">
            <Pencil size={16} /> Editar
          </BotonLink>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Tarjeta className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linea p-4">
            <p className="text-sm">
              <b className="font-display text-xl">{filas.length}</b> inscriptos
              {presentes > 0 && (
                <span className="ml-2 text-yerba">
                  · <b>{presentes}</b> presentes
                </span>
              )}
            </p>
            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gris" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en la lista" className={`${inputCls} !py-2 pl-9`} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs font-medium text-gris">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Apellido y nombre</th>
                  <th className="px-4 py-2.5 font-semibold">Email</th>
                  <th className="px-4 py-2.5 font-semibold">Localidad</th>
                  <th className="px-4 py-2.5 font-semibold">Perfil</th>
                  <th className="px-4 py-2.5 font-semibold">Asistencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linea">
                {visibles.map(({ i, p }) => (
                  <tr key={i.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium">
                      {p.apellido}, {p.nombre}
                      {i.origen === "sala" && (
                        <Etiqueta tono="sol" className="ml-2">
                          alta en sala
                        </Etiqueta>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-gris">{p.email}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gris">{p.localidad}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gris">{p.perfil}</td>
                    <td className="whitespace-nowrap px-4 py-2.5">{i.presenteEn ? <Etiqueta tono="yerba">Presente {horaCorta(i.presenteEn)}</Etiqueta> : <span className="text-gris">—</span>}</td>
                  </tr>
                ))}
                {visibles.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gris">
                      Sin resultados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <p className="text-sm font-medium text-gris">Disertante</p>
            <p className="mt-1 font-semibold">{c.disertante.nombre}</p>
            <p className="text-sm text-gris">{c.disertante.institucion}</p>
            <p className="text-sm text-gris">{c.disertante.email}</p>
            <div className="mt-4 rounded-xl bg-crema p-3 text-xs text-gris">
              Enlace privado para que vea sus inscriptos (solo lectura):
              <div className="mt-2 flex gap-2">
                <Boton
                  v="secundario"
                  className="!px-3 !py-1.5 text-xs"
                  onClick={() => {
                    navigator.clipboard?.writeText(enlaceDisertante);
                    avisar("Enlace copiado para enviarle al disertante");
                  }}
                >
                  <Copy size={13} /> Copiar enlace
                </Boton>
                <BotonLink href={`/disertante/?t=${c.token}`} v="fantasma" className="!px-3 !py-1.5 text-xs">
                  Ver como disertante
                </BotonLink>
              </div>
            </div>
          </Tarjeta>
          <Tarjeta className="p-5 text-sm text-gris">
            <p className="font-semibold text-tinta">Ocupación de la casa</p>
            <p className="mt-1">
              {filas.length} de {casa?.capacidad} lugares ({Math.round((filas.length / (casa?.capacidad ?? 1)) * 100)}%). No se cierran inscripciones: el sistema avisa si una charla se acerca a la capacidad.
            </p>
          </Tarjeta>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Detalle />
    </Suspense>
  );
}
