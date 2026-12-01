"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarChart3, BookmarkPlus, CircleCheck, Eye, Map as MapaIcono, Store, Tags, Undo2, X } from "lucide-react";
import { precioDe, useDemo } from "@/lib/store";
import { fechaCorta, pesos } from "@/lib/format";
import { nombreZona, PRECIOS_CATALOGO, ZONAS } from "@/lib/plano";
import type { Categoria, Stand, ZonaStand } from "@/lib/types";
import { Boton, BotonLink, Campo, Etiqueta, inputCls, Modal, Tarjeta, useAviso } from "@/components/ui";
import { ESTADOS, MapaGeneral, MapaZona } from "@/components/MapaStands";

type Vista = "general" | ZonaStand;

function Stands() {
  const { s } = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const elegido = s.stands.find((x) => x.id === params.get("stand"));
  const vista = (params.get("zona") as Vista | null) ?? elegido?.zona ?? "general";
  const [original, setOriginal] = useState(false);
  const [soloLibres, setSoloLibres] = useState(false);
  const [precios, setPrecios] = useState(false);
  const [aviso, avisar] = useAviso();

  const ir = (q: { zona?: Vista; stand?: string }) => {
    const u = new URLSearchParams();
    if (q.zona && q.zona !== "general") u.set("zona", q.zona);
    if (q.stand) u.set("stand", q.stand);
    router.replace(`${path}${u.size ? `?${u}` : ""}`, { scroll: false });
  };

  const cuenta = (e: Stand["estado"]) => s.stands.filter((x) => x.estado === e).length;

  return (
    <main>
      {aviso}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Mapa de stands</h1>
          <p className="mt-1 max-w-2xl text-sm text-gris">El plano del catálogo de ventas, en vivo. Tocá un stand para ver quién lo tiene, reservarlo o cambiarle el precio.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Boton v="secundario" onClick={() => setPrecios(true)}>
            <Tags size={16} /> Precios
          </Boton>
          <BotonLink v="secundario" href="/admin/stands/estadisticas/">
            <BarChart3 size={16} /> Estadísticas
          </BotonLink>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {(["libre", "reservado", "ocupado"] as const).map((e) => (
          <Tarjeta key={e} className="p-3 sm:p-4">
            <p className="flex items-center gap-1.5 text-xs text-gris sm:gap-2 sm:text-sm">
              <span className={`h-3 w-3 rounded-[3px] ${ESTADOS[e].punto}`} /> {ESTADOS[e].nombre}s
            </p>
            <p className="num mt-1 font-display text-2xl font-semibold sm:text-3xl">
              {cuenta(e)}
              <span className="hidden text-base text-gris sm:inline"> / {s.stands.length}</span>
            </p>
          </Tarjeta>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Zona del plano" className="flex max-w-full overflow-x-auto rounded-xl border border-borde bg-white p-1 text-sm">
          {([["general", "Mapa general"], ...ZONAS.map((z) => [z.id, z.corto])] as [Vista, string][]).map(([id, txt]) => (
            <button
              key={id}
              role="tab"
              aria-selected={vista === id}
              onClick={() => ir({ zona: id })}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition ${vista === id ? "bg-yerba text-white" : "text-gris hover:text-tinta"}`}
            >
              {id === "general" ? (
                <span className="flex items-center gap-1.5">
                  <MapaIcono size={14} /> {txt}
                </span>
              ) : (
                <>
                  {txt} <span className="opacity-70">({s.stands.filter((x) => x.zona === id && x.estado === "libre").length})</span>
                </>
              )}
            </button>
          ))}
        </div>
        {vista !== "general" && (
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={soloLibres} onChange={(e) => setSoloLibres(e.target.checked)} className="h-4 w-4" /> Resaltar libres
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={original} onChange={(e) => setOriginal(e.target.checked)} className="h-4 w-4" /> Ver el plano original
            </label>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Tarjeta className="p-3 sm:p-4">
          {vista === "general" ? (
            <>
              <p className="mb-3 text-sm text-gris">Elegí una zona para ver sus stands.</p>
              <MapaGeneral stands={s.stands} onZona={(z) => ir({ zona: z })} />
            </>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold">{nombreZona(vista)}</h2>
                <div className="flex gap-3 text-xs text-gris">
                  {(["libre", "reservado", "ocupado"] as const).map((e) => (
                    <span key={e} className="flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-[2px] ${ESTADOS[e].punto}`} /> {ESTADOS[e].nombre}
                    </span>
                  ))}
                </div>
              </div>
              <MapaZona zona={vista} stands={s.stands} elegido={elegido?.id} onElegir={(id) => {
                  ir({ zona: vista, stand: id });
                  // En celular la ficha queda abajo del plano: la acercamos para que se vea.
                  if (window.matchMedia("(max-width: 1023px)").matches) setTimeout(() => document.getElementById("ficha-stand")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
                }} original={original} soloLibres={soloLibres} />
            </>
          )}
        </Tarjeta>

        {/* En pantallas grandes, la ficha va al costado; en celular, abajo del plano. */}
        <div id="ficha-stand" className="scroll-mt-16 lg:sticky lg:top-16">
          {elegido ? (
            <FichaStand key={elegido.id} st={elegido} onCerrar={() => ir({ zona: vista })} avisar={avisar} />
          ) : (
            <Tarjeta className="p-5 text-sm text-gris">
              <Store size={20} className="mb-2 text-yerba" />
              Tocá cualquier stand del plano para ver su ficha. Los <b className="text-expo">verdes</b> están libres.
            </Tarjeta>
          )}
        </div>
      </div>

      <ModalPrecios abierto={precios} onCerrar={() => setPrecios(false)} avisar={avisar} />
    </main>
  );
}

function FichaStand({ st, onCerrar, avisar }: { st: Stand; onCerrar: () => void; avisar: (m: string) => void }) {
  const { s, a } = useDemo();
  const precio = precioDe(st, s.precios);
  const deLista = s.precios[st.zona][st.categoria] ?? 0;
  const [editandoPrecio, setEditandoPrecio] = useState(false);
  const [nuevoPrecio, setNuevoPrecio] = useState(String(precio));
  const [reservando, setReservando] = useState(false);
  const [liberar, setLiberar] = useState(false);
  const exp = s.expositores.find((x) => x.id === st.expositorId);

  return (
    <Tarjeta className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 bg-yerba-oscuro p-5 text-white">
        <div>
          <p className="text-sm text-white/75">{nombreZona(st.zona)}</p>
          <p className="font-display text-2xl font-semibold">Stand {st.id}</p>
          <p className="mt-1 flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 rounded-[2px] ${ESTADOS[st.estado].punto} ring-1 ring-white`} /> {ESTADOS[st.estado].nombre} · Categoría {st.categoria}
          </p>
        </div>
        <button onClick={onCerrar} className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Cerrar ficha">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-gris">Precio</p>
            {!editandoPrecio && (
              <button onClick={() => setEditandoPrecio(true)} className="text-sm font-semibold text-yerba hover:underline">
                Cambiar
              </button>
            )}
          </div>
          {editandoPrecio ? (
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const n = Math.round(Number(nuevoPrecio.replace(/\D/g, "")));
                if (!n) return;
                a.precioStand(st.id, n === deLista ? undefined : n);
                setEditandoPrecio(false);
                avisar(`Stand ${st.id}: ${pesos(n)}`);
              }}
            >
              <input className={inputCls} inputMode="numeric" value={nuevoPrecio} onChange={(e) => setNuevoPrecio(e.target.value)} aria-label="Precio del stand" autoFocus />
              <Boton type="submit">Guardar</Boton>
            </form>
          ) : (
            <p className="num mt-0.5 font-display text-2xl font-semibold">{pesos(precio)}</p>
          )}
          <p className="mt-1 text-xs text-gris">
            {st.precio !== undefined ? (
              <>
                Precio especial. El de lista para la categoría {st.categoria} es {pesos(deLista)}.{" "}
                <button
                  className="font-semibold text-yerba hover:underline"
                  onClick={() => {
                    a.precioStand(st.id, undefined);
                    setNuevoPrecio(String(deLista));
                  }}
                >
                  Volver al de lista
                </button>
              </>
            ) : (
              <>Precio de lista de la categoría {st.categoria} en esta zona.</>
            )}
          </p>
        </div>

        {st.estado === "libre" &&
          (reservando ? (
            <FormReserva
              onCancelar={() => setReservando(false)}
              onReservar={(r) => {
                a.reservarStand(st.id, r);
                avisar(`Stand ${st.id} reservado para ${r.empresa}`);
              }}
            />
          ) : (
            <Boton className="w-full" onClick={() => setReservando(true)}>
              <BookmarkPlus size={16} /> Reservar este stand
            </Boton>
          ))}

        {st.estado === "reservado" && st.reserva && (
          <div>
            <p className="text-sm text-gris">Reservado por</p>
            <p className="font-semibold">{st.reserva.empresa}</p>
            <p className="text-sm text-gris">
              {st.reserva.responsable} · {st.reserva.rubro}
              <br />
              {st.reserva.email}
              {st.reserva.telefono && ` · ${st.reserva.telefono}`}
            </p>
            <p className="mt-1 text-xs text-gris">Reservado el {fechaCorta(st.reserva.creadaEn)}</p>
            <div className="mt-4 grid gap-2">
              <Boton
                onClick={() => {
                  a.confirmarStand(st.id);
                  avisar(`${st.reserva!.empresa} ya figura como expositora`);
                }}
              >
                <CircleCheck size={16} /> Pagó: confirmar stand
              </Boton>
              <Boton
                v="peligro"
                onClick={() => {
                  a.cancelarReserva(st.id);
                  avisar(`Reserva del stand ${st.id} cancelada: vuelve a estar libre`);
                }}
              >
                <Undo2 size={16} /> Cancelar reserva
              </Boton>
            </div>
          </div>
        )}

        {st.estado === "ocupado" && (
          <div>
            <p className="text-sm text-gris">Lo ocupa</p>
            <p className="font-semibold">{exp?.razonSocial ?? "Empresa sin datos"}</p>
            {exp && (
              <p className="text-sm text-gris">
                {exp.responsable} · {exp.rubro}
                <br />
                {exp.email}
              </p>
            )}
            {exp && (
              <p className="mt-2">
                {exp.validadoEn ? (
                  <Etiqueta tono="yerba">
                    <CircleCheck size={11} /> Certificado validado
                  </Etiqueta>
                ) : exp.revisadoEn ? (
                  <Etiqueta tono="sol">Certificado para validar</Etiqueta>
                ) : (
                  <Etiqueta tono="aviso">Todavía no revisó sus datos</Etiqueta>
                )}
              </p>
            )}
            <div className="mt-4 grid gap-2">
              {exp && (
                <BotonLink v="secundario" href={`/admin/expositores/?empresa=${exp.id}`}>
                  <Eye size={16} /> Ver en Expositores
                </BotonLink>
              )}
              <Boton v="peligro" onClick={() => setLiberar(true)}>
                <Undo2 size={16} /> Liberar stand
              </Boton>
            </div>
          </div>
        )}

        <p className="border-t border-linea pt-3 text-xs text-gris">En la demo, el pago se marca a mano. El cobro de los stands sigue como hoy, por fuera del sistema.</p>
      </div>

      <Modal abierto={liberar} onCerrar={() => setLiberar(false)} titulo={`¿Liberar el stand ${st.id}?`}>
        <p className="text-sm text-gris">
          El stand vuelve a estar libre en el mapa{exp ? ` y ${exp.razonSocial} deja de figurar en la lista de certificados` : ""}. Usalo si la empresa se bajó.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Boton v="fantasma" onClick={() => setLiberar(false)}>
            No
          </Boton>
          <Boton
            v="aviso"
            onClick={() => {
              a.liberarStand(st.id);
              setLiberar(false);
              avisar(`Stand ${st.id} liberado`);
            }}
          >
            Liberar
          </Boton>
        </div>
      </Modal>
    </Tarjeta>
  );
}

