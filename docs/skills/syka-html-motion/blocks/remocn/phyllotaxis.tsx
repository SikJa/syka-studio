/*
 * Phyllotaxis: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/phyllotaxis
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Seeds spiral out at the golden angle into a sunflower head, then one Fibonacci arm turns accent and pulses outward while the head slowly turns
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Phyllotaxis as deRemocn } from "./phyllotaxis.remocn.js";

export const PhyllotaxisDef: DefRemocn = { name: "phyllotaxis", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PhyllotaxisProps = {
  /** Seeds; por defecto 420; de 50 a 1200 */
  count?: number;
  /** Seed size; por defecto 1; de 0.3 a 2 */
  size?: number;
  /** Arm spacing; por defecto 21; de 1 a 89 */
  arm?: number;
  /** Grow frames; por defecto 60; de 15 a 150 */
  growFrames?: number;
  /** Pulse frames; por defecto 45; de 15 a 120 */
  pulseFrames?: number;
  /** Rotation °/s; por defecto 4; de -30 a 30 */
  rotation?: number;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Seeds; por defecto "#FFFFFF" */
  color?: string;
  /** Arm; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): count, size, growFrames, pulseFrames, arm, rotation, speed, background, color, accent. */
export default function Phyllotaxis(props: IslaProps & { props?: PhyllotaxisProps }) {
  return <IslaReact def={PhyllotaxisDef} {...props} />;
}
