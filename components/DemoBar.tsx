"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, RotateCcw, X } from "lucide-react";
import { useDemo } from "@/lib/store";
import { PASOS, ROLES } from "@/lib/tour";
import { Modal, Boton } from "./ui";
import { Personaje } from "./Personaje";

export function DemoBar() {
  const { s, a } = useDemo();
  const router = useRouter();
  const path = usePathname();
  const [confirmar, setConfirmar] = useState(false);

  const rolActual =
    path.startsWith("/admin/certificados") ? "certificado" : path.startsWith("/admin/expositores") || path.startsWith("/admin/stands") || path.startsWith("/expositor") ? "expositor" : path.startsWith("/admin") ? "organizacion" : path.startsWith("/sala") ? "sala" : path.startsWith("/disertante") ? "disertante" : path === "/" ? null : "publico";

  return (
    <>
      <div className="no-print sticky top-0 z-40 border-b border-white/10 bg-tinta text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-xs">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="rounded bg-sol px-1.5 py-0.5 text-[10px] font-bold text-tinta">DEMO</span>
            <span className="hidden sm:inline">Datos ficticios · nada se envía</span>
          </Link>
          <nav className="order-last -mx-1 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  a.iniciarTour(r.id);
                  router.push(PASOS[r.id][0].href);
                }}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 transition ${rolActual === r.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}
              >
                {r.nombre}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            {s.tour && !s.tour.abierto && (
              <button onClick={() => a.setTour({ ...s.tour!, abierto: true })} className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-white/80 hover:text-white">
                <Compass size={14} /> Recorrido
              </button>
            )}
            <button onClick={() => setConfirmar(true)} className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-white/60 hover:text-white">
              <RotateCcw size={13} /> <span className="hidden sm:inline">Reiniciar demo</span><span className="sm:hidden">Reiniciar</span>
            </button>
          </div>
        </div>
      </div>
      <Recorrido />
      <Modal abierto={confirmar} onCerrar={() => setConfirmar(false)} titulo="¿Reiniciar la demo?">
        <p className="text-sm text-gris">Se borran las inscripciones, presentes y charlas que cargaste, y se vuelve a los datos ficticios originales.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Boton v="fantasma" onClick={() => setConfirmar(false)}>
            Cancelar
          </Boton>
          <Boton
            v="aviso"
            onClick={() => {
              a.reiniciar();
              setConfirmar(false);
              router.push("/");
            }}
          >
            Reiniciar
          </Boton>
        </div>
      </Modal>
    </>
  );
}

const soloRuta = (href: string) => href.split("?")[0].replace(/\/$/, "");

function Recorrido() {
  const { s, a } = useDemo();
  const router = useRouter();
  const path = usePathname();

  // Si la persona avanza navegando por su cuenta, el panel acompaña al paso que corresponde.
  // Solo reacciona a cambios de ruta: si también reaccionara al cambio de paso, al tocar
  // "Siguiente" (paso nuevo, ruta todavía vieja) devolvería el panel al paso anterior y titilaría.
  const tourRef = useRef(s.tour);
  const hayTour = s.tour !== null; // también sincroniza cuando el recorrido se carga al abrir la página
  useEffect(() => {
    tourRef.current = s.tour;
  });
  useEffect(() => {
    const tour = tourRef.current;
    if (!tour) return;
    const pasos = PASOS[tour.rol];
    const actual = soloRuta(path);
    if (soloRuta(pasos[tour.paso].href) === actual) return;
    const idx = pasos.findIndex((p) => soloRuta(p.href) === actual);
    if (idx >= 0) a.setTour({ ...tour, paso: idx });
  }, [path, a, hayTour]);

  if (!s.tour || !s.tour.abierto) return null;
  const { rol, paso } = s.tour;
  const pasos = PASOS[rol];
  // Si la persona salió del recorrido (otra sección), el panel se oculta.
  if (!pasos.some((p) => soloRuta(path).startsWith(soloRuta(p.href)))) return null;
  const actual = pasos[paso];
  const nombreRol = ROLES.find((r) => r.id === rol)?.nombre;

  const ir = (n: number) => {
    a.setTour({ rol, paso: n, abierto: true });
    router.push(pasos[n].href);
  };

  return (
    <aside className={`entra no-print fixed bottom-4 z-40 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-linea bg-papel p-5 shadow-2xl ${actual.lado === "izquierda" ? "left-4" : "right-4"}`}>
      {/* El jaguar se asoma sobre el cuadro con una pose distinta en cada paso */}
      <div className="pointer-events-none absolute -top-[110px] right-6 h-[112px]" aria-hidden>
        <Personaje key={actual.pose} sprite={actual.pose} alto={112} className="asoma drop-shadow-[0_2px_0_rgba(21,36,26,0.15)]" />
      </div>
      <div className="mb-2 flex items-center justify-between pr-20">
        <span className="text-xs font-medium text-yerba">
          {nombreRol} · paso {paso + 1} de {pasos.length}
        </span>
        <button onClick={() => a.setTour({ rol, paso, abierto: false })} className="rounded p-1 text-gris hover:bg-black/5" aria-label="Ocultar recorrido">
          <X size={16} />
        </button>
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug">{actual.titulo}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-gris">{actual.texto}</p>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1">
          {pasos.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === paso ? "w-5 bg-yerba" : "w-1.5 bg-linea"}`} />
          ))}
        </div>
        <div className="flex gap-1">
          <button disabled={paso === 0} onClick={() => ir(paso - 1)} className="rounded-lg p-2 text-gris hover:bg-black/5 disabled:opacity-30" aria-label="Anterior">
            <ChevronLeft size={18} />
          </button>
          {paso < pasos.length - 1 ? (
            <button onClick={() => ir(paso + 1)} className="flex items-center gap-1 rounded-full bg-yerba px-4 py-2 text-sm font-semibold text-white hover:bg-yerba-oscuro">
              Siguiente <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={() => {
                a.setTour(null);
                router.push("/");
              }}
              className="rounded-full bg-yerba px-4 py-2 text-sm font-semibold text-white hover:bg-yerba-oscuro"
            >
              Terminar
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
