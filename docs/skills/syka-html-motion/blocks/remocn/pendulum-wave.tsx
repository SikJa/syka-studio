/*
 * Pendulum Wave: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pendulum-wave
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A row of pendulums with tuned periods drifts from a straight line into travelling waves and braids, then realigns, as a seamless loop
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PendulumWave as deRemocn } from "./pendulum-wave.remocn.js";

export const PendulumWaveDef: DefRemocn = { name: "pendulum-wave", tipo: "componente", componente: deRemocn, fps: 30, frames: 450, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PendulumWaveProps = {
  /** Pendulums; por defecto 15; de 2 a 40 */
  count?: number;
  /** Swings of the slowest; por defecto 10; de 1 a 30 */
  cycles?: number;
  /** Loop frames; por defecto 450; de 90 a 900 */
  loopFrames?: number;
  /** Guides; por defecto true */
  showGuides?: boolean;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Bobs; por defecto "#FFFFFF" */
  color?: string;
  /** Wave line; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): count, cycles, loopFrames, speed, background, color, accent, showGuides. */
export default function PendulumWave(props: IslaProps & { props?: PendulumWaveProps }) {
  return <IslaReact def={PendulumWaveDef} {...props} />;
}
