/*
 * Versus Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/versus-split
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (BarlowCondensed -> Archivo Black, Manrope) y el cuadro lo da el playhead.
 * A diagonal split frames Remocn against the old way with stat rows for time, cost and rounds
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { VersusSplit as deRemocn } from "./versus-split.remocn.js";

export const VersusSplitDef: DefRemocn = { name: "versus-split", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Archivo Black","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type VersusSplitProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Away; por defecto "The old way" */
  away?: string;
  /** Home label; por defecto "Challenger" */
  homeLabel?: string;
  /** Away label; por defecto "Title holder" */
  awayLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): away, homeLabel, awayLabel, stats, accent, theme, speed. */
export default function VersusSplit(props: IslaProps & { props?: VersusSplitProps }) {
  return <IslaReact def={VersusSplitDef} {...props} />;
}
