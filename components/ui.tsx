"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type Variante = "primario" | "secundario" | "fantasma" | "peligro" | "aviso";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-yerba text-white hover:bg-yerba-oscuro",
  secundario: "bg-papel text-tinta border border-borde hover:border-yerba hover:text-yerba",
  fantasma: "text-gris hover:text-tinta hover:bg-black/5",
  peligro: "text-aviso hover:bg-aviso-claro",
  aviso: "bg-aviso text-white hover:brightness-110",
};

export function btn(v: Variante = "primario", extra = "") {
  return `inline-flex items-center justify-center gap-2 min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${VARIANTES[v]} ${extra}`;
}

export function Boton({ v = "primario", className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { v?: Variante }) {
  return <button {...props} className={btn(v, className)} />;
}

export function BotonLink({ v = "primario", className = "", ...props }: React.ComponentProps<typeof Link> & { v?: Variante }) {
  return <Link {...props} className={btn(v, className)} />;
}

export function Etiqueta({ children, tono = "neutro", className = "" }: { children: React.ReactNode; tono?: "neutro" | "yerba" | "aviso" | "sol"; className?: string }) {
  const tonos = {
    neutro: "bg-black/5 text-gris",
    yerba: "bg-yerba-claro text-yerba-oscuro",
    aviso: "bg-aviso-claro text-aviso",
    sol: "bg-sol-claro text-aviso",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tonos[tono]} ${className}`}>{children}</span>;
}

export function Tarjeta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-linea bg-papel ${className}`}>{children}</div>;
}

export function Campo({ label, ayuda, error, children }: { label: string; ayuda?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-aviso">{error}</span> : ayuda ? <span className="mt-1 block text-xs text-gris">{ayuda}</span> : null}
    </label>
  );
}

export const inputCls =
  "w-full min-h-11 rounded-xl border border-borde bg-white px-3 py-2.5 text-base outline-none transition focus:border-yerba focus:ring-2 focus:ring-yerba/20 sm:text-sm";

export function Modal({ abierto, onCerrar, titulo, children }: { abierto: boolean; onCerrar: () => void; titulo: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onCerrar]);
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/40 p-4 backdrop-blur-sm" onClick={onCerrar}>
      <div className="w-full max-w-md rounded-2xl bg-papel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">{titulo}</h2>
          <button onClick={onCerrar} className="rounded-md p-1 text-gris hover:bg-black/5" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function useAviso() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  const nodo = msg ? (
    <div role="status" aria-live="polite" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-tinta px-5 py-3 text-sm font-medium text-white shadow-xl no-print">{msg}</div>
  ) : null;
  return [nodo, setMsg] as const;
}

export function Barra({ valor, max, tono = "yerba" }: { valor: number; max: number; tono?: "yerba" | "aviso" | "sol" }) {
  const pct = max > 0 ? Math.min(100, (valor / max) * 100) : 0;
  const color = { yerba: "bg-expo", aviso: "bg-aviso", sol: "bg-sol" }[tono];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
