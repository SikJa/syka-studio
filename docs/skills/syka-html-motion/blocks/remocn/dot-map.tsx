/*
 * Dot Map: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dot-map
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope) y el cuadro lo da el playhead.
 * A dotted world map lights up city by city while a counter rises to its final value.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DotMap as deRemocn } from "./dot-map.remocn.js";

export const DotMapDef: DefRemocn = { name: "dot-map", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DotMapProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "countries" */
  label?: string;
  /** Count; por defecto 142; de 0 a 426 */
  count?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): count, label, cities, accent, theme, speed. */
export default function DotMap(props: IslaProps & { props?: DotMapProps }) {
  return <IslaReact def={DotMapDef} {...props} />;
}
