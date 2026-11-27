// Datos 100% ficticios para la demo. Generados de forma determinística (misma semilla = mismos datos).
import type { Casa, Charla, DemoState, Dia, Inscripcion, Perfil, Persona } from "./types";
import { seSuperponen } from "./format";

export const VERSION_DATOS = 1;

function prng(semilla: number) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CASAS: Casa[] = [
  { id: "suiza", nombre: "Casa Suiza", capacidad: 200 },
  { id: "nordica", nombre: "Casa Nórdica", capacidad: 150 },
  { id: "ucraniana", nombre: "Casa Ucraniana", capacidad: 120 },
];

const SLOTS = [
  ["10:00", "11:00"],
  ["11:00", "12:00"],
  ["15:00", "16:00"],
  ["16:00", "17:00"],
  ["17:00", "18:00"],
  ["18:00", "19:00"],
];

type Base = [titulo: string, tematica: string, disertante: string, institucion: string, popularidad: number];

const CHARLAS_BASE: Base[] = [
  ["Yerba mate: control biológico de plagas", "Yerba mate", "Ing. Agr. Marta Benítez", "INTA", 1.5],
  ["Cosecha mecanizada de yerba mate: costos reales", "Yerba mate", "Lic. Ricardo Kowalczuk", "Cooperativa Agrícola Regional", 1.2],
  ["Secanza y calidad: nuevas tecnologías en el sapecado", "Yerba mate", "Ing. Pablo Schröder", "Fac. de Ingeniería – UNaM", 0.9],
  ["Té misionero: poda y renovación de plantaciones", "Té", "Ing. Agr. Laura Ferreyra", "INTA", 0.8],
  ["Té de especialidad: oportunidades de exportación", "Té", "Lic. Sofía Matsuda", "Consultora AgroNEA", 0.6],
  ["Plantaciones forestales y certificación", "Forestal", "Ing. Ftal. Diego Olivera", "Fac. de Cs. Forestales – UNaM", 1.0],
  ["Sistemas silvopastoriles en el NEA", "Forestal", "Dra. Ana Krause", "INTA", 1.3],
  ["Aserraderos pymes: energía a partir de biomasa", "Forestal", "Ing. Hugo Dos Santos", "Cámara de la Madera (ficticia)", 0.1],
  ["Citricultura: manejo del HLB (greening)", "Citricultura", "Ing. Agr. Raúl Méndez", "INTA", 1.1],
  ["Mandarina temprana: variedades y mercados", "Citricultura", "Lic. Carla Romero", "Consultora AgroNEA", 0.7],
  ["Ganadería de cría en suelos rojos", "Ganadería", "Méd. Vet. Jorge Sosa", "Asociación Ganadera (ficticia)", 1.0],
  ["Pasturas tropicales y suplementación invernal", "Ganadería", "Ing. Agr. Elena Wagner", "INTA", 0.9],
  ["Apicultura y polinización en cultivos regionales", "Apicultura", "Téc. Martín Gauto", "Asociación de Apicultores (ficticia)", 0.8],
  ["Miel de monte: trazabilidad y diferenciación", "Apicultura", "Lic. Paula Stein", "Fac. de Cs. Exactas – UNaM", 0.5],
  ["Bioinsumos: cómo producirlos en la chacra", "Bioinsumos", "Ing. Agr. Nicolás Ayala", "INTA", 1.4],
  ["Suelos rojos: conservación y abonos verdes", "Suelos", "Dr. Federico Zamudio", "Fac. de Cs. Forestales – UNaM", 0.9],
  ["Drones para monitoreo de cultivos", "Tecnología", "Ing. Lucas Brítez", "AgroDrones NEA (ficticia)", 1.6],
  ["Agricultura de precisión para pequeños productores", "Tecnología", "Ing. Valeria Nowak", "Fac. de Ingeniería – UNaM", 1.0],
  ["Agricultura familiar y ferias francas", "Agricultura familiar", "Lic. Graciela Duarte", "Programa provincial (ficticio)", 0.7],
  ["Mandioca: industrialización y almidón", "Agricultura familiar", "Ing. Química Rosa Ibarra", "Fac. de Cs. Exactas – UNaM", 0.1],
  ["Cosecha de agua de lluvia y riego por goteo", "Agua y riego", "Ing. Sebastián Vera", "INTA", 1.1],
  ["Energía solar para establecimientos rurales", "Energía", "Ing. Tomás Lindqvist", "SolarMisiones (ficticia)", 0.9],
  ["Pisos industriales para galpones y secaderos", "Industria", "Arq. Gustavo Pereyra", "Pisos Técnicos SRL (ficticia)", 0.4],
  ["Financiamiento para pymes agroindustriales", "Gestión", "Cdora. Mariela Sánchez", "Banco regional (ficticio)", 0.8],
  ["Cooperativismo: experiencias que funcionan", "Gestión", "Lic. Ernesto Bogado", "Federación de Cooperativas (ficticia)", 0.6],
  ["Tesis: calidad de agua en arroyos de cuenca tealera", "Investigación", "Est. Agustina Ríos y Est. Iván Petrov", "Estudiantes de grado – UNaM", 0.1],
  ["Tesis: aprovechamiento de residuos de yerba mate", "Investigación", "Est. Camila Fernández", "Estudiantes de grado – UNaM", 0.5],
  ["Comercio exterior: certificaciones para el Mercosur", "Gestión", "Lic. Andrés Gómez", "Consultora AgroNEA", 0.7],
];

