"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { generarDatos, VERSION_DATOS } from "./seed";
import { normalizarEmail, normalizarNombre } from "./format";
import type { Categoria, Charla, DatosPersona, DemoState, Expositor, Inscripcion, Persona, Reserva, Rol, Stand, ZonaStand } from "./types";

const CLAVE = "expo-charlas-demo";

function nuevoId(prefijo: string) {
  return `${prefijo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// El recorrido guiado es de cada pestaña (sessionStorage): si se compartiera entre pestañas,
// dos ventanas en páginas distintas se pisarían el paso y el panel titilaría.
const CLAVE_TOUR = "expo-charlas-demo-tour";

function leerTour(): DemoState["tour"] {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_TOUR) ?? "null");
  } catch {
    return null;
  }
}

/** Lo que se comparte entre pestañas: todo menos el recorrido. */
function compartido(s: DemoState): string {
  return JSON.stringify({ ...s, tour: null });
}

function cargar(): DemoState {
  const tour = leerTour();
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const s = JSON.parse(crudo) as DemoState;
      if (s.version === VERSION_DATOS) return { ...s, tour };
    }
  } catch {}
  return { ...generarDatos(), tour };
}

function limpiarDatos(d: DatosPersona): DatosPersona {
  return {
    ...d,
    nombre: normalizarNombre(d.nombre),
    apellido: normalizarNombre(d.apellido),
    email: normalizarEmail(d.email),
    localidad: normalizarNombre(d.localidad),
    institucion: d.institucion.trim(),
    telefono: d.telefono.trim(),
  };
}

interface Acciones {
  toggleSeleccion: (charlaId: string) => void;
  limpiarSeleccion: () => void;
  inscribir: (datos: DatosPersona, charlaIds: string[]) => string;
  cancelarInscripcion: (id: string) => void;
  marcarPresente: (inscripcionId: string, por: string) => void;
  desmarcarPresente: (inscripcionId: string) => void;
  altaEnSala: (charlaId: string, datos: Pick<DatosPersona, "nombre" | "apellido" | "email">, por: string) => "nueva" | "existente" | "ya-presente";
  guardarCharla: (c: Charla) => void;
  importarCharlas: (cs: Omit<Charla, "id" | "token">[]) => number;
  importarExpositores: (es: Omit<Expositor, "id" | "token">[]) => { nuevas: number; actualizadas: number };
  revisarExpositor: (id: string, datos: Pick<Expositor, "razonSocial" | "responsable">) => void;
  descargarCertificadoExpositor: (id: string) => void;
  validarExpositores: (ids: string[]) => void;
  quitarValidacion: (id: string) => void;
  reservarStand: (id: string, r: Omit<Reserva, "creadaEn">) => void;
  cancelarReserva: (id: string) => void;
  confirmarStand: (id: string) => void;
  liberarStand: (id: string) => void;
  precioStand: (id: string, precio: number | undefined) => void;
  precioCategoria: (zona: ZonaStand, cat: Categoria, precio: number) => void;
  setTour: (t: DemoState["tour"]) => void;
  iniciarTour: (rol: Rol) => void;
  reiniciar: () => void;
}

interface Ctx {
  s: DemoState;
  a: Acciones;
  personaPorId: Map<string, Persona>;
  activasPorCharla: Map<string, Inscripcion[]>;
}

const StoreCtx = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<DemoState | null>(null);
  const ultimoEscrito = useRef<string>("");

  useEffect(() => {
    setS(cargar());
    // Sincronización entre pestañas: simula a las 2 recepcionistas viendo la misma lista en vivo.
    const onStorage = (e: StorageEvent) => {
      if (e.key === CLAVE && e.newValue && e.newValue !== ultimoEscrito.current) {
        ultimoEscrito.current = e.newValue;
        const otro = JSON.parse(e.newValue) as DemoState;
        setS((prev) => ({ ...otro, tour: prev?.tour ?? null }));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!s) return;
    const json = compartido(s);
    if (json !== ultimoEscrito.current) {
      ultimoEscrito.current = json;
      localStorage.setItem(CLAVE, json);
    }
    sessionStorage.setItem(CLAVE_TOUR, JSON.stringify(s.tour));
  }, [s]);

  const ref = useRef<DemoState | null>(null);
  ref.current = s;

  // Actualización síncrona: las acciones pueden devolver resultados calculados sobre el estado nuevo.
  const actualizar = useCallback((fn: (prev: DemoState) => DemoState) => {
    if (!ref.current) return;
    const next = fn(ref.current);
    ref.current = next;
    setS(next);
  }, []);

  const cambiarStand = useCallback(
    (id: string, fn: (st: Stand) => Stand) => actualizar((p) => ({ ...p, stands: p.stands.map((x) => (x.id === id ? fn(x) : x)) })),
    [actualizar],
  );

  const a: Acciones = useMemo(
    () => ({
      toggleSeleccion: (id) =>
        actualizar((p) => ({ ...p, seleccion: p.seleccion.includes(id) ? p.seleccion.filter((x) => x !== id) : [...p.seleccion, id] })),
      limpiarSeleccion: () => actualizar((p) => ({ ...p, seleccion: [] })),
      inscribir: (datosCrudos, charlaIds) => {
        const datos = limpiarDatos(datosCrudos);
        let personaId = "";
        actualizar((p) => {
          const ahora = new Date().toISOString();
          const existente = p.personas.find((x) => x.email === datos.email);
          personaId = existente?.id ?? nuevoId("p");
          const personas = existente
            ? p.personas.map((x) => (x.id === existente.id ? { ...x, ...datos } : x))
            : [...p.personas, { id: personaId, ...datos, creadaEn: ahora }];
          const inscripciones = [...p.inscripciones];
          charlaIds.forEach((charlaId) => {
            const previa = inscripciones.findIndex((i) => i.personaId === personaId && i.charlaId === charlaId);
            if (previa >= 0) inscripciones[previa] = { ...inscripciones[previa], estado: "confirmada" };
            else inscripciones.push({ id: nuevoId("i"), personaId, charlaId, estado: "confirmada", origen: "web", creadaEn: ahora });
          });
          return { ...p, personas, inscripciones, seleccion: [], ultimaInscripcion: { personaId, charlaIds } };
        });
        return personaId;
      },
      cancelarInscripcion: (id) =>
        actualizar((p) => ({ ...p, inscripciones: p.inscripciones.map((i) => (i.id === id ? { ...i, estado: "cancelada" } : i)) })),
      marcarPresente: (id, por) =>
        actualizar((p) => ({
          ...p,
          inscripciones: p.inscripciones.map((i) => (i.id === id && !i.presenteEn ? { ...i, presenteEn: new Date().toISOString(), presentePor: por } : i)),
        })),
      desmarcarPresente: (id) =>
        actualizar((p) => ({
          ...p,
          inscripciones: p.inscripciones.map((i) => (i.id === id ? { ...i, presenteEn: undefined, presentePor: undefined } : i)),
        })),
      altaEnSala: (charlaId, crudos, por) => {
        let resultado: "nueva" | "existente" | "ya-presente" = "nueva";
        const email = normalizarEmail(crudos.email);
        actualizar((p) => {
          const ahora = new Date().toISOString();
          let persona = p.personas.find((x) => x.email === email);
          let personas = p.personas;
          if (!persona) {
            persona = {
              id: nuevoId("p"),
              nombre: normalizarNombre(crudos.nombre),
              apellido: normalizarNombre(crudos.apellido),
              email,
              telefono: "",
              localidad: "",
              pais: "Argentina",
              institucion: "",
              perfil: "Otro",
              consentimiento: false,
              creadaEn: ahora,
            };
            personas = [...personas, persona];
          } else resultado = "existente";
          const pid = persona.id;
          const previa = p.inscripciones.find((i) => i.personaId === pid && i.charlaId === charlaId);
          let inscripciones: Inscripcion[];
          if (previa) {
            if (previa.presenteEn && previa.estado === "confirmada") resultado = "ya-presente";
            inscripciones = p.inscripciones.map((i) =>
              i.id === previa.id ? { ...i, estado: "confirmada", presenteEn: i.presenteEn ?? ahora, presentePor: i.presentePor ?? por } : i,
            );
          } else {
            inscripciones = [
              ...p.inscripciones,
              { id: nuevoId("i"), personaId: pid, charlaId, estado: "confirmada", origen: "sala", creadaEn: ahora, presenteEn: ahora, presentePor: por },
            ];
          }
          return { ...p, personas, inscripciones };
        });
        return resultado;
      },
      guardarCharla: (c) =>
        actualizar((p) => ({
          ...p,
          charlas: p.charlas.some((x) => x.id === c.id) ? p.charlas.map((x) => (x.id === c.id ? c : x)) : [...p.charlas, c],
        })),
      importarCharlas: (cs) => {
        actualizar((p) => ({
          ...p,
          charlas: [
            ...p.charlas,
            ...cs.map((c) => {
              const id = nuevoId("c");
              return { ...c, id, token: `d-${id}` };
            }),
          ],
        }));
        return cs.length;
      },
      importarExpositores: (es) => {
        let nuevas = 0;
        let actualizadas = 0;
        actualizar((p) => {
          const expositores = [...p.expositores];
          es.forEach((e) => {
            // Misma empresa = mismo email: se actualiza en vez de duplicarse.
            const previa = expositores.findIndex((x) => x.email === e.email);
            if (previa >= 0) {
              expositores[previa] = { ...expositores[previa], stand: e.stand, rubro: e.rubro };
              actualizadas++;
            } else {
              const id = nuevoId("e");
              expositores.push({ ...e, id, token: `x-${id}` });
              nuevas++;
            }
          });
          // Cada stand de la planilla queda ocupado en el mapa por su empresa.
          const porStand = new Map(expositores.map((x) => [x.stand, x.id]));
          const stands = p.stands.map((st) => {
            const exp = porStand.get(st.id);
            return exp && st.expositorId !== exp ? { ...st, estado: "ocupado" as const, expositorId: exp, reserva: undefined, ocupadoEn: new Date().toISOString() } : st;
          });
          return { ...p, expositores, stands };
        });
        return { nuevas, actualizadas };
      },
      revisarExpositor: (id, d) =>
        actualizar((p) => ({
          ...p,
          expositores: p.expositores.map((x) =>
            x.id === id
              ? {
                  ...x,
                  razonSocial: d.razonSocial.trim().replace(/\s+/g, " "),
                  responsable: normalizarNombre(d.responsable),
                  corregido: x.corregido || d.razonSocial.trim() !== x.razonSocial || normalizarNombre(d.responsable) !== x.responsable,
                  revisadoEn: new Date().toISOString(),
                  // Si cambió algo después de validado, la organización tiene que volver a validarlo.
                  validadoEn:
                    d.razonSocial.trim().replace(/\s+/g, " ") === x.razonSocial && normalizarNombre(d.responsable) === x.responsable ? x.validadoEn : undefined,
                }
              : x,
          ),
        })),
      descargarCertificadoExpositor: (id) =>
        actualizar((p) => ({
          ...p,
          expositores: p.expositores.map((x) => (x.id === id ? { ...x, descargadoEn: x.descargadoEn ?? new Date().toISOString() } : x)),
        })),
      validarExpositores: (ids) => {
        const ahora = new Date().toISOString();
        actualizar((p) => ({ ...p, expositores: p.expositores.map((x) => (ids.includes(x.id) && !x.validadoEn ? { ...x, validadoEn: ahora } : x)) }));
      },
      quitarValidacion: (id) => actualizar((p) => ({ ...p, expositores: p.expositores.map((x) => (x.id === id ? { ...x, validadoEn: undefined } : x)) })),
      reservarStand: (id, r) =>
        cambiarStand(id, (st) => ({
          ...st,
          estado: "reservado",
          reserva: { ...r, empresa: r.empresa.trim(), responsable: normalizarNombre(r.responsable), email: normalizarEmail(r.email), creadaEn: new Date().toISOString() },
        })),
      cancelarReserva: (id) => cambiarStand(id, (st) => ({ ...st, estado: "libre", reserva: undefined })),
      confirmarStand: (id) =>
        actualizar((p) => {
          const st = p.stands.find((x) => x.id === id);
          if (!st?.reserva) return p;
          const r = st.reserva;
          // La empresa pasa a la lista de expositores (para su certificado). Si ya estaba por otro stand, no se duplica.
          const previa = p.expositores.find((x) => x.email === r.email);
          const expId = previa?.id ?? nuevoId("e");
          const expositores = previa
            ? p.expositores
            : [...p.expositores, { id: expId, token: `x-${expId}`, razonSocial: r.empresa, responsable: r.responsable, email: r.email, rubro: r.rubro, stand: id }];
          return {
            ...p,
            expositores,
            stands: p.stands.map((x) => (x.id === id ? { ...x, estado: "ocupado", expositorId: expId, reserva: undefined, ocupadoEn: new Date().toISOString() } : x)),
          };
        }),
      liberarStand: (id) =>
        actualizar((p) => {
          const st = p.stands.find((x) => x.id === id);
          const exp = st?.expositorId;
          const otroStand = exp && p.stands.some((x) => x.id !== id && x.expositorId === exp);
          return {
            ...p,
            // Si la empresa no tiene otro stand, deja de estar en la lista de certificados.
            expositores: exp && !otroStand ? p.expositores.filter((x) => x.id !== exp) : p.expositores,
            stands: p.stands.map((x) => (x.id === id ? { ...x, estado: "libre", expositorId: undefined, reserva: undefined, ocupadoEn: undefined } : x)),
          };
        }),
      precioStand: (id, precio) => cambiarStand(id, (st) => ({ ...st, precio })),
      precioCategoria: (zona, cat, precio) => actualizar((p) => ({ ...p, precios: { ...p.precios, [zona]: { ...p.precios[zona], [cat]: precio } } })),
      setTour: (t) => actualizar((p) => ({ ...p, tour: t })),
      iniciarTour: (rol) => actualizar((p) => ({ ...p, tour: { rol, paso: 0, abierto: true } })),
      reiniciar: () => {
        localStorage.removeItem(CLAVE);
        ultimoEscrito.current = "";
        const nuevo = generarDatos();
        ref.current = nuevo;
        setS(nuevo);
      },
    }),
    [actualizar, cambiarStand],
  );

  const derivados = useMemo(() => {
    const personaPorId = new Map<string, Persona>();
    const activasPorCharla = new Map<string, Inscripcion[]>();
    if (s) {
      s.personas.forEach((p) => personaPorId.set(p.id, p));
      s.charlas.forEach((c) => activasPorCharla.set(c.id, []));
      s.inscripciones.forEach((i) => {
        if (i.estado === "confirmada") activasPorCharla.get(i.charlaId)?.push(i);
      });
    }
    return { personaPorId, activasPorCharla };
  }, [s]);

  if (!s) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gris">
        <span className="animate-pulse">Cargando demo…</span>
      </div>
    );
  }

  return <StoreCtx.Provider value={{ s, a, ...derivados }}>{children}</StoreCtx.Provider>;
}

export function useDemo() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useDemo fuera de DemoProvider");
  return ctx;
}

export function useCasa(id: string) {
  const { s } = useDemo();
  return s.casas.find((c) => c.id === id);
}

/** Precio de un stand: el especial si tiene, si no el de su categoría en su zona. */
export function precioDe(st: Stand, precios: DemoState["precios"]) {
  return st.precio ?? precios[st.zona][st.categoria] ?? 0;
}
