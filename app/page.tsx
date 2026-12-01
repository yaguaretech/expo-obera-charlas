"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Award, ClipboardCheck, LayoutDashboard, Mic, Store, Users } from "lucide-react";
import { useDemo } from "@/lib/store";
import { PASOS, ROLES } from "@/lib/tour";
import type { Rol } from "@/lib/types";
import { ruta } from "@/lib/ruta";
import { disponible, type Sprite } from "@/lib/elenco";
import { Personaje } from "@/components/Personaje";

const ICONOS: Record<Rol, React.ReactNode> = {
  publico: <Users size={22} />,
  organizacion: <LayoutDashboard size={22} />,
  sala: <ClipboardCheck size={22} />,
  disertante: <Mic size={22} />,
  certificado: <Award size={22} />,
  expositor: <Store size={22} />,
};

export default function Inicio() {
  const { s, a, activasPorCharla } = useDemo();
  const router = useRouter();
  const inscripciones = [...activasPorCharla.values()].reduce((t, l) => t + l.length, 0);

  const empezar = (rol: Rol) => {
    a.iniciarTour(rol);
    router.push(PASOS[rol][0].href);
  };

  return (
    <main>
      <section className="bg-yerba-oscuro text-white">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 pb-16 pt-14">
          <div className="min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ruta("/marca/logo-blanco.png")} alt="Exposición Agroindustrial Oberá" width={175} height={80} className="h-20 w-auto" />
          <h1 className="mt-8 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">Stands, expositores y charlas, sin planillas mezcladas.</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">
            Recorré el sistema como lo usaría cada persona. Elegí un recorrido: un panel te va guiando paso a paso, y podés cambiar de rol cuando quieras desde la barra de arriba.
          </p>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-white/70">
            <span>
              <b className="num text-2xl font-semibold text-white">{s.stands.length}</b> stands del plano
            </span>
            <span>
              <b className="num text-2xl font-semibold text-white">{s.stands.filter((x) => x.estado === "libre").length}</b> libres
            </span>
            <span>
              <b className="num text-2xl font-semibold text-white">{s.charlas.length}</b> charlas
            </span>
            <span>
              <b className="num text-2xl font-semibold text-white">{inscripciones}</b> inscripciones ficticias
            </span>
          </div>
          </div>
          <Elenco />
        </div>
      </section>

      <section className="mx-auto -mt-8 grid max-w-5xl gap-4 px-4 sm:grid-cols-2">
        {ROLES.map((r, i) => (
          <button
            key={r.id}
            onClick={() => empezar(r.id)}
            className={`group flex items-start gap-4 cursor-pointer rounded-2xl border border-linea bg-papel p-5 text-left transition-colors hover:border-yerba ${i === 0 || i === ROLES.length - 1 ? "sm:col-span-2" : ""}`}
          >
            <span className="flex h-24 w-24 shrink-0 items-end justify-center overflow-hidden rounded-[1.5rem_0.375rem_1.5rem_0.375rem] bg-crema pt-2">
              {disponible(r.personaje) ? (
                <Personaje sprite={r.personaje} alto={84} alt={r.quien} className="transition-transform duration-200 group-hover:-translate-y-1" />
              ) : (
                <span className="mb-7 text-yerba">{ICONOS[r.id]}</span>
              )}
            </span>
            <span className="flex-1">
              <span className="flex items-center gap-2 text-lg font-semibold">
                {i + 1}. {r.nombre}
                <ArrowRight size={16} className="text-yerba opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
              </span>
              <span className="mt-1 block text-sm text-gris">{r.resumen}</span>
              <span className="mt-2 block text-xs font-semibold text-yerba">{PASOS[r.id].length} pasos</span>
            </span>
          </button>
        ))}
      </section>

      <section className="mx-auto mt-12 max-w-5xl px-4 pb-16">
        <div className="rounded-2xl border border-dashed border-linea p-6 text-sm text-gris">
          <h2 className="mb-3 font-display text-lg font-semibold text-tinta">Cómo funciona esta demo</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            <li>• Todos los datos son <b>ficticios</b>: empresas, charlas, disertantes y personas inventadas. El plano y los precios son los del catálogo de ventas.</li>
            <li>• No se envía ningún email; los mostramos en pantalla.</li>
            <li>• Lo que hagas queda guardado en este navegador. «Reiniciar demo» vuelve todo a cero.</li>
            <li>• Para mostrar la asistencia, las charlas del sábado a la mañana ya tienen presentes cargados.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

/** El elenco de Yaguaretech, cada uno con el rol que representa en el sistema. */
const LINEA: { sprite: Sprite; alto: number }[] = [
  { sprite: "tucan-celular", alto: 120 },
  { sprite: "jefe-contento", alto: 150 },
  { sprite: "jaguar-saluda", alto: 168 },
  { sprite: "marta-celular", alto: 140 },
  { sprite: "cocodrilo-microfono", alto: 150 },
  { sprite: "puercoespin-certificado", alto: 116 },
  { sprite: "coati-stand", alto: 126 },
];

function Elenco() {
  return (
    <div className="flex max-w-full items-end justify-center gap-1 [--k:0.44] min-[420px]:[--k:0.5] sm:[--k:0.8] sm:justify-start lg:[--k:0.9]" aria-hidden>
      {LINEA.filter((p) => disponible(p.sprite)).map((p) => (
        <Personaje key={p.sprite} sprite={p.sprite} alto={p.alto} />
      ))}
    </div>
  );
}
