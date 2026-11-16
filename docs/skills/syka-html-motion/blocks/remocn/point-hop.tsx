/*
 * Point Hop: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/point-hop
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A decimal point hops between digits to change units, ending on a value with a metric prefix.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PointHop as deRemocn } from "./point-hop.remocn.js";

export const PointHopDef: DefRemocn = { name: "point-hop", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PointHopProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Unit; por defecto "s" */
  unit?: string;
  /** Label; por defecto "scene refresh after a prop change" */
  label?: string;
  /** Value; por defecto 0.0000342; de 0 a 1 */
  value?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, unit, prefixes, label, accent, background, speed, theme. */
export default function PointHop(props: IslaProps & { props?: PointHopProps }) {
  return <IslaReact def={PointHopDef} {...props} />;
}
