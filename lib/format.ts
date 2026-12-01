import type { Charla, Dia } from "./types";

const MINUSCULAS = new Set(["de", "del", "la", "las", "los", "y", "da", "do", "dos", "van", "von"]);

/** "PÉREZ  de la  fuente" → "Pérez de la Fuente" */
export function normalizarNombre(valor: string): string {
  return valor
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("es")
    .split(" ")
    .map((palabra, i) => {
      if (i > 0 && MINUSCULAS.has(palabra)) return palabra;
      return palabra
        .split("-")
        .map((p) => p.charAt(0).toLocaleUpperCase("es") + p.slice(1))
        .join("-");
    })
    .join(" ");
}

export function normalizarEmail(valor: string): string {
  return valor.trim().toLowerCase();
}

export const DIAS: { id: Dia; corto: string; largo: string }[] = [
  { id: "2027-04-10", corto: "Sáb 10", largo: "Sábado 10 de abril" },
  { id: "2027-04-11", corto: "Dom 11", largo: "Domingo 11 de abril" },
];

export function diaLargo(dia: Dia) {
  return DIAS.find((d) => d.id === dia)?.largo ?? dia;
}
export function diaCorto(dia: Dia) {
  return DIAS.find((d) => d.id === dia)?.corto ?? dia;
}

export function franja(inicio: string): "Mañana" | "Tarde" {
  return Number(inicio.slice(0, 2)) < 13 ? "Mañana" : "Tarde";
}

export function horario(c: Pick<Charla, "inicio" | "fin">) {
  return `${c.inicio} – ${c.fin} h`;
}

export function seSuperponen(a: Charla, b: Charla) {
  return a.id !== b.id && a.dia === b.dia && a.inicio < b.fin && b.inicio < a.fin;
}

export function ordenarCharlas(a: Charla, b: Charla) {
  return a.dia.localeCompare(b.dia) || a.inicio.localeCompare(b.inicio) || a.casaId.localeCompare(b.casaId);
}

export function slug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 50);
}

export function fechaCorta(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
}

export function horaCorta(iso: string) {
  return new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
}

/** CSV con ; y BOM: Excel en español lo abre bien con tildes. */
export function descargarCSV(nombreArchivo: string, filas: (string | number)[][]) {
  const contenido = filas
    .map((f) => f.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";"))
    .join("\r\n");
  const blob = new Blob(["﻿" + contenido], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  URL.revokeObjectURL(url);
}

export function enmascararEmail(email: string) {
  const [u, d] = email.split("@");
  if (!d) return email;
  return `${u.slice(0, 2)}•••@${d}`;
}

export function pesos(n: number) {
  return `$${Math.round(n).toLocaleString("es-AR")}`;
}
