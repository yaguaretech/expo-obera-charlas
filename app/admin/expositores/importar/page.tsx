"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleX, Download, FileUp, RefreshCw, Sparkles } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, normalizarEmail, normalizarNombre } from "@/lib/format";
import { parsearCSV } from "@/lib/csv";
import type { Expositor } from "@/lib/types";
import { Boton, Etiqueta, Tarjeta, useAviso } from "@/components/ui";

const CABECERA = ["Stand", "Empresa (razón social)", "Responsable", "Email", "Rubro"];

// La última fila repite una empresa que ya está (mismo email): se actualiza, no se duplica.
const EJEMPLO = [
  ["25", "Hidroponia Misionera", "lucía ferreira", "lucia@hidroponiamisionera.com.ar", "Horticultura"],
  ["26", "Molinos Colonia Alberdi (ficticia)", "Pedro Szychowski", "pedro@molinosalberdi.com.ar", "Agroindustria"],
  ["27", "Cerámica Roja Oberá", "Carolina Torres", "", "Construcción rural"],
  ["28", "AGROQUÍMICOS EL TAREFERO", "Rodrigo Cabrera", "rodrigo@eltarefero.com.ar", "Insumos agrícolas"],
  ["05", "Riego Misiones", "Sebastián Vera", "sebastian@riegomisiones.com.ar", "Agua y riego"],
];

type Fila = { datos: string[]; errores: string[]; existe: boolean; expositor?: Omit<Expositor, "id" | "token"> };

export default function ImportarExpositores() {
  const { s, a } = useDemo();
  const router = useRouter();
  const archivo = useRef<HTMLInputElement>(null);
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [aviso, avisar] = useAviso();

  const validar = (crudas: string[][]): Fila[] =>
    crudas.map((d) => {
      const [stand, razonSocial, responsable, emailCrudo, rubro] = d;
      const email = normalizarEmail(emailCrudo ?? "");
      const errores: string[] = [];
      if (!razonSocial) errores.push("Falta la empresa");
      if (!email) errores.push("Falta el email: sin email no le llega el enlace");
      else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errores.push("Email mal escrito");
      return {
        datos: d,
        errores,
        existe: !!email && s.expositores.some((x) => x.email === email),
        expositor: errores.length
          ? undefined
          : { stand: stand ?? "", razonSocial: razonSocial.trim(), responsable: normalizarNombre(responsable ?? ""), email, rubro: rubro ?? "" },
      };
    });

  const leerArchivo = async (f: File) => {
    const filasCSV = parsearCSV(await f.text());
    const sinCabecera = filasCSV[0]?.[0]?.toLowerCase().startsWith("stand") ? filasCSV.slice(1) : filasCSV;
    setFilas(validar(sinCabecera));
  };

  const validas = filas?.filter((f) => f.expositor) ?? [];

  return (
    <main className="max-w-5xl">
      {aviso}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold">Importar la lista de stands</h1>
        <Etiqueta tono="sol">Bonus · después de la Expo</Etiqueta>
      </div>
      <p className="mt-1 max-w-3xl text-sm text-gris">
        Se usa la lista de empresas que ya pagaron su stand. El cobro de los stands sigue como está hoy: esto solo toma la lista para armar los certificados de expositor. Hoy hay{" "}
        <b className="text-tinta">{s.expositores.length} empresas</b> cargadas.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Tarjeta className="p-5">
          <p className="text-sm font-medium text-yerba">Paso 1</p>
          <h2 className="mt-1 font-display text-lg font-semibold">La planilla de stands</h2>
          <p className="mt-1 text-sm text-gris">Una fila por empresa: stand, razón social, responsable y email. Si hoy la tienen en otro formato, la adaptamos a esa.</p>
          <Boton v="secundario" className="mt-4" onClick={() => descargarCSV("plantilla-stands.csv", [CABECERA, EJEMPLO[0]])}>
            <Download size={16} /> Plantilla (Excel)
          </Boton>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm font-medium text-yerba">Paso 2</p>
          <h2 className="mt-1 font-display text-lg font-semibold">Subí la lista</h2>
          <p className="mt-1 text-sm text-gris">Si una empresa ya está, se actualiza en vez de duplicarse.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Boton onClick={() => archivo.current?.click()}>
              <FileUp size={16} /> Elegir archivo
            </Boton>
            <Boton v="fantasma" onClick={() => setFilas(validar(EJEMPLO))}>
              <Sparkles size={16} /> Usar lista de ejemplo
            </Boton>
            <input ref={archivo} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => e.target.files?.[0] && leerArchivo(e.target.files[0])} />
          </div>
        </Tarjeta>
      </div>

      {filas && (
        <Tarjeta className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linea p-4">
            <p className="text-sm">
              <b>{validas.length}</b> empresas listas para importar
              {filas.length - validas.length > 0 && <span className="text-aviso"> · {filas.length - validas.length} con errores (no se importan)</span>}
            </p>
            <Boton
              disabled={validas.length === 0}
              onClick={() => {
                const r = a.importarExpositores(validas.map((f) => f.expositor!));
                avisar(`Listo: ${r.nuevas} empresas nuevas${r.actualizadas ? ` y ${r.actualizadas} actualizada${r.actualizadas > 1 ? "s" : ""}` : ""}`);
                setTimeout(() => router.push("/admin/expositores/"), 900);
              }}
            >
              Importar {validas.length} empresas
            </Boton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs font-medium text-gris">
                <tr>
                  <th className="px-4 py-2.5" />
                  <th className="px-4 py-2.5 font-semibold">Stand</th>
                  <th className="px-4 py-2.5 font-semibold">Empresa</th>
                  <th className="px-4 py-2.5 font-semibold">Responsable</th>
                  <th className="px-4 py-2.5 font-semibold">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linea">
                {filas.map((f, n) => (
                  <tr key={n} className={f.errores.length ? "bg-aviso-claro/40" : ""}>
                    <td className="px-4 py-3 align-top">{f.errores.length ? <CircleX size={18} className="text-aviso" /> : <CircleCheck size={18} className="text-yerba" />}</td>
                    <td className="px-4 py-3 align-top">{f.datos[0]}</td>
                    <td className="px-4 py-3 align-top">
                      <span className="font-medium">{f.datos[1]}</span>
                      {f.existe && !f.errores.length && (
                        <span className="flex items-center gap-1 text-xs text-yerba">
                          <RefreshCw size={11} /> ya estaba: se actualiza
                        </span>
                      )}
                      {f.errores.map((e) => (
                        <span key={e} className="block text-xs font-medium text-aviso">
                          {e}
                        </span>
                      ))}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {f.expositor ? f.expositor.responsable : f.datos[2]}
                      {f.expositor && f.expositor.responsable !== f.datos[2] && <span className="block text-xs text-yerba">corregido de «{f.datos[2]}»</span>}
                    </td>
                    <td className="px-4 py-3 align-top text-gris">{f.datos[3] || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-linea p-4 text-xs text-gris">La razón social se importa tal cual viene. La corrige cada empresa desde su enlace, antes de descargar el certificado.</p>
        </Tarjeta>
      )}
    </main>
  );
}