function FormReserva({ onReservar, onCancelar }: { onReservar: (r: { empresa: string; responsable: string; email: string; telefono: string; rubro: string }) => void; onCancelar: () => void }) {
  const [d, setD] = useState({ empresa: "", responsable: "", email: "", telefono: "", rubro: "" });
  const campo = (k: keyof typeof d) => ({ value: d[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value }), className: inputCls });
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim());
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (d.empresa.trim() && emailOk) onReservar(d);
      }}
    >
      <p className="font-display font-semibold">Reservar para</p>
      <Campo label="Empresa">
        <input {...campo("empresa")} required autoFocus />
      </Campo>
      <Campo label="Responsable">
        <input {...campo("responsable")} required />
      </Campo>
      <Campo label="Email" ayuda="Ahí le llega después su enlace para el certificado." error={d.email && !emailOk ? "Revisá el email" : undefined}>
        <input {...campo("email")} type="email" required />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Teléfono">
          <input {...campo("telefono")} inputMode="tel" />
        </Campo>
        <Campo label="Rubro">
          <input {...campo("rubro")} />
        </Campo>
      </div>
      <div className="flex gap-2">
        <Boton type="submit" className="flex-1" disabled={!d.empresa.trim() || !emailOk}>
          Reservar
        </Boton>
        <Boton type="button" v="fantasma" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
    </form>
  );
}

