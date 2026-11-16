/*
 * Treemap Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/treemap-split
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A treemap splits into category tiles, the biggest tile in gradient with a 38% label
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TreemapSplit as deRemocn } from "./treemap-split.remocn.js";

export const TreemapSplitDef: DefRemocn = { name: "treemap-split", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TreemapSplitProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): items, highlight, accent, theme, speed. */
export default function TreemapSplit(props: IslaProps & { props?: TreemapSplitProps }) {
  return <IslaReact def={TreemapSplitDef} {...props} />;
}
