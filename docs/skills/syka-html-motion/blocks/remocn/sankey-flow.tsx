/*
 * Sankey Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/sankey-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * Flows from several sources merge into one target block that reads 12.4k
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SankeyFlow as deRemocn } from "./sankey-flow.remocn.js";

export const SankeyFlowDef: DefRemocn = { name: "sankey-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SankeyFlowProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Target; por defecto "remocn" */
  target?: string;
  /** Label; por defecto "videos rendered" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): sources, target, total, label, accent, theme, speed. */
export default function SankeyFlow(props: IslaProps & { props?: SankeyFlowProps }) {
  return <IslaReact def={SankeyFlowDef} {...props} />;
}
