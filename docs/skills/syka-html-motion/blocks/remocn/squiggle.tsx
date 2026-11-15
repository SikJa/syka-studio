/*
 * Squiggle: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/squiggle
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A flat line draws itself along a straight course while its wave swims forward and calms, then erases toward the end
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Squiggle as deRemocn } from "./squiggle.remocn.js";

export const SquiggleDef: DefRemocn = { name: "squiggle", tipo: "componente", componente: deRemocn, fps: 30, frames: 80, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SquiggleProps = {
  /** Shape; por defecto "wave" */
  shape?: "wave" | "zigzag" | "loops" | "coil";
  /** Line color; por defecto "#ffffff" */
  color?: string;
  /** Stroke weight; por defecto 3; de 1 a 12 */
  weight?: number;
  /** Amplitude; por defecto 14; de 0 a 60 */
  amplitude?: number;
  /** Wavelength; por defecto 48; de 12 a 160 */
  wavelength?: number;
  /** Length; por defecto 320; de 40 a 1200 */
  length?: number;
  /** Angle; por defecto 0; de -180 a 180 */
  angle?: number;
  /** Start x; por defecto 0.375; de 0 a 1 */
  x?: number;
  /** Start y; por defecto 0.5; de 0 a 1 */
  y?: number;
  /** Settle; por defecto 0.5; de 0 a 1 */
  settle?: number;
  /** Hold; por defecto 12; de 0 a 90 */
  hold?: number;
  /** Erase; por defecto true */
  erase?: boolean;
  /** Delay; por defecto 0; de 0 a 60 */
  delay?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): shape, x, y, length, angle, amplitude, wavelength, weight, color, settle, hold, erase, delay, speed, className. */
export default function Squiggle(props: IslaProps & { props?: SquiggleProps }) {
  return <IslaReact def={SquiggleDef} {...props} />;
}
