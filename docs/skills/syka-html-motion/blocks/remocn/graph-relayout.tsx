/*
 * Graph Relayout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/graph-relayout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A node graph rearranges itself through several layouts as nodes slide, appear and reconnect
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GraphRelayout as deRemocn } from "./graph-relayout.remocn.js";

export const GraphRelayoutDef: DefRemocn = { name: "graph-relayout", tipo: "componente", componente: deRemocn, fps: 30, frames: 158, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GraphRelayoutProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Kicker; por defecto "Use case" */
  kicker?: string;
  /** Cursor name; por defecto "Mia" */
  cursorName?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, catalog, layouts, kicker, cursorName, ground, groundParams. */
export default function GraphRelayout(props: IslaProps & { props?: GraphRelayoutProps }) {
  return <IslaGsh def={GraphRelayoutDef} {...props} />;
}
