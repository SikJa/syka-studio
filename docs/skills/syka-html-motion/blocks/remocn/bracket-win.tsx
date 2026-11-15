/*
 * Bracket Win: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bracket-win
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, Tektur -> Inter) y el cuadro lo da el playhead.
 * A tournament bracket resolves match by match until Remocn is crowned CHAMPION
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BracketWin as deRemocn } from "./bracket-win.remocn.js";

export const BracketWinDef: DefRemocn = { name: "bracket-win", tipo: "componente", componente: deRemocn, fps: 30, frames: 125, width: 1280, height: 720, fuentes: ["Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BracketWinProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Champion" */
  title?: string;
  /** Caption; por defecto "Playoffs 2026 · 8 teams · 0 maps dropped" */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): opponents, title, caption, rounds, accent, theme, speed. */
export default function BracketWin(props: IslaProps & { props?: BracketWinProps }) {
  return <IslaReact def={BracketWinDef} {...props} />;
}
