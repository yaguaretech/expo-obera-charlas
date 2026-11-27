import { Mail } from "lucide-react";

export function EmailSimulado({ para, asunto, children }: { para: string; asunto: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-linea bg-white">
      <div className="flex items-center gap-2 border-b border-linea bg-crema/60 px-4 py-2.5 text-xs text-gris">
        <Mail size={14} /> Vista previa del email <span className="rounded bg-sol-claro px-1.5 py-0.5 font-semibold text-aviso">simulado</span>
      </div>
      <div className="space-y-0.5 border-b border-linea px-5 py-3 text-xs text-gris">
        <p>
          <b className="text-tinta">De:</b> Expo Agroindustrial Oberá &lt;charlas@expo-ejemplo.com.ar&gt;
        </p>
        <p>
          <b className="text-tinta">Para:</b> {para}
        </p>
        <p>
          <b className="text-tinta">Asunto:</b> {asunto}
        </p>
      </div>
      <div className="px-5 py-5 text-sm leading-relaxed">{children}</div>
    </div>
  );
}
