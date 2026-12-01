"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { useDemo } from "@/lib/store";
import { Boton } from "@/components/ui";
import { Certificado, codigoExpositor, TextoExpositor } from "@/components/Certificado";

/** Todos los certificados validados, uno por hoja A4 apaisada, para imprimirlos antes de la Expo. */
export default function ImprimirCertificados() {
  const { s } = useDemo();
  const validados = s.expositores.filter((e) => e.validadoEn).sort((a, b) => a.stand.localeCompare(b.stand, "es", { numeric: true }));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 print:max-w-none print:p-0">
      <style>{`@media print { @page { size: A4 landscape; margin: 8mm; } }`}</style>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-papel p-3">
        <Link href="/admin/expositores/" className="inline-flex items-center gap-1 text-sm text-gris hover:text-tinta">
          <ArrowLeft size={15} /> Volver
        </Link>
        <p className="text-sm text-gris">
          <b className="text-tinta">{validados.length} certificados validados</b>, uno por hoja
        </p>
        <Boton onClick={() => window.print()}>
          <Printer size={16} /> Imprimir o guardar PDF
        </Boton>
      </div>
      {validados.length === 0 && <p className="p-10 text-center text-gris">Todavía no hay certificados validados.</p>}
      <div className="space-y-6 print:space-y-0">
        {validados.map((e) => (
          <div key={e.id} className="break-inside-avoid print:break-after-page">
            <Certificado tipo="expositor" nombre={e.razonSocial} codigo={codigoExpositor(e.token)}>
              <TextoExpositor stand={e.stand} responsable={e.responsable} />
            </Certificado>
          </div>
        ))}
      </div>
    </main>
  );
}
