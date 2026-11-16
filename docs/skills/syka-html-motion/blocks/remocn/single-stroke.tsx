/*
 * Single Stroke: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/single-stroke
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Archivo -> Inter) y el cuadro lo da el playhead.
 * A giant 27 drawn in single strokes sits beside a coral 'Mar' panel and a demo-day line
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SingleStroke as deRemocn } from "./single-stroke.remocn.js";

export const SingleStrokeDef: DefRemocn = { name: "single-stroke", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SingleStrokeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Value; por defecto "27" */
  value?: string;
  /** Unit; por defecto "Mar" */
  unit?: string;
  /** Label; por defecto "Demo day. Every team shows a film." */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, unit, label, accent, background, speed, theme. */
export default function SingleStroke(props: IslaProps & { props?: SingleStrokeProps }) {
  return <IslaReact def={SingleStrokeDef} {...props} />;
}
