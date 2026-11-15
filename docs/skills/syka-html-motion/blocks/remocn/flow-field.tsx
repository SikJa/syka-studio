/*
 * Flow Field: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flow-field
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Hundreds of particles ride a seeded, slowly changing vector field and leave fine fading trails, as a seamless loop
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FlowField as deRemocn } from "./flow-field.remocn.js";

export const FlowFieldDef: DefRemocn = { name: "flow-field", tipo: "componente", componente: deRemocn, fps: 30, frames: 300, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FlowFieldProps = {
  /** Particles; por defecto 300; de 50 a 800 */
  particles?: number;
  /** Trail length; por defecto 72; de 8 a 120 */
  trailLength?: number;
  /** Stroke width; por defecto 1.4; de 0.5 a 4 */
  strokeWidth?: number;
  /** Accent share; por defecto 0.1; de 0 a 1 */
  accentRatio?: number;
  /** Loop frames; por defecto 300; de 120 a 600 */
  loopFrames?: number;
  /** Seed; por defecto 1; de 1 a 50 */
  seed?: number;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Trails; por defecto "#FFFFFF" */
  color?: string;
  /** Accent; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): particles, trailLength, loopFrames, lifeFrames, accentRatio, strokeWidth, seed, speed, background, color, accent. */
export default function FlowField(props: IslaProps & { props?: FlowFieldProps }) {
  return <IslaReact def={FlowFieldDef} {...props} />;
}
