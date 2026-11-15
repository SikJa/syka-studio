/*
 * Topo Lines: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/topo-lines
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Topographic contour lines around a few seeded peaks breathe and drift, with index contours and one line picked out in the accent, as a seamless loop
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TopoLines as deRemocn } from "./topo-lines.remocn.js";

export const TopoLinesDef: DefRemocn = { name: "topo-lines", tipo: "componente", componente: deRemocn, fps: 30, frames: 300, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TopoLinesProps = {
  /** Contours; por defecto 16; de 4 a 32 */
  levels?: number;
  /** Peaks; por defecto 3; de 1 a 5 */
  peaks?: number;
  /** Accent contour; por defecto 9; de -1 a 31 */
  highlight?: number;
  /** Index line every; por defecto 4; de 0 a 8 */
  indexEvery?: number;
  /** Loop frames; por defecto 300; de 90 a 900 */
  loopFrames?: number;
  /** Seed; por defecto 2; de 1 a 50 */
  seed?: number;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Contours; por defecto "#FFFFFF" */
  color?: string;
  /** Accent; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): levels, peaks, highlight, indexEvery, resolution, loopFrames, seed, speed, background, color, accent. */
export default function TopoLines(props: IslaProps & { props?: TopoLinesProps }) {
  return <IslaReact def={TopoLinesDef} {...props} />;
}
