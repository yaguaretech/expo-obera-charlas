"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Check, Clock, MapPin, Plus } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, horario } from "@/lib/format";
import { Boton, Etiqueta, Tarjeta } from "@/components/ui";

function Detalle() {
  const id = useSearchParams().get("id");
  const { s, a } = useDemo();
  const c = s.charlas.find((x) => x.id === id);
  if (!c) return <p className="p-10 text-center text-gris">No encontramos esa charla.</p>;
  const casa = s.casas.find((x) => x.id === c.casaId);
  const elegida = s.seleccion.includes(c.id);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/charlas/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
        <ArrowLeft size={15} /> Volver a la grilla
      </Link>
      <Tarjeta className="mt-4 p-6 sm:p-8">
        <Etiqueta tono="yerba">{c.tematica}</Etiqueta>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight">{c.titulo}</h1>
        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="text-yerba" /> {diaLargo(c.dia)}
          </span>
          <span className="flex items-center gap-2">
            <Clock size={16} className="text-yerba" /> {horario(c)}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={16} className="text-yerba" /> {casa?.nombre}
          </span>
        </div>
        <p className="mt-6 leading-relaxed text-gris">{c.descripcion}</p>
        <div className="mt-6 rounded-xl bg-crema p-4">
          <p className="text-sm font-medium text-gris">Disertante</p>
          <p className="mt-1 font-semibold">{c.disertante.nombre}</p>
          <p className="text-sm text-gris">{c.disertante.institucion}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Boton v={elegida ? "secundario" : "primario"} onClick={() => a.toggleSeleccion(c.id)}>
            {elegida ? (
              <>
                <Check size={16} /> Agregada — quitar
              </>
            ) : (
              <>
                <Plus size={16} /> Agregar a mis charlas
              </>
            )}
          </Boton>
        </div>
      </Tarjeta>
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
