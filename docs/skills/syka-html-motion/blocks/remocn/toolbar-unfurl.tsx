/*
 * Toolbar Unfurl: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/toolbar-unfurl
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * A round tap button unfurls into a four-tool strip while captions name each tool, ending on a final line.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { ToolbarUnfurl as deRemocn } from "./toolbar-unfurl.remocn.js";

export const ToolbarUnfurlDef: DefRemocn = { name: "toolbar-unfurl", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ToolbarUnfurlProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Final line; por defecto "Every tool, one tap away." */
  finalLine?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, lines, finalLine, ground, groundParams. */
export default function ToolbarUnfurl(props: IslaProps & { props?: ToolbarUnfurlProps }) {
  return <IslaGsh def={ToolbarUnfurlDef} {...props} />;
}
