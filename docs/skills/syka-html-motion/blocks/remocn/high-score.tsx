/*
 * High Score: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/high-score
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Manrope, Silkscreen -> Inter) y el cuadro lo da el playhead.
 * A pixel arcade table inserts a new top entry, 'NEW HIGH SCORE', above four lower scores
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { HighScore as deRemocn } from "./high-score.remocn.js";

export const HighScoreDef: DefRemocn = { name: "high-score", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Geist","Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HighScoreProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Player; por defecto "RMC" */
  player?: string;
  /** Title; por defecto "HIGH SCORES" */
  title?: string;
  /** Flash; por defecto "NEW HIGH SCORE" */
  flash?: string;
  /** Player score; por defecto 999990; de 0 a 2999970 */
  playerScore?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): rows, player, playerScore, title, flash, accent, theme, speed. */
export default function HighScore(props: IslaProps & { props?: HighScoreProps }) {
  return <IslaReact def={HighScoreDef} {...props} />;
}
