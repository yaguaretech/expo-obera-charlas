"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleX, Download, FileUp, Sparkles } from "lucide-react";
import { useDemo } from "@/lib/store";
import { descargarCSV, normalizarNombre } from "@/lib/format";
import type { Charla, Dia } from "@/lib/types";
import { Boton, Tarjeta, useAviso } from "@/components/ui";

const CABECERA = ["Día (10 u 11)", "Inicio (HH:MM)", "Fin (HH:MM)", "Casa", "Título", "Temática", "Disertante", "Institución", "Email disertante"];

const EJEMPLO = [
  ["10", "15:00", "16:00", "Casa Suiza", "Biodigestores para tambos chicos", "Energía", "ing. carla RUIZ", "INTA", "carla.ruiz@ejemplo.com"],
  ["10", "17:00", "18:00", "Casa Nórdica", "Manejo integrado de hormigas cortadoras", "Forestal", "Lic. Pedro Alvez", "Fac. de Cs. Forestales – UNaM", "pedro.alvez@ejemplo.com"],
  ["11", "10:00", "11:00", "Casa Italiana", "Huerta agroecológica escolar", "Agricultura familiar", "Prof. Inés Duarte", "Escuela Agrotécnica", "ines.duarte@ejemplo.com"],
  ["11", "16:00", "15:00", "Casa Ucraniana", "Ensilado de maíz en pequeña escala", "Ganadería", "Ing. Rubén Kuzmicz", "Cooperativa local", "ruben.k@ejemplo.com"],
  ["11", "18:00", "19:00", "Casa Suiza", "Marca colectiva para productos regionales", "Gestión", "Lic. Mariana Sosa", "Consultora AgroNEA", "mariana.sosa@ejemplo.com"],
];

type Fila = { datos: string[]; errores: string[]; charla?: Omit<Charla, "id" | "token"> };

