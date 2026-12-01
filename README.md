# Demo · Inscripción a charlas técnicas · Expo Agroindustrial Oberá 2027

Demo guiada (Fase 0) con **datos ficticios y sin servidor**. El plan está en [`../PLAN_DEMO.md`](../PLAN_DEMO.md).

## Correr

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # exportación estática en out/ (se sube a cualquier hosting)
```

## Cómo está armada

- **Next.js 15 (App Router) + TypeScript + Tailwind v4**, el mismo stack previsto para el sistema real.
- `output: "export"`: todas las páginas son estáticas. Las pantallas con un ítem específico usan query string (`?id=`) en lugar de rutas dinámicas.
- **Estado:** `lib/store.tsx` guarda todo en `localStorage`. Los datos salen de `lib/seed.ts`, que los genera con semilla fija: 28 charlas, 3 casas y ~520 personas. El evento `storage` sincroniza pestañas: con dos ventanas en `/sala/charla/` se ve la simulación de las 2 recepcionistas.
- **Recorrido guiado:** los pasos por rol están en `lib/tour.ts` y se muestran en el panel de `components/DemoBar.tsx`.
- **Normalización de nombres:** `normalizarNombre` en `lib/format.ts`.

## Rutas

| Rol | Rutas |
|---|---|
| Inicio | `/` |
| Público | `/charlas/`, `/charlas/detalle/?id=`, `/inscripcion/`, `/inscripcion/confirmada/`, `/mis-inscripciones/` |
| Organización | `/admin/`, `/admin/charlas/`, `/admin/charlas/detalle/?id=`, `/admin/charlas/editar/?id=`, `/admin/charlas/imprimir/?id=`, `/admin/importar/` |
| Recepción | `/sala/`, `/sala/charla/?id=` |
| Disertante | `/disertante/?t=<token>` |
| Certificado | `/admin/certificados/` |
| Stands y expositores | `/admin/stands/` (mapa: `?zona=`, `?stand=`), `/admin/stands/estadisticas/`, `/admin/expositores/`, `/admin/expositores/imprimir/`, `/admin/expositores/importar/`, `/expositor/?t=<token>` |

## Mapa de stands

- El plano sale del catálogo de ventas de la Expo (páginas 6 a 10 del PDF). Las imágenes están en `public/planos/` y la ubicación de cada stand en `lib/plano.ts`: la etiqueta de cada stand se leyó del texto del PDF, así los botones caen justo encima.
- `lib/plano.ts` también tiene los precios por categoría del catálogo (vigentes hasta el 23/12/2026). En la demo se pueden cambiar por categoría o por stand.
- El PDF del catálogo no se versiona (pesa ~48 MB).
