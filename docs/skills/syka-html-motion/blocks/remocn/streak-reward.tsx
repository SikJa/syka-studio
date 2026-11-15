/*
 * Streak Reward: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/streak-reward
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A phone shows a streak counting up with week dots, then a lesson-complete reward with medal and stat badges.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { StreakReward as deRemocn } from "./streak-reward.remocn.js";

export const StreakRewardDef: DefRemocn = { name: "streak-reward", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StreakRewardProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Lesson complete" */
  title?: string;
  /** Subtitle; por defecto "No mistakes across 14 answers." */
  subtitle?: string;
  /** Cta; por defecto "Continue" */
  cta?: string;
  /** Streak; por defecto 7; de 0 a 21 */
  streak?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): streak, stats, title, subtitle, days, cta, lines, accent, speed, theme, ground, groundParams. */
export default function StreakReward(props: IslaProps & { props?: StreakRewardProps }) {
  return <IslaGsh def={StreakRewardDef} {...props} />;
}
