/*
 * Growth Line: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/growth-line
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * An exponential growth curve draws through milestones to a 100k endpoint
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { GrowthLine as deRemocn } from "./growth-line.remocn.js";

export const GrowthLineDef: DefRemocn = { name: "growth-line", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GrowthLineProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "100k" */
  value?: string;
  /** Label; por defecto "creators in the first year" */
  label?: string;
  /** Steepness; por defecto 4.6; de 0 a 13.8 */
  steepness?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, milestones, steepness, accent, speed, theme. */
export default function GrowthLine(props: IslaProps & { props?: GrowthLineProps }) {
  return <IslaReact def={GrowthLineDef} {...props} />;
}
