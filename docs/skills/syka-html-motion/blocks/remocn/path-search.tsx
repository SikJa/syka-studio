/*
 * Path Search: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/path-search
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * A pathfinding search floods a grid around walls, then traces the shortest route from start to goal
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PathSearch as deRemocn } from "./path-search.remocn.js";

export const PathSearchDef: DefRemocn = { name: "path-search", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PathSearchProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Start label; por defecto "Start" */
  startLabel?: string;
  /** Goal label; por defecto "Goal" */
  goalLabel?: string;
  /** Cols; por defecto 17; de 0 a 51 */
  cols?: number;
  /** Rows; por defecto 9; de 0 a 27 */
  rows?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): cols, rows, start, goal, walls, startLabel, goalLabel, accent, theme, speed. */
export default function PathSearch(props: IslaProps & { props?: PathSearchProps }) {
  return <IslaReact def={PathSearchDef} {...props} />;
}
