"use client";

import { CircleCheck } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, horario, ordenarCharlas } from "@/lib/format";
import { BotonLink, Tarjeta } from "@/components/ui";
import { EmailSimulado } from "@/components/EmailSimulado";

export default function Confirmada() {
  const { s, personaPorId } = useDemo();
  const ult = s.ultimaInscripcion;
  const persona = ult ? personaPorId.get(ult.personaId) : undefined;

  if (!ult || !persona) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Todavía no hay una inscripción para mostrar</h1>
        <p className="mt-3 text-gris">Elegí charlas en la grilla y completá el formulario.</p>
        <BotonLink href="/charlas/" className="mt-6">
          Ir a la grilla
        </BotonLink>
      </main>
    );
  }
  const charlas = s.charlas.filter((c) => ult.charlaIds.includes(c.id)).sort(ordenarCharlas);
  const casa = (id: string) => s.casas.find((c) => c.id === id)?.nombre;

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      <section>
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-yerba-claro text-yerba">
          <CircleCheck size={30} />
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold">¡Listo, {persona.nombre}!</h1>
        <p className="mt-2 text-gris">
          Quedaste inscripto/a en {charlas.length} {charlas.length === 1 ? "charla" : "charlas"}. Te enviamos la confirmación a <b className="text-tinta">{persona.email}</b>.
        </p>
        <Tarjeta className="mt-6 divide-y divide-linea">
          {charlas.map((c) => (
            <div key={c.id} className="p-4">
              <p className="text-xs font-semibold text-gris">
                {diaLargo(c.dia)} · {horario(c)} · {casa(c.casaId)}
              </p>
              <p className="mt-0.5 font-semibold">{c.titulo}</p>
            </div>
          ))}
        </Tarjeta>
        <div className="mt-6 flex flex-wrap gap-2">
          <BotonLink href="/mis-inscripciones/" v="secundario">
            Ver mis inscripciones
          </BotonLink>
          <BotonLink href="/charlas/" v="fantasma">
            Sumar más charlas
          </BotonLink>
        </div>
      </section>

      <section>
        <EmailSimulado para={persona.email} asunto="Tu inscripción a las charlas técnicas · Expo Agroindustrial Oberá 2027">
          <p>
            Hola <b>{persona.nombre}</b>:
          </p>
          <p className="mt-3">Confirmamos tu inscripción a estas charlas técnicas:</p>
          <ul className="mt-3 space-y-2">
            {charlas.map((c) => (
              <li key={c.id} className="rounded-lg bg-crema px-3 py-2">
                <b>{c.titulo}</b>
                <br />
                <span className="text-xs text-gris">
                  {diaLargo(c.dia)} · {horario(c)} · {casa(c.casaId)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4">Al llegar, decí tu nombre en la entrada de la casa y te marcamos presente.</p>
          <span className="mt-4 inline-block rounded-full bg-yerba px-5 py-2 text-sm font-semibold text-white">Gestionar mis inscripciones</span>
          <p className="mt-4 text-xs text-gris">Te recordamos el día anterior. ¡Te esperamos!</p>
        </EmailSimulado>
      </section>
    </main>
  );
}
