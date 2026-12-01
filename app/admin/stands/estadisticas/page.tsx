"use client";

import Link from "next/link";
import { ArrowRight, Download, Map as MapaIcono } from "lucide-react";
import { precioDe, useDemo } from "@/lib/store";
import { descargarCSV, pesos } from "@/lib/format";
import { ZONAS } from "@/lib/plano";
import type { Categoria, Stand } from "@/lib/types";
import { Boton, BotonLink, Tarjeta } from "@/components/ui";
import { ESTADOS } from "@/components/MapaStands";

const ORDEN: Stand["estado"][] = ["ocupado", "reservado", "libre"];
const CATEGORIAS: Categoria[] = ["A", "B", "C", "D", "E", "F", "G"];

export default function Estadisticas() {
  const { s } = useDemo();
  const total = s.stands.length;
  const de = (e: Stand["estado"], lista = s.stands) => lista.filter((x) => x.estado === e);
  const suma = (lista: Stand[]) => lista.reduce((t, x) => t + precioDe(x, s.precios), 0);
  const ocupados = de("ocupado");
  const reservados = de("reservado");
  const libres = de("libre");

  const exps = s.expositores;
  const revisaron = exps.filter((e) => e.revisadoEn).length;
  const validados = exps.filter((e) => e.validadoEn).length;
  const descargaron = exps.filter((e) => e.descargadoEn).length;

  const rubros = [...exps.reduce((m, e) => m.set(e.rubro || "Sin rubro", (m.get(e.rubro || "Sin rubro") ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const maxRubro = rubros[0]?.[1] ?? 1;

  const exportar = () =>
    descargarCSV("stands.csv", [
      ["Stand", "Zona", "Categoría", "Estado", "Precio", "Empresa", "Responsable", "Email"],
      ...s.stands.map((st) => {
        const e = s.expositores.find((x) => x.id === st.expositorId);
        return [
          st.id,
          ZONAS.find((z) => z.id === st.zona)!.nombre,
          st.categoria,
          ESTADOS[st.estado].nombre,
          precioDe(st, s.precios),
          e?.razonSocial ?? st.reserva?.empresa ?? "",
          e?.responsable ?? st.reserva?.responsable ?? "",
          e?.email ?? st.reserva?.email ?? "",
        ];
      }),
    ]);

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Estadísticas de stands y expositores</h1>
          <p className="mt-1 text-sm text-gris">Cómo va la venta de espacios y los certificados, al día.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Boton v="secundario" onClick={exportar}>
            <Download size={16} /> Excel de stands
          </Boton>
          <BotonLink v="secundario" href="/admin/stands/">
            <MapaIcono size={16} /> Ver el mapa
          </BotonLink>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Stands ocupados</p>
          <p className="num mt-1 font-display text-4xl font-semibold text-yerba">
            {Math.round((ocupados.length / total) * 100)}%
          </p>
          <p className="text-xs text-gris">
            {ocupados.length} de {total} stands del plano
          </p>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Stands libres</p>
          <p className="num mt-1 font-display text-4xl font-semibold">{libres.length}</p>
          <p className="text-xs text-gris">más {reservados.length} reservados sin pagar</p>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Ocupados, a precio de lista</p>
          <p className="num mt-1 font-display text-3xl font-semibold">{pesos(suma(ocupados))}</p>
          <p className="text-xs text-gris">reservados: {pesos(suma(reservados))}</p>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm text-gris">Falta vender</p>
          <p className="num mt-1 font-display text-3xl font-semibold">{pesos(suma(libres))}</p>
          <p className="text-xs text-gris">si se ocupan todos los libres</p>
        </Tarjeta>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Tarjeta className="p-5">
          <h2 className="font-display text-lg font-semibold">Ocupación por zona</h2>
          <div className="mt-2 flex gap-4 text-xs text-gris">
            {ORDEN.map((e) => (
              <span key={e} className="flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-[2px] ${ESTADOS[e].punto}`} /> {ESTADOS[e].nombre}
              </span>
            ))}
          </div>
          <div className="mt-4 space-y-4">
            {ZONAS.map((z) => {
              const lista = s.stands.filter((x) => x.zona === z.id);
              return (
                <Link key={z.id} href={`/admin/stands/?zona=${z.id}`} className="group block">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium group-hover:text-yerba">{z.nombre}</span>
                    <span className="num text-gris">
                      <b className="text-tinta">{de("libre", lista).length}</b> libres de {lista.length}
                    </span>
                  </div>
                  <div className="mt-1.5 flex h-3 gap-0.5 overflow-hidden rounded-full">
                    {ORDEN.map((e) => {
                      const n = de(e, lista).length;
                      return n ? <span key={e} className={ESTADOS[e].punto} style={{ width: `${(n / lista.length) * 100}%` }} title={`${ESTADOS[e].nombre}: ${n}`} /> : null;
                    })}
                  </div>
                </Link>
              );
            })}
          </div>
        </Tarjeta>

        <Tarjeta className="p-5">
          <h2 className="font-display text-lg font-semibold">Stands libres por categoría</h2>
          <p className="mt-1 text-sm text-gris">Para saber qué ofrecer cuando llama una empresa.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="num w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gris">
                  <th className="py-2 pr-2 font-medium">Zona</th>
                  {CATEGORIAS.map((c) => (
                    <th key={c} className="px-1 py-2 text-center font-medium">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-linea">
                {ZONAS.map((z) => (
                  <tr key={z.id}>
                    <td className="py-2 pr-2 font-medium">{z.corto}</td>
                    {CATEGORIAS.map((c) => {
                      const hay = s.stands.some((x) => x.zona === z.id && x.categoria === c);
                      const n = s.stands.filter((x) => x.zona === z.id && x.categoria === c && x.estado === "libre").length;
                      return (
                        <td key={c} className="px-1 py-2 text-center">
                          {hay ? <span className={n ? "font-semibold text-yerba" : "text-gris"}>{n}</span> : <span className="text-borde">·</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>

        <Tarjeta className="p-5">
          <h2 className="font-display text-lg font-semibold">Certificados de expositores</h2>
          <div className="mt-4 space-y-3">
            {(
              [
                ["Empresas con stand", exps.length],
                ["Revisaron sus datos", revisaron],
                ["Validados por la organización", validados],
                ["Ya descargaron el certificado", descargaron],
              ] as const
            ).map(([txt, n]) => (
              <div key={txt}>
                <div className="flex justify-between text-sm">
                  <span>{txt}</span>
                  <b className="num">{n}</b>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/5">
                  <div className="h-full rounded-full bg-expo" style={{ width: `${exps.length ? (n / exps.length) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/expositores/" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-yerba hover:underline">
            Validar y preparar la impresión <ArrowRight size={14} />
          </Link>
        </Tarjeta>

        <Tarjeta className="p-5">
          <h2 className="font-display text-lg font-semibold">Expositores por rubro</h2>
          <div className="mt-4 space-y-2">
            {rubros.map(([r, n]) => (
              <div key={r} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-2 text-sm">
                <span className="truncate" title={r}>
                  {r}
                </span>
                <div className="h-2 overflow-hidden rounded-full bg-black/5">
                  <div className="h-full rounded-full bg-yerba" style={{ width: `${(n / maxRubro) * 100}%` }} />
                </div>
                <b className="num text-right">{n}</b>
              </div>
            ))}
          </div>
        </Tarjeta>
      </div>
    </main>
  );
}
