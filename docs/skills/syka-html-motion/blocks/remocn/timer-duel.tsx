/*
 * Timer Duel: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/timer-duel
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * Two stopwatch timers run side by side, the faster one ending on 38x faster
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TimerDuel as deRemocn } from "./timer-duel.remocn.js";

export const TimerDuelDef: DefRemocn = { name: "timer-duel", tipo: "componente", componente: deRemocn, fps: 30, frames: 170, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TimerDuelProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Before label; por defecto "Before" */
  beforeLabel?: string;
  /** After label; por defecto "With remocn" */
  afterLabel?: string;
  /** Before; por defecto 2718.4; de 0 a 8155.2 */
  before?: number;
  /** After; por defecto 70.9; de 0 a 212.7 */
  after?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, beforeLabel, afterLabel, delta, accent, theme, speed. */
export default function TimerDuel(props: IslaProps & { props?: TimerDuelProps }) {
  return <IslaReact def={TimerDuelDef} {...props} />;
}
