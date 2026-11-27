import { anchoSprite, PERSONAJES, type Sprite } from "@/lib/elenco";
import { ruta } from "@/lib/ruta";

/**
 * Sprite pixel-art del elenco, nítido a cualquier tamaño. Decorativo salvo que se pase `alt`.
 * El alto se multiplica por la variable CSS --k del contenedor (1 si no está), para achicarlo en celular.
 */
export function Personaje({ sprite, alto, alt, className = "" }: { sprite: Sprite; alto: number; alt?: string; className?: string }) {
  const quien = PERSONAJES[sprite.split("-")[0]];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ruta(`/elenco/${sprite}.png`)}
      width={anchoSprite(sprite, alto)}
      height={alto}
      alt={alt ?? ""}
      title={alt ? undefined : quien}
      draggable={false}
      style={{ height: `calc(var(--k, 1) * ${alto}px)`, width: "auto", maxWidth: "none" }}
      className={`select-none [image-rendering:pixelated] ${className}`}
    />
  );
}
