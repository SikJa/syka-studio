/*
 * Measure Dim: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/measure-dim
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A gradient bar is measured by dimension lines as 184 fps overtakes 60 fps
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { MeasureDim as deRemocn } from "./measure-dim.remocn.js";

export const MeasureDimDef: DefRemocn = { name: "measure-dim", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MeasureDimProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "remocn" */
  label?: string;
  /** Value; por defecto "184 fps" */
  value?: string;
  /** Before; por defecto "60 fps" */
  before?: string;
  /** Before label; por defecto "Before" */
  beforeLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): subject, label, value, before, beforeLabel, accent, theme, speed. */
export default function MeasureDim(props: IslaProps & { props?: MeasureDimProps }) {
  return <IslaReact def={MeasureDimDef} {...props} />;
}
