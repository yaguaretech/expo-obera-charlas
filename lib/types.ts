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

export type Rol = "publico" | "organizacion" | "sala" | "disertante" | "certificado";

export interface DemoState {
  version: number;
  casas: Casa[];
  charlas: Charla[];
  personas: Persona[];
  inscripciones: Inscripcion[];
  seleccion: string[];
  ultimaInscripcion?: { personaId: string; charlaIds: string[] };
  tour: { rol: Rol; paso: number; abierto: boolean } | null;
}
