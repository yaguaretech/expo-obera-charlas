// Elenco pixel-art de Yaguaretech (ver skill yaguaretech-demo-guiada).
// El jaguar es la voz de la marca y guía los recorridos; el resto representa
// a los roles del sistema. Sprites en /public/elenco, 360 px de alto.

export type Sprite =
  | "jaguar-apunta"
  | "jaguar-pulgar"
  | "jaguar-saluda"
  | "jaguar-piensa"
  | "jaguar-sorprendido"
  | "jaguar-sentado"
  | "jaguar-camina"
  | "jaguar-celebra"
  | "jaguar-lista"
  | "jefe-contento"
  | "marta-celular"
  | "tucan-celular"
  | "cocodrilo-microfono"
  | "puercoespin-certificado"
  | "coati-stand";

/** Ancho de cada sprite a 360 px de alto (para reservar el espacio y evitar saltos). */
const ANCHO: Partial<Record<Sprite, number>> = {
  "jaguar-apunta": 255,
  "jaguar-pulgar": 196,
  "jaguar-saluda": 248,
  "jaguar-piensa": 206,
  "jaguar-sorprendido": 209,
  "jaguar-sentado": 293,
  "jaguar-camina": 241,
  "jaguar-celebra": 253,
  "jaguar-lista": 233,
  "jefe-contento": 199,
  "marta-celular": 213,
  "tucan-celular": 338,
  "cocodrilo-microfono": 310,
  "puercoespin-certificado": 292,
  "coati-stand": 257,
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
  coati: "el coatí",
};
