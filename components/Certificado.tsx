import { Award, Mic, Store } from "lucide-react";
import { diaLargo } from "@/lib/format";
import type { Charla } from "@/lib/types";

/** Diploma A4 apaisado de la Expo. Se escala con el ancho del contenedor (unidades cqw). */
export function Certificado({
  tipo,
  nombre,
  codigo,
  children,
}: {
  tipo: "asistencia" | "disertante" | "expositor";
  nombre: string;
  codigo: string;
  /** Texto debajo del nombre: qué se certifica. */
  children: React.ReactNode;
}) {
  const Icono = { asistencia: Award, disertante: Mic, expositor: Store }[tipo];
  const titulo = { asistencia: "Certificado de asistencia", disertante: "Certificado de disertante", expositor: "Certificado de expositor" }[tipo];
  return (
    <div className="@container relative aspect-[1.414] w-full overflow-hidden rounded-sm border-[10px] border-expo bg-white p-[5%]">
      <div className="absolute inset-3 rounded border border-sol/70" />
      <div className="relative flex h-full flex-col items-center justify-between text-center">
        <div>
          <p className="text-[2.2cqw] font-semibold text-yerba">Expo Agroindustrial Oberá 2027</p>
          <h2 className="mt-[3%] flex items-center justify-center gap-2 font-display text-[4.6cqw] font-semibold">
            <Icono className="h-[4cqw] w-[4cqw] text-sol" /> {titulo}
          </h2>
        </div>
        <div className="max-w-[85%]">
          <p className="text-[2.3cqw] text-gris">Se certifica que</p>
          <p className="my-[2%] font-display text-[5.2cqw] font-semibold text-yerba-oscuro">{nombre}</p>
          <p className="text-[2.3cqw] leading-relaxed text-tinta">{children}</p>
        </div>
        <div className="flex w-full items-end justify-between text-[1.7cqw] text-gris">
          <span className="text-left">
            Código de verificación
            <br />
            <b className="font-mono text-tinta">{codigo}</b>
          </span>
          <span className="border-t border-tinta/40 px-8 pt-1">Comisión organizadora</span>
        </div>
      </div>
    </div>
  );
}

export const codigoCertificado = (id: string, prefijo = "EXPO27") => `${prefijo}-${id.slice(-6).toUpperCase()}`;

/** Qué certifica el diploma del disertante. Si se tomó asistencia, dice cuántas personas estuvieron. */
export function TextoDisertante({ charla: c, casa, presentes }: { charla: Charla; casa?: string; presentes: number }) {
  return (
    <>
      en representación de {c.disertante.institucion}, dictó la charla técnica <b>«{c.titulo}»</b> el {diaLargo(c.dia).toLowerCase()} de 2027, de {c.inicio} a {c.fin} h, en {casa}
      {presentes > 0 ? `, ante ${presentes} ${presentes === 1 ? "persona presente" : "personas presentes"}` : ""}. La organización agradece su aporte a la Expo.
    </>
  );
}

/** Código del certificado de disertante, a partir del token de su enlace (d-c09-eeix → EXPO27-D-C09-EEIX). */
export const codigoDisertante = (token: string) => `EXPO27-${token.toUpperCase()}`;

/** Qué certifica el diploma de expositor. */
export function TextoExpositor({ stand, responsable }: { stand: string; responsable: string }) {
  return (
    <>
      participó como expositora de la Expo Agroindustrial Oberá 2027 con el stand N.º {stand}, los días 10 y 11 de abril de 2027 en Oberá, Misiones. Responsable: {responsable}. La organización agradece su
      presencia.
    </>
  );
}

/** Código del certificado de expositor, a partir del token de su enlace (x-e04-1a2b → EXPO27-X-E04-1A2B). */
export const codigoExpositor = (token: string) => `EXPO27-${token.toUpperCase()}`;
