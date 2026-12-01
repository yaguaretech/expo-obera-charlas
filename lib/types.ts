export type Dia = "2027-04-10" | "2027-04-11";

export interface Casa {
  id: string;
  nombre: string;
  capacidad: number;
}

export interface Disertante {
  nombre: string;
  institucion: string;
  email: string;
}

export interface Charla {
  id: string;
  titulo: string;
  descripcion: string;
  tematica: string;
  dia: Dia;
  inicio: string; // "HH:MM"
  fin: string;
  casaId: string;
  disertante: Disertante;
  token: string; // enlace privado del disertante
}

export type Perfil =
  | "Estudiante"
  | "Productor/a"
  | "Profesional"
  | "Docente"
  | "Técnico/a"
  | "Empresa"
  | "Otro";

export interface Persona {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  localidad: string;
  pais: string;
  institucion: string;
  perfil: Perfil;
  consentimiento: boolean;
  creadaEn: string;
}

export interface Inscripcion {
  id: string;
  personaId: string;
  charlaId: string;
  estado: "confirmada" | "cancelada";
  origen: "web" | "sala";
  creadaEn: string;
  presenteEn?: string;
  presentePor?: string;
}

export interface DatosPersona {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  localidad: string;
  pais: string;
  institucion: string;
  perfil: Perfil;
  consentimiento: boolean;
}

/** Empresa con stand en la Expo (distinto de quien da una charla). Viene de la lista de stands pagados. */
export interface Expositor {
  id: string;
  razonSocial: string;
  responsable: string;
  email: string;
  stand: string;
  rubro: string;
  token: string; // enlace privado de la empresa
  revisadoEn?: string; // confirmó o corrigió sus datos
  corregido?: boolean; // cambió algo respecto de la lista importada
  validadoEn?: string; // la organización aprobó los datos: recién ahí se emite el certificado
  descargadoEn?: string; // descargó su certificado
}

export type ZonaStand = "internos" | "zona1" | "zona2" | "zona3";
export type Categoria = "A" | "B" | "C" | "D" | "E" | "F" | "G";

/** Datos de quien reserva un stand (todavía no pagó). */
export interface Reserva {
  empresa: string;
  responsable: string;
  email: string;
  telefono: string;
  rubro: string;
  creadaEn: string;
}

/** Un stand del plano. La ubicación y la categoría salen del catálogo (lib/plano.ts). */
export interface Stand {
  id: string;
  zona: ZonaStand;
  categoria: Categoria;
  estado: "libre" | "reservado" | "ocupado";
  precio?: number; // precio especial; si no, el de su categoría
  reserva?: Reserva;
  expositorId?: string; // empresa que lo ocupa (ya pagó)
  ocupadoEn?: string;
}

export type Rol = "publico" | "organizacion" | "sala" | "disertante" | "certificado" | "expositor";

export interface DemoState {
  version: number;
  casas: Casa[];
  charlas: Charla[];
  personas: Persona[];
  inscripciones: Inscripcion[];
  expositores: Expositor[];
  stands: Stand[];
  precios: Record<ZonaStand, Partial<Record<Categoria, number>>>;
  seleccion: string[];
  ultimaInscripcion?: { personaId: string; charlaIds: string[] };
  tour: { rol: Rol; paso: number; abierto: boolean } | null;
}
