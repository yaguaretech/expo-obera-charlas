// Prefija la subcarpeta de publicación (GitHub Pages) en rutas que Next no reescribe solo:
// <img src>, íconos y enlaces armados a mano. Link y router.push ya la agregan.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const ruta = (p: string) => `${BASE}${p}`;
