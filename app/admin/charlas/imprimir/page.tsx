"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, horario } from "@/lib/format";
import { Boton } from "@/components/ui";

function Imprimir() {
  const id = useSearchParams().get("id");
  const { s, activasPorCharla, personaPorId } = useDemo();
  const c = s.charlas.find((x) => x.id === id);
  if (!c) return <p className="p-10 text-center text-gris">No encontramos esa charla.</p>;
  const casa = s.casas.find((x) => x.id === c.casaId);
  const filas = (activasPorCharla.get(c.id) ?? [])
    .map((i) => personaPorId.get(i.personaId)!)
    .filter(Boolean)
    .sort((a, b) => a.apellido.localeCompare(b.apellido, "es"));
  const BLANCOS = 10;

  return (
    <main className="mx-auto max-w-4xl bg-white px-8 py-8 print:p-0">
      <div className="no-print mb-6 flex items-center justify-between rounded-xl bg-crema p-3">
        <Link href={`/admin/charlas/detalle/?id=${c.id}`} className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
          <ArrowLeft size={15} /> Volver
        </Link>
        <Boton onClick={() => window.print()}>
          <Printer size={16} /> Imprimir o guardar PDF
        </Boton>
      </div>
      <header className="border-b-2 border-tinta pb-3">
        <p className="text-sm text-gris">Expo Agroindustrial Oberá 2027 · Lista de asistencia</p>
        <h1 className="mt-1 font-display text-2xl font-semibold">{c.titulo}</h1>
        <p className="mt-1 text-sm">
          {diaLargo(c.dia)} · {horario(c)} · {casa?.nombre} · Disertante: {c.disertante.nombre}
        </p>
      </header>
      <table className="mt-4 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-tinta text-left text-xs">
            <th className="w-10 py-2">#</th>
            <th className="py-2">Apellido y nombre</th>
            <th className="py-2">Localidad</th>
            <th className="w-48 py-2">Firma</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((p, n) => (
            <tr key={p.id} className="border-b border-linea">
              <td className="py-2.5 text-gris">{n + 1}</td>
              <td className="py-2.5">
                {p.apellido}, {p.nombre}
              </td>
              <td className="py-2.5 text-gris">{p.localidad}</td>
              <td />
            </tr>
          ))}
          {Array.from({ length: BLANCOS }).map((_, n) => (
            <tr key={`b${n}`} className="border-b border-linea">
              <td className="py-3 text-gris">{filas.length + n + 1}</td>
              <td colSpan={3} className="py-3 text-xs text-gris/60">
                Sin inscripción previa: nombre, apellido y email
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-gris">
        {filas.length} inscriptos · generado por el sistema de inscripción (demo)
      </p>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Imprimir />
    </Suspense>
  );
}