const CATEGORIAS: Categoria[] = ["A", "B", "C", "D", "E", "F", "G"];

function ModalPrecios({ abierto, onCerrar, avisar }: { abierto: boolean; onCerrar: () => void; avisar: (m: string) => void }) {
  const { s, a } = useDemo();
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Precios por categoría">
      <p className="text-sm text-gris">Los del catálogo de ventas (vigentes hasta el 23/12/2026). Si cambian, se actualizan acá y el mapa ya muestra el precio nuevo en cada stand.</p>
      <div className="mt-4 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
        {ZONAS.map((z) => (
          <div key={z.id}>
            <p className="mb-1.5 text-sm font-semibold">{z.nombre}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIAS.filter((c) => PRECIOS_CATALOGO[z.id][c] !== undefined).map((c) => (
                <label key={c} className="flex items-center gap-1.5 rounded-xl border border-borde bg-white pl-3 text-sm focus-within:border-yerba">
                  <b className="w-4">{c}</b>
                  <span className="text-gris">$</span>
                  <input
                    className="num w-full min-w-0 rounded-r-xl bg-transparent py-2 pr-2 outline-none"
                    inputMode="numeric"
                    defaultValue={s.precios[z.id][c]}
                    aria-label={`Precio categoría ${c}, ${z.nombre}`}
                    onBlur={(e) => {
                      const n = Number(e.target.value.replace(/\D/g, ""));
                      if (n && n !== s.precios[z.id][c]) {
                        a.precioCategoria(z.id, c, n);
                        avisar(`${z.corto}, categoría ${c}: ${pesos(n)}`);
                      }
                    }}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Boton onClick={onCerrar}>Listo</Boton>
      </div>
    </Modal>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Stands />
    </Suspense>
  );
}
