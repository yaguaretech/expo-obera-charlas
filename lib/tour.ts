import type { Rol } from "./types";

export interface Paso {
  titulo: string;
  texto: string;
  href: string;
}

export const ROLES: { id: Rol; nombre: string; resumen: string; inicio: string }[] = [
  { id: "publico", nombre: "Público", resumen: "Ver la grilla, inscribirse a varias charlas de una vez y gestionar las inscripciones.", inicio: "/charlas/" },
  { id: "organizacion", nombre: "Organización", resumen: "Tablero en vivo, lista de cada charla en un clic, carga de la grilla.", inicio: "/admin/" },
  { id: "sala", nombre: "Recepción de sala", resumen: "Marcar presentes desde la notebook y anotar a quien llega sin inscripción.", inicio: "/sala/" },
  { id: "disertante", nombre: "Disertante", resumen: "Enlace privado para ver cuántos inscriptos tiene su charla.", inicio: "/disertante/" },
  { id: "certificado", nombre: "Certificado (visión)", resumen: "Certificado digital de asistencia, solo para quienes estuvieron.", inicio: "/admin/certificados/" },
];

export const PASOS: Record<Rol, Paso[]> = {
  publico: [
    { titulo: "Mirá la grilla", texto: "Cambiá entre sábado y domingo y filtrá por casa o por temática. Así vería la página quien entra desde la web de la Expo.", href: "/charlas/" },
    { titulo: "Elegí varias charlas", texto: "Tocá «Agregar» en 2 o 3 charlas. Probá elegir dos en el mismo horario: el sistema te avisa, pero no te bloquea.", href: "/charlas/" },
    { titulo: "Tus datos, una sola vez", texto: "Con el botón «Inscribirme» completás un único formulario para todas. Escribí tu nombre todo en minúsculas o mayúsculas: el sistema lo corrige solo.", href: "/inscripcion/" },
    { titulo: "Confirmación", texto: "Ves el resumen y el email que le llegaría a la persona, con el enlace para gestionar sus inscripciones.", href: "/inscripcion/confirmada/" },
    { titulo: "Mis inscripciones", texto: "Ingresá el mismo email que usaste. Sin contraseña: llega un enlace al correo (acá simulado). Probá cancelar una charla.", href: "/mis-inscripciones/" },
  ],
  organizacion: [
    { titulo: "El tablero", texto: "Inscriptos por charla en tiempo real. Las que tienen pocos interesados aparecen marcadas «a reforzar» para empujarlas en la difusión.", href: "/admin/" },
    { titulo: "La lista de una charla", texto: "Entrá a cualquier charla: tenés la lista lista para exportar a Excel o imprimir con columna de firma. Se acabó filtrar a mano.", href: "/admin/charlas/detalle/?id=c11" },
    { titulo: "Cargar o editar charlas", texto: "Podés crear o corregir una charla (horario, casa, disertante). Si chocan casa y horario, el sistema avisa.", href: "/admin/charlas/" },
    { titulo: "Importar la grilla", texto: "A fin de febrero, la grilla se carga desde una planilla Excel en minutos, con revisión de errores antes de importar.", href: "/admin/importar/" },
  ],
  sala: [
    { titulo: "Elegí tu sala y charla", texto: "Cada recepcionista abre la charla que le toca en su notebook.", href: "/sala/" },
    { titulo: "Marcá presentes", texto: "Buscá por nombre, apellido o email y tocá «Presente». Tip: abrí esta misma página en otra ventana y vas a ver que lo que marca una recepcionista aparece en la otra al instante.", href: "/sala/charla/?id=c09" },
    { titulo: "Alguien sin inscripción", texto: "Con «Anotar a alguien nuevo» lo das de alta en segundos (nombre, apellido y email) y queda presente. Si ya existía, no se duplica.", href: "/sala/charla/?id=c09" },
  ],
  disertante: [
    { titulo: "El enlace del disertante", texto: "Cada disertante recibe un enlace privado, solo de lectura, con el contador y la lista de inscriptos. Deja de pedírsela a la organización.", href: "/disertante/" },
  ],
  certificado: [
    { titulo: "Certificado de asistencia", texto: "Después de la Expo, con un clic se envía el certificado digital solo a quienes se marcaron presentes. Pendiente: ¿lo quieren para esta edición?", href: "/admin/certificados/" },
  ],
};