const NOMBRES = ["Juan", "María", "Carlos", "Ana", "Luis", "Laura", "Jorge", "Sofía", "Pedro", "Lucía", "Diego", "Valentina", "Martín", "Camila", "Pablo", "Florencia", "Nicolás", "Julieta", "Matías", "Rocío", "Gustavo", "Natalia", "Federico", "Gabriela", "Ramón", "Silvia", "Hernán", "Carolina", "Iván", "Daniela", "Tomás", "Agustina", "Facundo", "Milagros", "Rodrigo", "Belén", "Oscar", "Romina", "Sergio", "Andrea"];
const APELLIDOS = ["González", "Benítez", "Kowalski", "Schmidt", "Ferreira", "Da Silva", "Romero", "Sosa", "Fernández", "Krause", "Olivera", "Duarte", "Wagner", "Gauto", "Ayala", "Petrov", "Nowak", "Ríos", "Méndez", "Brítez", "Zamudio", "Dos Santos", "Ibarra", "Bogado", "Matsuda", "Lindqvist", "Szychowski", "Prokopchuk", "Müller", "Acosta", "Vera", "Giménez", "Kraus", "Stein", "Cabrera", "Torres"];
const LOCALIDADES: [string, string, number][] = [
  ["Oberá", "Argentina", 40],
  ["Posadas", "Argentina", 14],
  ["Leandro N. Alem", "Argentina", 7],
  ["Campo Viera", "Argentina", 6],
  ["Aristóbulo del Valle", "Argentina", 5],
  ["Apóstoles", "Argentina", 5],
  ["Eldorado", "Argentina", 4],
  ["Campo Grande", "Argentina", 4],
  ["Encarnación", "Paraguay", 5],
  ["Santo Ângelo", "Brasil", 3],
  ["Corrientes", "Argentina", 3],
];
const PERFILES: [Perfil, number][] = [
  ["Estudiante", 34],
  ["Productor/a", 24],
  ["Profesional", 16],
  ["Técnico/a", 10],
  ["Docente", 8],
  ["Empresa", 6],
  ["Otro", 2],
];
const INSTITUCIONES = ["UNaM", "Escuela Agrotécnica", "Cooperativa local", "Particular", "INTA", "Municipalidad", "Empresa familiar", "Instituto terciario"];

function elegirPonderado<T>(r: () => number, items: [T, number][]): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let x = r() * total;
  for (const [item, w] of items) {
    x -= w;
    if (x <= 0) return item;
  }
  return items[items.length - 1][0];
}

function sinTildes(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "");
}

