"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { useDemo } from "@/lib/store";
import { DIAS, horario, ordenarCharlas } from "@/lib/format";
import type { Dia } from "@/lib/types";

export default function ElegirSala() {
  const { s, activasPorCharla } = useDemo();
  const [dia, setDia] = useState<Dia>("2027-04-10");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-3xl font-semibold">¿Qué charla estás recibiendo?</h1>
      <div className="mt-5 flex w-fit rounded-full border border-linea bg-papel p-1">
        {DIAS.map((d) => (
          <button key={d.id} onClick={() => setDia(d.id)} className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold ${dia === d.id ? "bg-yerba text-white" : "text-gris"}`}>
            {d.largo.replace(" de abril", "")}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {s.casas.map((casa) => (
          <section key={casa.id}>
            <h2 className="mb-3 flex items-center gap-1.5 font-display text-lg font-semibold">
              <MapPin size={16} className="text-yerba" /> {casa.nombre}
            </h2>
            <div className="space-y-2">
              {s.charlas
                .filter((c) => c.dia === dia && c.casaId === casa.id)
                .sort(ordenarCharlas)
                .map((c) => {
                  const l = activasPorCharla.get(c.id) ?? [];
                  const pres = l.filter((i) => i.presenteEn).length;
                  return (
                    <Link key={c.id} href={`/sala/charla/?id=${c.id}`} className="group flex items-center gap-3 rounded-xl border border-linea bg-papel p-3 transition hover:border-yerba">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gris">{horario(c)}</p>
                        <p className="truncate text-sm font-semibold">{c.titulo}</p>
                        <p className="text-xs text-gris">
                          {l.length} inscriptos{pres > 0 && <span className="text-yerba"> · {pres} presentes</span>}
                        </p>
                      </div>
                      <ChevronRight size={18} className="text-gris group-hover:text-yerba" />
                    </Link>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
