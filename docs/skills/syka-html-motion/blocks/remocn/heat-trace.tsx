/*
 * Heat Trace: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/heat-trace
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Manrope) y el cuadro lo da el playhead.
 * A heat line traces the wordmark in warm-to-cool gradient colours, with a tagline beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { HeatTrace as deRemocn } from "./heat-trace.remocn.js";

export const HeatTraceDef: DefRemocn = { name: "heat-trace", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HeatTraceProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Tagline; por defecto "Launch-video scenes for Remotion. Copy, paste, render." */
  tagline?: string;
  /** Eyebrow; por defecto "" */
  eyebrow?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, logo, tagline, eyebrow, accent, background, speed, theme. */
export default function HeatTrace(props: IslaProps & { props?: HeatTraceProps }) {
  return <IslaReact def={HeatTraceDef} {...props} />;
}
