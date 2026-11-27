"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Sparkles, TriangleAlert, X } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaCorto, horario, normalizarNombre, ordenarCharlas, seSuperponen } from "@/lib/format";
import type { DatosPersona, Perfil } from "@/lib/types";
import { Boton, BotonLink, Campo, Tarjeta, inputCls } from "@/components/ui";

const PERFILES: Perfil[] = ["Estudiante", "Productor/a", "Profesional", "Técnico/a", "Docente", "Empresa", "Otro"];

const VACIO: DatosPersona = { nombre: "", apellido: "", email: "", telefono: "", localidad: "", pais: "Argentina", institucion: "", perfil: "Estudiante", consentimiento: false };

export default function Inscripcion() {
  const { s, a } = useDemo();
  const router = useRouter();
  const [d, setD] = useState<DatosPersona>(VACIO);
  const [errores, setErrores] = useState<Partial<Record<keyof DatosPersona, string>>>({});

  const elegidas = s.charlas.filter((c) => s.seleccion.includes(c.id)).sort(ordenarCharlas);
  const set = <K extends keyof DatosPersona>(k: K, v: DatosPersona[K]) => setD((p) => ({ ...p, [k]: v }));

  if (elegidas.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Todavía no elegiste charlas</h1>
        <p className="mt-3 text-gris">Volvé a la grilla y tocá «Agregar» en las que te interesen.</p>
        <BotonLink href="/charlas/" className="mt-6">
          Ver charlas
        </BotonLink>
      </main>
    );
  }

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errores = {};
    if (!d.nombre.trim()) err.nombre = "Contanos tu nombre";
    if (!d.apellido.trim()) err.apellido = "Contanos tu apellido";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) err.email = "Revisá el email: ahí te llega la confirmación";
    if (!d.localidad.trim()) err.localidad = "¿De dónde venís?";
    setErrores(err);
    if (Object.keys(err).length) return;
    a.inscribir(d, elegidas.map((c) => c.id));
    router.push("/inscripcion/confirmada/");
  };

  const nombreFinal = `${normalizarNombre(d.nombre)} ${normalizarNombre(d.apellido)}`.trim();
  const seCorrige = nombreFinal && nombreFinal !== `${d.nombre.trim()} ${d.apellido.trim()}`.trim();

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={enviar} noValidate>
        <Link href="/charlas/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
          <ArrowLeft size={15} /> Seguir eligiendo
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold">Tus datos</h1>
        <p className="mt-1 text-gris">Una sola vez para todas las charlas que elegiste.</p>

        <Tarjeta className="mt-6 grid gap-5 p-6 sm:grid-cols-2">
          <Campo label="Nombre" error={errores.nombre}>
            <input className={inputCls} value={d.nombre} onChange={(e) => set("nombre", e.target.value)} autoComplete="given-name" />
          </Campo>
          <Campo label="Apellido" error={errores.apellido}>
            <input className={inputCls} value={d.apellido} onChange={(e) => set("apellido", e.target.value)} autoComplete="family-name" />
          </Campo>
          {seCorrige && (
            <div className="flex items-center gap-2 rounded-lg bg-yerba-claro px-3 py-2 text-sm text-yerba-oscuro sm:col-span-2">
              <Sparkles size={15} /> Así vas a figurar en las listas: <b>{nombreFinal}</b>
            </div>
          )}
          <Campo label="Email" error={errores.email} ayuda="Te llega la confirmación y un enlace para gestionar tus inscripciones.">
            <input className={inputCls} type="email" value={d.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
          </Campo>
          <Campo label="Teléfono (opcional)">
            <input className={inputCls} value={d.telefono} onChange={(e) => set("telefono", e.target.value)} autoComplete="tel" />
          </Campo>
          <Campo label="Localidad" error={errores.localidad}>
            <input className={inputCls} value={d.localidad} onChange={(e) => set("localidad", e.target.value)} placeholder="Ej.: Oberá" />
          </Campo>
          <Campo label="País">
            <select className={inputCls} value={d.pais} onChange={(e) => set("pais", e.target.value)}>
              {["Argentina", "Paraguay", "Brasil", "Otro"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Institución o empresa (opcional)">
            <input className={inputCls} value={d.institucion} onChange={(e) => set("institucion", e.target.value)} />
          </Campo>
          <Campo label="¿Cómo te describís?">
            <select className={inputCls} value={d.perfil} onChange={(e) => set("perfil", e.target.value as Perfil)}>
              {PERFILES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Campo>
          <label className="flex items-start gap-3 text-sm sm:col-span-2">
            <input type="checkbox" checked={d.consentimiento} onChange={(e) => set("consentimiento", e.target.checked)} className="mt-0.5 h-4 w-4 accent-yerba" />
            <span>
              Quiero recibir novedades de la Expo Agroindustrial Oberá. <span className="text-gris">(Opcional. Podés darte de baja cuando quieras.)</span>
            </span>
          </label>
        </Tarjeta>
        <p className="mt-3 text-xs text-gris">Usamos tus datos solo para organizar las charlas. No pedimos DNI.</p>
        <Boton type="submit" className="mt-6 w-full !py-3.5 text-base sm:w-auto">
          Confirmar inscripción a {elegidas.length} {elegidas.length === 1 ? "charla" : "charlas"}
        </Boton>
      </form>

      <aside className="lg:pt-16">
        <Tarjeta className="sticky top-16 p-5">
          <h2 className="font-display text-lg font-semibold">Tus charlas</h2>
          <ul className="mt-4 space-y-3">
            {elegidas.map((c) => {
              const choca = elegidas.some((o) => seSuperponen(o, c));
              return (
                <li key={c.id} className={`rounded-xl border p-3 ${choca ? "border-aviso/40 bg-aviso-claro/40" : "border-linea"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-gris">
                        {diaCorto(c.dia)} · {horario(c)}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold leading-snug">{c.titulo}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-gris">
                        <MapPin size={11} /> {s.casas.find((x) => x.id === c.casaId)?.nombre}
                      </p>
                    </div>
                    <button type="button" onClick={() => a.toggleSeleccion(c.id)} className="rounded p-1 text-gris hover:bg-black/5" aria-label="Quitar">
                      <X size={15} />
                    </button>
                  </div>
                  {choca && (
                    <p className="mt-2 flex items-center gap-1 text-xs font-medium text-aviso">
                      <TriangleAlert size={12} /> Coincide en horario con otra. Podés anotarte igual.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </Tarjeta>
      </aside>
    </main>
  );
}
