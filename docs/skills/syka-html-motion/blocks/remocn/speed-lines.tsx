/*
 * Speed Lines: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/speed-lines
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Parallel streaks trail an element at its real speed and die as it lands with a squash and a small bounce, or radial lines snap onto one point for a manga impact frame
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SpeedLines as deRemocn } from "./speed-lines.remocn.js";

export const SpeedLinesDef: DefRemocn = { name: "speed-lines", tipo: "componente", componente: deRemocn, fps: 30, frames: 55, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SpeedLinesProps = {
  /** Mode; por defecto "trail" */
  mode?: "trail" | "focus";
  /** Lines; por defecto 12; de 3 a 32 */
  count?: number;
  /** Stroke weight; por defecto 2; de 1 a 8 */
  weight?: number;
  /** Spread; por defecto 96; de 16 a 320 */
  spread?: number;
  /** Travel frames; por defecto 14; de 6 a 40 */
  duration?: number;
  /** Bounce; por defecto 0.5; de 0 a 1 */
  bounce?: number;
  /** Squash; por defecto 0.5; de 0 a 1 */
  squash?: number;
  /** Point x; por defecto 0.5; de 0 a 1 */
  x?: number;
  /** Point y; por defecto 0.5; de 0 a 1 */
  y?: number;
  /** Delay; por defecto 0; de 0 a 60 */
  delay?: number;
  /** Line color; por defecto "#ffffff" */
  color?: string;
  /** Seed; por defecto 1; de 1 a undefined */
  seed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): mode, from, to, x, y, count, weight, spread, duration, bounce, squash, color, seed, delay, speed, children, className. */
export default function SpeedLines(props: IslaProps & { props?: SpeedLinesProps }) {
  return <IslaReact def={SpeedLinesDef} {...props} />;
}