function parsearCSV(texto: string): string[][] {
  const sep = (texto.split("\n")[0].match(/;/g)?.length ?? 0) >= (texto.split("\n")[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (comillas) {
      if (ch === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (ch === '"') comillas = false;
      else campo += ch;
    } else if (ch === '"') comillas = true;
    else if (ch === sep) {
      fila.push(campo);
      campo = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo);
      if (fila.some((f) => f.trim())) filas.push(fila);
      fila = [];
      campo = "";
    } else campo += ch;
  }
  fila.push(campo);
  if (fila.some((f) => f.trim())) filas.push(fila);
  return filas.map((f) => f.map((x) => x.replace(/^﻿/, "").trim()));
}

export default function Importar() {
  const { s, a } = useDemo();
  const router = useRouter();
  const archivo = useRef<HTMLInputElement>(null);
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [aviso, avisar] = useAviso();

  const validar = (crudas: string[][]): Fila[] =>
    crudas.map((d) => {
      const [dia, inicio, fin, casaNombre, titulo, tematica, disertante, institucion, email] = d;
      const errores: string[] = [];
      const casa = s.casas.find((c) => c.nombre.toLowerCase() === (casaNombre ?? "").toLowerCase());
      if (!["10", "11"].includes(dia)) errores.push("Día debe ser 10 u 11");
      if (!/^\d{2}:\d{2}$/.test(inicio ?? "") || !/^\d{2}:\d{2}$/.test(fin ?? "")) errores.push("Horario con formato HH:MM");
      else if (fin <= inicio) errores.push("El fin es antes del inicio");
      if (!casa) errores.push(`No existe «${casaNombre}»`);
      if (!titulo) errores.push("Falta el título");
      if (!disertante) errores.push("Falta el disertante");
      return {
        datos: d,
        errores,
        charla: errores.length
          ? undefined
          : {
              dia: `2027-04-${dia}` as Dia,
              inicio,
              fin,
              casaId: casa!.id,
              titulo,
              tematica: tematica || "General",
              descripcion: "",
              disertante: { nombre: normalizarNombre(disertante), institucion: institucion ?? "", email: email ?? "" },
            },
      };
    });

  const leerArchivo = async (f: File) => {
    const filasCSV = parsearCSV(await f.text());
    const sinCabecera = filasCSV[0]?.[0]?.toLowerCase().startsWith("día") ? filasCSV.slice(1) : filasCSV;
    setFilas(validar(sinCabecera));
  };

  const validas = filas?.filter((f) => f.charla) ?? [];

  return (
    <main className="max-w-5xl">
      {aviso}
      <h1 className="font-display text-3xl font-semibold">Importar la grilla desde Excel</h1>
      <p className="mt-1 text-sm text-gris">Para fines de febrero: en vez de cargar charla por charla, se sube la planilla y el sistema revisa los errores antes de importar.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Tarjeta className="p-5">
          <p className="text-sm font-medium text-yerba">Paso 1</p>
          <h2 className="mt-1 font-display text-lg font-semibold">Descargá la plantilla</h2>
          <p className="mt-1 text-sm text-gris">Una fila por charla. Se completa en Excel o Google Sheets.</p>
          <Boton v="secundario" className="mt-4" onClick={() => descargarCSV("plantilla-grilla-charlas.csv", [CABECERA, EJEMPLO[0]])}>
            <Download size={16} /> Plantilla (Excel)
          </Boton>
        </Tarjeta>
        <Tarjeta className="p-5">
          <p className="text-sm font-medium text-yerba">Paso 2</p>
          <h2 className="mt-1 font-display text-lg font-semibold">Subí la planilla completa</h2>
          <p className="mt-1 text-sm text-gris">Formato CSV (Excel: «Guardar como… CSV»).</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Boton onClick={() => archivo.current?.click()}>
              <FileUp size={16} /> Elegir archivo
            </Boton>
            <Boton v="fantasma" onClick={() => setFilas(validar(EJEMPLO))}>
              <Sparkles size={16} /> Usar planilla de ejemplo
            </Boton>
            <input ref={archivo} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => e.target.files?.[0] && leerArchivo(e.target.files[0])} />
          </div>
        </Tarjeta>
      </div>

      {filas && (
        <Tarjeta className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linea p-4">
            <p className="text-sm">
              <b>{validas.length}</b> charlas listas para importar
              {filas.length - validas.length > 0 && <span className="text-aviso"> · {filas.length - validas.length} con errores (no se importan)</span>}
            </p>
            <Boton
              disabled={validas.length === 0}
              onClick={() => {
                const n = a.importarCharlas(validas.map((f) => f.charla!));
                avisar(`Se importaron ${n} charlas`);
                setTimeout(() => router.push("/admin/charlas/"), 900);
              }}
            >
              Importar {validas.length} charlas
            </Boton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs font-medium text-gris">
                <tr>
                  <th className="px-4 py-2.5" />
                  <th className="px-4 py-2.5 font-semibold">Día</th>
                  <th className="px-4 py-2.5 font-semibold">Horario</th>
                  <th className="px-4 py-2.5 font-semibold">Casa</th>
                  <th className="px-4 py-2.5 font-semibold">Título</th>
                  <th className="px-4 py-2.5 font-semibold">Disertante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linea">
                {filas.map((f, n) => (
                  <tr key={n} className={f.errores.length ? "bg-aviso-claro/40" : ""}>
                    <td className="px-4 py-3 align-top">{f.errores.length ? <CircleX size={18} className="text-aviso" /> : <CircleCheck size={18} className="text-yerba" />}</td>
                    <td className="px-4 py-3 align-top">{f.datos[0]}</td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">
                      {f.datos[1]}–{f.datos[2]}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-top">{f.datos[3]}</td>
                    <td className="px-4 py-3 align-top">
                      <span className="font-medium">{f.datos[4]}</span>
                      {f.errores.map((e) => (
                        <span key={e} className="block text-xs font-medium text-aviso">
                          {e}
                        </span>
                      ))}
                    </td>
                    <td className="px-4 py-3 align-top">
                      {f.charla ? f.charla.disertante.nombre : f.datos[6]}
                      {f.charla && f.charla.disertante.nombre !== f.datos[6] && <span className="block text-xs text-yerba">corregido de «{f.datos[6]}»</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>
      )}
    </main>
  );
}
