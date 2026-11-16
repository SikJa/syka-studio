/*
 * Streamgraph: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/streamgraph
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Manrope) y el cuadro lo da el playhead.
 * Flowing stacked layers draw across the frame and settle into a 48% share
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Streamgraph as deRemocn } from "./streamgraph.remocn.js";

export const StreamgraphDef: DefRemocn = { name: "streamgraph", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StreamgraphProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "of new projects" */
  label?: string;
  /** Highlight; por defecto 2; de 0 a 10 */
  highlight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): series, highlight, label, accent, theme, speed. */
export default function Streamgraph(props: IslaProps & { props?: StreamgraphProps }) {
  return <IslaReact def={StreamgraphDef} {...props} />;
}
