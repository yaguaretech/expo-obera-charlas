"use client";

import { useState } from "react";
import { KeyRound, MapPin } from "lucide-react";
import { useDemo } from "@/lib/store";
import { diaLargo, horario, normalizarEmail, ordenarCharlas } from "@/lib/format";
import { Boton, BotonLink, Campo, Etiqueta, Tarjeta, inputCls, useAviso } from "@/components/ui";
import { EmailSimulado } from "@/components/EmailSimulado";

export default function MisInscripciones() {
  const { s, a, personaPorId } = useDemo();
  const sugerido = s.ultimaInscripcion ? personaPorId.get(s.ultimaInscripcion.personaId)?.email ?? "" : "";
  const [email, setEmail] = useState(sugerido);
  const [paso, setPaso] = useState<"email" | "enviado" | "lista">("email");
  const [aCancelar, setACancelar] = useState<string | null>(null);
  const [aviso, avisar] = useAviso();

  const ejemplo = s.personas.find((p) => s.inscripciones.filter((i) => i.personaId === p.id && i.estado === "confirmada").length >= 3)?.email;
  const persona = s.personas.find((p) => p.email === normalizarEmail(email));
  const mias = persona
    ? s.inscripciones
        .filter((i) => i.personaId === persona.id && i.estado === "confirmada")
        .map((i) => ({ i, c: s.charlas.find((c) => c.id === i.charlaId)! }))
        .filter((x) => x.c)
        .sort((x, y) => ordenarCharlas(x.c, y.c))
    : [];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      {aviso}
      <h1 className="font-display text-3xl font-semibold">Mis inscripciones</h1>

      {paso === "email" && (
        <Tarjeta className="mt-6 p-6">
          <p className="text-gris">Sin contraseñas: ingresá tu email y te mandamos un enlace para entrar.</p>
          <form
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              if (email.includes("@")) setPaso("enviado");
            }}
          >
            <div className="flex-1">
              <Campo label="Email">
                <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" />
              </Campo>
            </div>
            <Boton type="submit">Enviarme el enlace</Boton>
          </form>
          <p className="mt-3 text-xs text-gris">Tip de la demo: si no te inscribiste todavía, probá con {ejemplo}</p>
        </Tarjeta>
      )}

      {paso === "enviado" && (
        <div className="mt-6 space-y-4">
          <p className="text-gris">
            Si <b className="text-tinta">{email}</b> tiene inscripciones, le llega este correo:
          </p>
          <EmailSimulado para={email} asunto="Tu enlace para ver tus inscripciones">
            <p>Hola:</p>
            <p className="mt-3">Usá este botón para ver o cancelar tus inscripciones a las charlas técnicas. El enlace vence en 30 minutos.</p>
            <button onClick={() => setPaso("lista")} className="mt-4 inline-flex items-center gap-2 rounded-full bg-yerba px-5 py-2 text-sm font-semibold text-white hover:bg-yerba-oscuro">
              <KeyRound size={15} /> Entrar a mis inscripciones
            </button>
            <p className="mt-3 text-xs text-gris">(En la demo, tocá el botón para simular que abriste el correo.)</p>
          </EmailSimulado>
          <button onClick={() => setPaso("email")} className="text-sm text-gris underline">
            Usar otro email
          </button>
        </div>
      )}

      {paso === "lista" && (
        <div className="mt-6">
          {!persona || mias.length === 0 ? (
            <Tarjeta className="p-8 text-center">
              <p className="text-gris">No hay inscripciones activas para {email}.</p>
              <BotonLink href="/charlas/" className="mt-4">
                Ver charlas
              </BotonLink>
            </Tarjeta>
          ) : (
            <>
              <p className="text-gris">
                Hola <b className="text-tinta">{persona.nombre} {persona.apellido}</b>, estas son tus charlas:
              </p>
              <Tarjeta className="mt-4 divide-y divide-linea">
                {mias.map(({ i, c }) => (
                  <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-xs font-semibold text-gris">
                        {diaLargo(c.dia)} · {horario(c)}
                      </p>
                      <p className="mt-0.5 font-semibold">{c.titulo}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-gris">
                        <MapPin size={11} /> {s.casas.find((x) => x.id === c.casaId)?.nombre}
                        {i.presenteEn && (
                          <Etiqueta tono="yerba" className="ml-2">
                            Asististe
                          </Etiqueta>
                        )}
                      </p>
                    </div>
                    {aCancelar === i.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gris">¿Seguro?</span>
                        <Boton v="fantasma" onClick={() => setACancelar(null)}>
                          No
                        </Boton>
                        <Boton
                          v="aviso"
                          onClick={() => {
                            a.cancelarInscripcion(i.id);
                            setACancelar(null);
                            avisar("Inscripción cancelada. Liberaste tu lugar.");
                          }}
                        >
                          Sí, cancelar
                        </Boton>
                      </div>
                    ) : (
                      <Boton v="peligro" onClick={() => setACancelar(i.id)}>
                        Cancelar
                      </Boton>
                    )}
                  </div>
                ))}
              </Tarjeta>
              <BotonLink href="/charlas/" v="secundario" className="mt-4">
                Sumar más charlas
              </BotonLink>
            </>
          )}
        </div>
      )}
    </main>
  );
}
