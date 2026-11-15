/*
 * Node Trail: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/node-trail
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A prompt node trails dotted lines to workflow nodes one by one, then the camera pulls back to the board
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { NodeTrail as deRemocn } from "./node-trail.remocn.js";

export const NodeTrailDef: DefRemocn = { name: "node-trail", tipo: "componente", componente: deRemocn, fps: 30, frames: 193, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NodeTrailProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Placeholder; por defecto "Describe your launch" */
  placeholder?: string;
  /** Prompt label; por defecto "Prompt" */
  promptLabel?: string;
  /** Headline; por defecto "From one prompt to every screen." */
  headline?: string;
  /** Board name; por defecto "launch-film.flow" */
  boardName?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, prompt, placeholder, promptLabel, steps, headline, boardName, ground, groundParams. */
export default function NodeTrail(props: IslaProps & { props?: NodeTrailProps }) {
  return <IslaGsh def={NodeTrailDef} {...props} />;
}