export function generarDatos(): DemoState {
  const r = prng(20270410);

  // Ubicar las 28 charlas: 14 por día, en 6 franjas x 3 casas.
  const posiciones: { dia: Dia; slot: number; casaId: string }[] = [];
  (["2027-04-10", "2027-04-11"] as Dia[]).forEach((dia) => {
    const delDia = SLOTS.flatMap((_, slot) => CASAS.map((c) => ({ dia, slot, casaId: c.id })));
    for (let i = delDia.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [delDia[i], delDia[j]] = [delDia[j], delDia[i]];
    }
    posiciones.push(...delDia.slice(0, 14));
  });

  const charlas: Charla[] = CHARLAS_BASE.map(([titulo, tematica, disertante, institucion], i) => {
    const p = posiciones[i];
    const [inicio, fin] = SLOTS[p.slot];
    const id = `c${String(i + 1).padStart(2, "0")}`;
    const nombreLimpio = disertante.replace(/^(Ing\.|Agr\.|Lic\.|Dr\.|Dra\.|Méd\.|Vet\.|Téc\.|Arq\.|Cdora\.|Est\.|Ftal\.|Química|\s)+/g, "");
    const [n, a] = nombreLimpio.split(" ");
    return {
      id,
      titulo,
      tematica,
      descripcion: `Charla técnica sobre ${titulo.toLowerCase()}. Pensada para productores, técnicos y estudiantes: experiencias de campo, resultados y espacio para preguntas.`,
      dia: p.dia,
      inicio,
      fin,
      casaId: p.casaId,
      disertante: { nombre: disertante, institucion, email: `${sinTildes(n ?? "dis")}.${sinTildes(a ?? "ertante")}@ejemplo.com` },
      token: `d-${id}-${Math.floor(r() * 1e6).toString(36)}`,
    };
  });

  const popularidad = CHARLAS_BASE.map(([, , , , p]) => p * (0.8 + r() * 0.4));

  const personas: Persona[] = [];
  const inscripciones: Inscripcion[] = [];
  const emails = new Set<string>();
  const inicioCampania = new Date("2027-03-10T09:00:00-03:00").getTime();
  const DIA_MS = 86_400_000;

  for (let i = 0; i < 520; i++) {
    const nombre = NOMBRES[Math.floor(r() * NOMBRES.length)];
    const apellido = APELLIDOS[Math.floor(r() * APELLIDOS.length)];
    let email = `${sinTildes(nombre)}.${sinTildes(apellido)}@ejemplo.com`;
    let k = 2;
    while (emails.has(email)) email = `${sinTildes(nombre)}.${sinTildes(apellido)}${k++}@ejemplo.com`;
    emails.add(email);

    const [localidad, pais] = elegirPonderado(r, LOCALIDADES.map(([l, p, w]) => [[l, p] as [string, string], w]));
    const perfil = elegirPonderado(r, PERFILES);
    // Pico de inscripciones en los primeros días de la campaña.
    const creada = new Date(inicioCampania + Math.floor(Math.pow(r(), 2.2) * 18) * DIA_MS + Math.floor(r() * 12) * 3_600_000);

    const persona: Persona = {
      id: `p${i + 1}`,
      nombre,
      apellido,
      email,
      telefono: pais === "Argentina" ? `3755 4${Math.floor(10000 + r() * 89999)}` : pais === "Paraguay" ? `+595 98 ${Math.floor(100000 + r() * 899999)}` : `+55 55 9${Math.floor(1000000 + r() * 8999999)}`,
      localidad,
      pais,
      institucion: perfil === "Estudiante" ? "UNaM" : INSTITUCIONES[Math.floor(r() * INSTITUCIONES.length)],
      perfil,
      consentimiento: r() < 0.72,
      creadaEn: creada.toISOString(),
    };
    personas.push(persona);

    const cantidad = elegirPonderado(r, [
      [1, 35],
      [2, 35],
      [3, 20],
      [4, 10],
    ]);
    const elegidas: Charla[] = [];
    let intentos = 0;
    while (elegidas.length < cantidad && intentos < 40) {
      intentos++;
      const c = elegirPonderado(r, charlas.map((ch, idx) => [ch, popularidad[idx]] as [Charla, number]));
      if (elegidas.some((e) => e.id === c.id || seSuperponen(e, c))) continue;
      elegidas.push(c);
    }
    elegidas.forEach((c, j) => {
      inscripciones.push({
        id: `i${inscripciones.length + 1}`,
        personaId: persona.id,
        charlaId: c.id,
        estado: r() < 0.04 ? "cancelada" : "confirmada",
        origen: "web",
        creadaEn: new Date(creada.getTime() + j * 1000).toISOString(),
      });
    });
  }

  // Para mostrar asistencia: las charlas del sábado a la mañana ya tienen presentes cargados.
  const conAsistencia = new Set(charlas.filter((c) => c.dia === "2027-04-10" && c.inicio < "12:00").map((c) => c.id));
  inscripciones.forEach((ins) => {
    if (ins.estado === "confirmada" && conAsistencia.has(ins.charlaId) && r() < 0.68) {
      const c = charlas.find((x) => x.id === ins.charlaId)!;
      const llegada = new Date(`${c.dia}T${c.inicio}:00-03:00`).getTime() - Math.floor(r() * 15) * 60_000;
      ins.presenteEn = new Date(llegada).toISOString();
      ins.presentePor = r() < 0.5 ? "Recepción 1" : "Recepción 2";
    }
  });

  return {
    version: VERSION_DATOS,
    casas: CASAS,
    charlas,
    personas,
    inscripciones,
    seleccion: [],
    tour: null,
  };
}
