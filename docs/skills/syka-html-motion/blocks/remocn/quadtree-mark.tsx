/*
 * Quadtree Mark: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/quadtree-mark
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope) y el cuadro lo da el playhead.
 * The R mark is built from subdividing pixel squares that refine into a sharp logo, then the name appears.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { QuadtreeMark as deRemocn } from "./quadtree-mark.remocn.js";

export const QuadtreeMarkDef: DefRemocn = { name: "quadtree-mark", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type QuadtreeMarkProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "emocn" */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): logo, name, accent, theme, speed. */
export default function QuadtreeMark(props: IslaProps & { props?: QuadtreeMarkProps }) {
  return <IslaReact def={QuadtreeMarkDef} {...props} />;
}
