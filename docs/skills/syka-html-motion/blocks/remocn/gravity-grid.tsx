/*
 * Gravity Grid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/gravity-grid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Hanken Grotesk, Manrope) y el cuadro lo da el playhead.
 * A grid bends into a gravity well as a mass falls, and the logo lands at its bottom.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { GravityGrid as deRemocn } from "./gravity-grid.remocn.js";

export const GravityGridDef: DefRemocn = { name: "gravity-grid", tipo: "componente", componente: deRemocn, fps: 30, frames: 200, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GravityGridProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Caption; por defecto "Launch videos, in components." */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): logo, name, caption, accent, speed, theme. */
export default function GravityGrid(props: IslaProps & { props?: GravityGridProps }) {
  return <IslaReact def={GravityGridDef} {...props} />;
}
