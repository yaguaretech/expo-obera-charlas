// Elenco pixel-art de Yaguaretech (ver skill yaguaretech-demo-guiada).
// El jaguar es la voz de la marca y guía los recorridos; el resto representa
// a los roles del sistema. Sprites en /public/elenco, 360 px de alto.

export type Sprite =
  | "jaguar-apunta"
  | "jaguar-pulgar"
  | "jaguar-saluda"
  | "jaguar-senala"
  | "jaguar-piensa"
  | "jaguar-sorprendido"
  | "jaguar-sentado"
  | "jaguar-camina"
  | "jaguar-ok"
  | "jefe-contento"
  | "marta-celular"
  | "tucan-celular"
  | "cocodrilo-microfono"
  | "puercoespin-certificado";

/** Ancho de cada sprite a 360 px de alto (para reservar el espacio y evitar saltos). */
const ANCHO: Partial<Record<Sprite, number>> = {
  "jaguar-apunta": 255,
  "jaguar-pulgar": 196,
  "jaguar-saluda": 248,
  "jaguar-senala": 241,
  "jaguar-piensa": 241,
  "jaguar-sorprendido": 243,
  "jaguar-sentado": 243,
  "jaguar-camina": 240,
  "jaguar-ok": 256,
  "jefe-contento": 199,
  "marta-celular": 213,
  "tucan-celular": 338,
  "cocodrilo-microfono": 310,
  "puercoespin-certificado": 292,
};

/** Sprites que ya están en /public/elenco. Los que falten se muestran con un ícono. */
export const disponible = (s: Sprite) => s in ANCHO;
export const anchoSprite = (s: Sprite, alto: number) => Math.round(((ANCHO[s] ?? 240) * alto) / 360);

export const PERSONAJES: Record<string, string> = {
  jaguar: "el jaguar de Yaguaretech",
  jefe: "el jefe, un carpincho",
  marta: "Marta, una mona capuchina",
  tucan: "el tucán",
  cocodrilo: "el cocodrilo",
  puercoespin: "el puercoespín",
};
