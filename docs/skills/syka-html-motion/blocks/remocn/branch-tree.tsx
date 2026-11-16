/*
 * Branch Tree: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/branch-tree
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * A tree branches level by level from one root into many leaves, then lands the leaf count in big type.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BranchTree as deRemocn } from "./branch-tree.remocn.js";

export const BranchTreeDef: DefRemocn = { name: "branch-tree", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BranchTreeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "variants" */
  title?: string;
  /** Root label; por defecto "1 component" */
  rootLabel?: string;
  /** Depth; por defecto 3; de 0 a 10 */
  depth?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): depth, branching, title, rootLabel, accent, theme, speed. */
export default function BranchTree(props: IslaProps & { props?: BranchTreeProps }) {
  return <IslaReact def={BranchTreeDef} {...props} />;
}
