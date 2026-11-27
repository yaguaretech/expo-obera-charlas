"use client";

import { useState } from "react";
import Link from "next/link";
import { FileUp, Plus, Search } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaCorto, horario, ordenarCharlas } from "@/lib/format";
import { BotonLink, Tarjeta, inputCls } from "@/components/ui";

export default function ListaCharlas() {
  const { s, activasPorCharla } = useDemo();
  const [q, setQ] = useState("");
  const casa = (id: string) => s.casas.find((x) => x.id === id)?.nombre;
  const charlas = [...s.charlas]
    .sort(ordenarCharlas)
    .filter((c) => !q || `${c.titulo} ${c.disertante.nombre} ${c.tematica}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Charlas</h1>
          <p className="mt-1 text-sm text-gris">
            {s.charlas.length} charlas en {s.casas.length} casas
          </p>
        </div>
        <div className="flex gap-2">
          <BotonLink href="/admin/importar/" v="secundario">
            <FileUp size={16} /> Importar grilla
          </BotonLink>
          <BotonLink href="/admin/charlas/editar/">
            <Plus size={16} /> Nueva charla
          </BotonLink>
        </div>
      </div>
      <div className="relative mt-6 max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gris" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por título, disertante o temática" className={`${inputCls} pl-9`} />
      </div>
      <Tarjeta className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-linea text-left text-xs font-medium text-gris">
            <tr>
              <th className="px-4 py-3 font-semibold">Día y horario</th>
              <th className="px-4 py-3 font-semibold">Charla</th>
              <th className="px-4 py-3 font-semibold">Casa</th>
              <th className="px-4 py-3 text-right font-semibold">Inscriptos</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-linea">
            {charlas.map((c) => (
              <tr key={c.id} className="hover:bg-crema/50">
                <td className="whitespace-nowrap px-4 py-3 text-gris">
                  {diaCorto(c.dia)} · {horario(c)}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/charlas/detalle/?id=${c.id}`} className="font-semibold hover:text-yerba">
                    {c.titulo}
                  </Link>
                  <span className="block text-xs text-gris">{c.disertante.nombre}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">{casa(c.casaId)}</td>
                <td className="px-4 py-3 text-right font-display text-base font-semibold">{activasPorCharla.get(c.id)?.length ?? 0}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link href={`/admin/charlas/editar/?id=${c.id}`} className="text-xs font-semibold text-yerba hover:underline">
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Tarjeta>
    </main>
  );
}
