"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Search, UserPlus, Wifi } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, enmascararEmail, horaCorta, horario } from "@/lib/format";
import { Boton, Campo, Modal, inputCls, useAviso } from "@/components/ui";

function useRecepcionista() {
  const [nombre, setNombre] = useState("Recepción 1");
  useEffect(() => {
    const g = sessionStorage.getItem("recepcionista");
    if (g) setNombre(g);
  }, []);
  const cambiar = (n: string) => {
    sessionStorage.setItem("recepcionista", n);
    setNombre(n);
  };
  return [nombre, cambiar] as const;
}

function Sala() {
  const id = useSearchParams().get("id");
  const { s, a, activasPorCharla, personaPorId } = useDemo();
  const [yo, setYo] = useRecepcionista();
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState<"todos" | "faltan" | "presentes">("todos");
  const [alta, setAlta] = useState(false);
  const [nuevo, setNuevo] = useState({ nombre: "", apellido: "", email: "" });
  const [destacados, setDestacados] = useState<Set<string>>(new Set());
  const [aviso, avisar] = useAviso();
  const buscador = useRef<HTMLInputElement>(null);
  const previos = useRef<Map<string, string | undefined> | null>(null);

  const c = s.charlas.find((x) => x.id === id);
  const lista = useMemo(() => (c ? (activasPorCharla.get(c.id) ?? []) : []), [c, activasPorCharla]);

  // Resalta lo que marcó la otra recepcionista (llega por la sincronización en vivo).
  useEffect(() => {
    const ahora = new Map(lista.map((i) => [i.id, i.presenteEn]));
    if (previos.current) {
      const nuevos = lista.filter((i) => i.presenteEn && !previos.current!.get(i.id) && i.presentePor !== yo).map((i) => i.id);
      if (nuevos.length) {
        setDestacados(new Set(nuevos));
        setTimeout(() => setDestacados(new Set()), 2500);
      }
    }
    previos.current = ahora;
  }, [lista, yo]);

  if (!c) return <p className="p-10 text-center text-gris">No encontramos esa charla.</p>;
  const casa = s.casas.find((x) => x.id === c.casaId);

  const filas = lista
    .map((i) => ({ i, p: personaPorId.get(i.personaId)! }))
    .filter((x) => x.p)
    .sort((x, y) => x.p.apellido.localeCompare(y.p.apellido, "es") || x.p.nombre.localeCompare(y.p.nombre, "es"));
  const presentes = filas.filter((f) => f.i.presenteEn).length;
  const visibles = filas
    .filter(({ i }) => filtro === "todos" || (filtro === "faltan" ? !i.presenteEn : !!i.presenteEn))
    .filter(({ p }) => !q || `${p.nombre} ${p.apellido} ${p.apellido} ${p.nombre} ${p.email}`.toLowerCase().includes(q.toLowerCase()));

  const marcar = (inscId: string, nombre: string) => {
    a.marcarPresente(inscId, yo);
    avisar(`${nombre}: presente ✓`);
    setQ("");
    buscador.current?.focus();
  };

  const darAlta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevo.nombre.trim() || !nuevo.apellido.trim() || !nuevo.email.includes("@")) return;
    const r = a.altaEnSala(c.id, nuevo, yo);
    avisar(r === "nueva" ? "Persona nueva anotada y marcada presente" : r === "existente" ? "Ya existía con ese email: la anotamos en esta charla sin duplicarla" : "Esa persona ya estaba presente");
    setNuevo({ nombre: "", apellido: "", email: "" });
    setAlta(false);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      {aviso}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/sala/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
          <ArrowLeft size={15} /> Cambiar charla
        </Link>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-yerba">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yerba opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-yerba" />
            </span>
            <Wifi size={13} /> En vivo
          </span>
          <select value={yo} onChange={(e) => setYo(e.target.value)} className="rounded-full border border-borde bg-papel px-3 py-1.5">
            <option>Recepción 1</option>
            <option>Recepción 2</option>
          </select>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-yerba-oscuro p-5 text-white">
        <p className="text-sm text-white/80">
          {casa?.nombre} · {diaLargo(c.dia)} · {horario(c)}
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold leading-snug">{c.titulo}</h1>
        <div className="mt-4 flex items-end gap-6">
          <p>
            <span className="num text-5xl font-semibold">{presentes}</span>
            <span className="ml-1 text-white/70">presentes</span>
          </p>
          <p className="pb-1.5 text-white/70">de {filas.length} inscriptos</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-expo transition-all" style={{ width: `${filas.length ? (presentes / filas.length) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gris" />
          <input
            ref={buscador}
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && visibles.length === 1 && !visibles[0].i.presenteEn) marcar(visibles[0].i.id, `${visibles[0].p.nombre} ${visibles[0].p.apellido}`);
            }}
            placeholder="Buscá por apellido, nombre o email…"
            className={`${inputCls} !py-3.5 pl-11 !text-base`}
          />
        </div>
        <Boton v="secundario" onClick={() => setAlta(true)} className="!py-3.5">
          <UserPlus size={17} /> Anotar a alguien nuevo
        </Boton>
      </div>
      <div className="mt-3 flex gap-1 text-sm">
        {(
          [
            ["todos", `Todos (${filas.length})`],
            ["faltan", `Faltan (${filas.length - presentes})`],
            ["presentes", `Presentes (${presentes})`],
          ] as const
        ).map(([k, t]) => (
          <button key={k} onClick={() => setFiltro(k)} className={`rounded-full px-3 py-1 ${filtro === k ? "bg-tinta text-white" : "text-gris hover:bg-black/5"}`}>
            {t}
          </button>
        ))}
        <span className="ml-auto hidden text-xs text-gris sm:block">Tip: con un solo resultado, Enter lo marca presente</span>
      </div>

      <ul className="mt-3 divide-y divide-linea overflow-hidden rounded-2xl border border-linea bg-papel">
        {visibles.map(({ i, p }) => (
          <li key={i.id} className={`flex items-center gap-4 px-4 py-3 transition-colors duration-700 ${destacados.has(i.id) ? "bg-sol-claro" : i.presenteEn ? "bg-yerba-claro/40" : ""}`}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {p.apellido}, {p.nombre}
                {i.origen === "sala" && <span className="ml-2 text-xs font-normal text-aviso">alta en sala</span>}
              </p>
              <p className="text-xs text-gris">
                {p.localidad || "—"} · {enmascararEmail(p.email)}
              </p>
            </div>
            {i.presenteEn ? (
              <div className="flex items-center gap-3 text-right">
                <span className="text-xs text-gris">
                  {horaCorta(i.presenteEn)}
                  <br />
                  {i.presentePor}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-yerba px-4 py-2 text-sm font-semibold text-white">
                  <Check size={16} /> Presente
                </span>
                <button onClick={() => a.desmarcarPresente(i.id)} className="text-xs text-gris underline hover:text-aviso">
                  deshacer
                </button>
              </div>
            ) : (
              <button
                onClick={() => marcar(i.id, `${p.nombre} ${p.apellido}`)}
                className="min-h-11 cursor-pointer rounded-full border-2 border-yerba px-5 py-2 text-sm font-bold text-yerba transition hover:bg-yerba hover:text-white"
              >
                Presente
              </button>
            )}
          </li>
        ))}
        {visibles.length === 0 && (
          <li className="px-4 py-10 text-center text-gris">
            {q ? (
              <>
                No está en la lista.{" "}
                <button
                  className="font-semibold text-aviso underline"
                  onClick={() => {
                    const [n, ...ap] = q.trim().split(" ");
                    setNuevo({ nombre: n ?? "", apellido: ap.join(" "), email: "" });
                    setAlta(true);
                  }}
                >
                  Anotarla ahora
                </button>
              </>
            ) : (
              "Sin personas en este filtro."
            )}
          </li>
        )}
      </ul>

      <Modal abierto={alta} onCerrar={() => setAlta(false)} titulo="Anotar a alguien sin inscripción">
        <form onSubmit={darAlta} className="space-y-4">
          <p className="text-sm text-gris">Queda inscripto y presente. Con el email le podemos mandar el certificado. Si ya existe, no se duplica.</p>
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Nombre">
              <input autoFocus className={inputCls} value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
            </Campo>
            <Campo label="Apellido">
              <input className={inputCls} value={nuevo.apellido} onChange={(e) => setNuevo({ ...nuevo, apellido: e.target.value })} />
            </Campo>
          </div>
          <Campo label="Email">
            <input type="email" className={inputCls} value={nuevo.email} onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })} />
          </Campo>
          <div className="flex justify-end gap-2 pt-2">
            <Boton type="button" v="fantasma" onClick={() => setAlta(false)}>
              Cancelar
            </Boton>
            <Boton type="submit" v="primario">
              Anotar y marcar presente
            </Boton>
          </div>
        </form>
      </Modal>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Sala />
    </Suspense>
  );
}
