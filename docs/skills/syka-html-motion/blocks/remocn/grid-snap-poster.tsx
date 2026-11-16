/*
 * Grid Snap Poster: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/grid-snap-poster
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Manrope) y el cuadro lo da el playhead.
 * A poster layout snaps element by element across a column grid, from number to headline to body to logo.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { GridSnapPoster as deRemocn } from "./grid-snap-poster.remocn.js";

export const GridSnapPosterDef: DefRemocn = { name: "grid-snap-poster", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GridSnapPosterProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Launch films,\nset in motion." */
  title?: string;
  /** Number; por defecto "3.0" */
  number?: string;
  /** Body; por defecto "Production-ready motion for launch videos. Install a component, drop in your words, render." */
  body?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, number, body, name, logo, accent, theme, speed. */
export default function GridSnapPoster(props: IslaProps & { props?: GridSnapPosterProps }) {
  return <IslaReact def={GridSnapPosterDef} {...props} />;
}
