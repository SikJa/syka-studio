/*
 * Raster Paint: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/raster-paint
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * A pixelated figure is painted tile by tile in warm to blue colors as a scan line crosses it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RasterPaint as deRemocn } from "./raster-paint.remocn.js";

export const RasterPaintDef: DefRemocn = { name: "raster-paint", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RasterPaintProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "10x" */
  title?: string;
  /** Label; por defecto "Faster renders in remocn 2.0" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, label, accent, theme, speed. */
export default function RasterPaint(props: IslaProps & { props?: RasterPaintProps }) {
  return <IslaReact def={RasterPaintDef} {...props} />;
}
