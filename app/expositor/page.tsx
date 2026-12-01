"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CircleCheck, Clock, Lock, PencilLine, Printer, Store } from "lucide-react";
import { useDemo } from "@/lib/store";
import { normalizarNombre } from "@/lib/format";
import type { Expositor } from "@/lib/types";
import { Boton, Campo, inputCls, Tarjeta } from "@/components/ui";
import { Certificado, codigoExpositor, TextoExpositor } from "@/components/Certificado";

function PaginaExpositor() {
  const t = useSearchParams().get("t");
  const { s } = useDemo();
  const e = s.expositores.find((x) => x.token === t);

  // Sin token: en la demo mostramos la lista de enlaces para elegir uno.
  if (!e) {
    const lista = [...s.expositores].sort((a, b) => a.stand.localeCompare(b.stand, "es", { numeric: true }));
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mt-1 font-display text-3xl font-semibold">Elegí una empresa para ver su enlace</h1>
        <p className="mt-2 text-gris">En el sistema real, cada empresa con stand recibe por email su enlace propio. Acá las listamos solo para la demo.</p>
        <Tarjeta className="mt-6 divide-y divide-linea">
          {lista.map((x) => (
            <Link key={x.id} href={`/expositor/?t=${x.token}`} className="flex items-center justify-between gap-3 p-4 hover:bg-crema/60">
              <span>
                <span className="block font-semibold">{x.razonSocial}</span>
                <span className="block text-sm text-gris">
                  Stand {x.stand} · {x.rubro}
                </span>
              </span>
              {x.validadoEn ? <CircleCheck size={18} className="shrink-0 text-yerba" aria-label="Certificado validado" /> : null}
            </Link>
          ))}
        </Tarjeta>
      </main>
    );
  }

  return <Ficha key={e.id} e={e} />;
}

function Ficha({ e }: { e: Expositor }) {
  const { a } = useDemo();
  const [razonSocial, setRazonSocial] = useState(e.razonSocial);
  const [responsable, setResponsable] = useState(e.responsable);
  const [editando, setEditando] = useState(!e.revisadoEn);

  const confirmar = () => {
    a.revisarExpositor(e.id, { razonSocial, responsable });
    setResponsable(normalizarNombre(responsable));
    setEditando(false);
  };

  const nombreCert = editando ? razonSocial.trim() || "—" : e.razonSocial;
  const respCert = editando ? normalizarNombre(responsable) : e.responsable;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="no-print">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-gris">
          <Lock size={13} /> Enlace propio de la empresa · sin contraseña
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Hola, {e.responsable.split(" ")[0] || "equipo"}</h1>
        <p className="mt-1 text-gris">Gracias por acompañar la Expo Agroindustrial Oberá 2027 con tu stand. Revisá cómo va a salir tu certificado de expositor.</p>

        <Tarjeta className="mt-6 overflow-hidden">
          <div className="flex items-center gap-3 bg-yerba-oscuro p-5 text-white">
            <Store size={22} className="shrink-0 text-sol" />
            <div>
              <p className="text-sm text-white/75">Stand {e.stand}</p>
              <p className="font-display text-xl font-semibold">{e.razonSocial}</p>
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold">1. Revisá tus datos</h2>
                <p className="mt-0.5 text-sm text-gris">Así van a salir en el certificado. Si algo está mal escrito, corregilo.</p>
              </div>
              {!editando && (
                <button onClick={() => setEditando(true)} className="flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-yerba hover:bg-yerba-claro">
                  <PencilLine size={14} /> Corregir
                </button>
              )}
            </div>

            {editando ? (
              <form
                className="mt-4 grid gap-4 sm:grid-cols-2"
                onSubmit={(ev) => {
                  ev.preventDefault();
                  confirmar();
                }}
              >
                <Campo label="Razón social" ayuda="Como figura en tu factura o como quieras que aparezca.">
                  <input className={inputCls} value={razonSocial} onChange={(ev) => setRazonSocial(ev.target.value)} required />
                </Campo>
                <Campo label="Responsable del stand" ayuda="Nombre y apellido.">
                  <input className={inputCls} value={responsable} onChange={(ev) => setResponsable(ev.target.value)} required />
                </Campo>
                <div className="sm:col-span-2">
                  <Boton type="submit" disabled={!razonSocial.trim() || !responsable.trim()}>
                    <CircleCheck size={16} /> Mis datos están bien
                  </Boton>
                </div>
              </form>
            ) : (
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-gris">Razón social</dt>
                  <dd className="font-semibold">{e.razonSocial}</dd>
                </div>
                <div>
                  <dt className="text-gris">Responsable del stand</dt>
                  <dd className="font-semibold">{e.responsable}</dd>
                </div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-yerba sm:col-span-2">
                  <CircleCheck size={13} /> Datos confirmados{e.corregido ? " (con tus correcciones)" : ""}
                </p>
              </dl>
            )}
          </div>
        </Tarjeta>
      </div>

      <Tarjeta className="no-print mt-4 flex items-start gap-3 p-5">
        {e.validadoEn ? <BadgeCheck size={22} className="mt-0.5 shrink-0 text-yerba" /> : <Clock size={22} className="mt-0.5 shrink-0 text-sol" />}
        <div>
          <h2 className="font-display text-lg font-semibold">2. La organización lo valida</h2>
          <p className="mt-0.5 text-sm text-gris">
            {e.validadoEn
              ? "Listo: tu certificado está validado. Te lo entregamos impreso en la Expo y también lo podés descargar acá."
              : editando
                ? "Cuando confirmes tus datos, la organización los revisa y valida tu certificado."
                : "Ya recibimos tus datos. La organización los revisa y valida tu certificado; te avisamos por email."}
          </p>
        </div>
      </Tarjeta>

      <section className="mt-8" aria-labelledby="tu-certificado">
        <div className="no-print flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="tu-certificado" className="font-display text-lg font-semibold">
              3. Descargá tu certificado
            </h2>
            <p className="mt-0.5 text-sm text-gris">
              {e.validadoEn && !editando ? "Listo para descargar en PDF, las veces que quieras." : "Así va quedando. Se puede descargar cuando esté validado."}
            </p>
          </div>
          <Boton
            v={e.validadoEn && !editando ? "primario" : "secundario"}
            disabled={!e.validadoEn || editando}
            onClick={() => {
              a.descargarCertificadoExpositor(e.id);
              window.print();
            }}
          >
            <Printer size={16} /> Descargar PDF
          </Boton>
        </div>
        <div className={`mt-3 transition-opacity ${e.validadoEn && !editando ? "" : "opacity-60"}`}>
          <Certificado tipo="expositor" nombre={nombreCert} codigo={codigoExpositor(e.token)}>
            <TextoExpositor stand={e.stand} responsable={respCert} />
          </Certificado>
        </div>
        {e.descargadoEn && (
          <p className="no-print mt-3 flex items-center gap-1.5 text-xs text-gris">
            <CircleCheck size={13} className="text-yerba" /> Ya lo descargaste. La organización lo ve en su lista.
          </p>
        )}
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <PaginaExpositor />
    </Suspense>
  );
}
