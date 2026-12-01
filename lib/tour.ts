import type { Sprite } from "./elenco";
import type { Rol } from "./types";

export interface Paso {
  titulo: string;
  texto: string;
  href: string;
  /** Pose del jaguar en el cuadro del recorrido: representa lo que se hace en ese paso. */
  pose: Sprite;
}

export const ROLES: { id: Rol; nombre: string; resumen: string; inicio: string; personaje: Sprite; quien: string }[] = [
  { id: "publico", nombre: "Público", resumen: "Ver la grilla, inscribirse a varias charlas de una vez y gestionar las inscripciones.", inicio: "/charlas/", personaje: "tucan-celular", quien: "El tucán se anota desde el celular" },
  { id: "organizacion", nombre: "Organización", resumen: "Tablero en vivo, lista de cada charla en un clic, carga de la grilla.", inicio: "/admin/", personaje: "jefe-contento", quien: "El jefe mira el tablero" },
  { id: "sala", nombre: "Recepción de sala", resumen: "Marcar presentes desde la notebook y anotar a quien llega sin inscripción.", inicio: "/sala/", personaje: "marta-celular", quien: "Marta recibe en la puerta" },
  { id: "disertante", nombre: "Disertante", resumen: "Enlace privado con los inscriptos de su charla y su certificado.", inicio: "/disertante/", personaje: "cocodrilo-microfono", quien: "El cocodrilo da la charla" },
  { id: "certificado", nombre: "Certificado (visión)", resumen: "Certificados digitales para quienes estuvieron y para cada disertante.", inicio: "/admin/certificados/", personaje: "puercoespin-certificado", quien: "El puercoespín recibe su certificado" },
  { id: "expositor", nombre: "Expositores (bonus)", resumen: "Después de la Expo: cada empresa con stand revisa sus datos y descarga su certificado. No cambia nada de la inscripción.", inicio: "/admin/expositores/importar/", personaje: "coati-stand", quien: "El coatí atiende su stand" },
];

export const PASOS: Record<Rol, Paso[]> = {
  publico: [
    { titulo: "Mirá la grilla", texto: "Cambiá entre sábado y domingo y filtrá por casa o por temática. Así vería la página quien entra desde la web de la Expo.", href: "/charlas/", pose: "jaguar-apunta" },
    { titulo: "Elegí varias charlas", texto: "Tocá «Agregar» en 2 o 3 charlas. Probá elegir dos en el mismo horario: el sistema te avisa, pero no te bloquea.", href: "/charlas/", pose: "jaguar-piensa" },
    { titulo: "Tus datos, una sola vez", texto: "Con el botón «Inscribirme» completás un único formulario para todas. Escribí tu nombre todo en minúsculas o mayúsculas: el sistema lo corrige solo.", href: "/inscripcion/", pose: "jaguar-sentado" },
    { titulo: "Confirmación", texto: "Ves el resumen y el email que le llegaría a la persona, con el enlace para gestionar sus inscripciones.", href: "/inscripcion/confirmada/", pose: "jaguar-pulgar" },
    { titulo: "Mis inscripciones", texto: "Ingresá el mismo email que usaste. Sin contraseña: llega un enlace al correo (acá simulado). Probá cancelar una charla.", href: "/mis-inscripciones/", pose: "jaguar-saluda" },
  ],
  organizacion: [
    { titulo: "El tablero", texto: "Inscriptos por charla en tiempo real. Las que tienen pocos interesados aparecen marcadas «a reforzar» para empujarlas en la difusión.", href: "/admin/", pose: "jaguar-apunta" },
    { titulo: "La lista de una charla", texto: "Entrá a cualquier charla: tenés la lista lista para exportar a Excel o imprimir con columna de firma. Se acabó filtrar a mano.", href: "/admin/charlas/detalle/?id=c11", pose: "jaguar-lista" },
    { titulo: "Cargar o editar charlas", texto: "Podés crear o corregir una charla (horario, casa, disertante). Si chocan casa y horario, el sistema avisa.", href: "/admin/charlas/", pose: "jaguar-piensa" },
    { titulo: "Importar la grilla", texto: "A fin de febrero, la grilla se carga desde una planilla Excel en minutos, con revisión de errores antes de importar.", href: "/admin/importar/", pose: "jaguar-celebra" },
  ],
  sala: [
    { titulo: "Elegí tu sala y charla", texto: "Cada recepcionista abre la charla que le toca en su notebook.", href: "/sala/", pose: "jaguar-camina" },
    { titulo: "Marcá presentes", texto: "Buscá por nombre, apellido o email y tocá «Presente». Tip: abrí esta misma página en otra ventana y vas a ver que lo que marca una recepcionista aparece en la otra al instante.", href: "/sala/charla/?id=c09", pose: "jaguar-apunta" },
    { titulo: "Alguien sin inscripción", texto: "Con «Anotar a alguien nuevo» lo das de alta en segundos (nombre, apellido y email) y queda presente. Si ya existía, no se duplica.", href: "/sala/charla/?id=c09", pose: "jaguar-sorprendido" },
  ],
  disertante: [
    { titulo: "El enlace del disertante", texto: "Cada disertante recibe un enlace privado, solo de lectura, con el contador y la lista de inscriptos. Deja de pedírsela a la organización. Elegí uno de la lista.", href: "/disertante/", pose: "jaguar-saluda" },
    { titulo: "Su certificado", texto: "En su página, debajo del contador, el disertante descarga su certificado en PDF. Si se tomó asistencia en la sala, dice ante cuántas personas dio la charla.", href: "/disertante/?t=d-c09-eeix", pose: "jaguar-pulgar" },
  ],
  certificado: [
    { titulo: "Certificado de asistencia", texto: "Después de la Expo, con un clic se envía el certificado digital solo a quienes se marcaron presentes.", href: "/admin/certificados/", pose: "jaguar-celebra" },
    { titulo: "Certificado para disertantes", texto: "En la pestaña «Disertantes», cada uno tiene su certificado por haber dado la charla, y se envían todos juntos. Pendiente: ¿los quieren para esta edición?", href: "/admin/certificados/?tipo=disertantes", pose: "jaguar-pulgar" },
  ],
  expositor: [
    { titulo: "La lista de stands", texto: "Es un extra para después de la Expo. La organización sube la planilla de stands pagados, tal como la tiene hoy. El cobro de los stands sigue como está: esto solo usa la lista.", href: "/admin/expositores/importar/", pose: "jaguar-lista" },
    { titulo: "El enlace de cada empresa", texto: "Cada empresa recibe por email un enlace propio, sin contraseña. Acá las listamos para que elijas una. Probá con «drones del nea», que vino mal escrita.", href: "/expositor/", pose: "jaguar-saluda" },
    { titulo: "Revisa sus datos", texto: "La empresa corrige su razón social y el nombre del responsable, tal como quiere que salgan en el certificado. Así la organización no tiene que corregirlos a mano.", href: "/expositor/?t=x-e06-efew", pose: "jaguar-piensa" },
    { titulo: "Descarga su certificado", texto: "Con los datos confirmados, descarga el certificado de expositor en PDF cuando quiera. Nadie tiene que mandarlo uno por uno.", href: "/expositor/?t=x-e06-efew", pose: "jaguar-pulgar" },
    { titulo: "Quién descargó y quién falta", texto: "La organización ve qué empresas ya lo descargaron, cuáles corrigieron datos y a cuáles les falta. Con un botón les manda un recordatorio a las que faltan.", href: "/admin/expositores/", pose: "jaguar-apunta" },
  ],
};
