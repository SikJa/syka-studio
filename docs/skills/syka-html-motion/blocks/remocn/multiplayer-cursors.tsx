/*
 * Multiplayer Cursors: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/multiplayer-cursors
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * Collaborator cursors drop stickies, select cards and comment on a shared board
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MultiplayerCursors as deRemocn } from "./multiplayer-cursors.remocn.js";

export const MultiplayerCursorsDef: DefRemocn = { name: "multiplayer-cursors", tipo: "componente", componente: deRemocn, fps: 30, frames: 270, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MultiplayerCursorsProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Board title; por defecto "Launch plan" */
  boardTitle?: string;
  /** Headline; por defecto "Plan the launch together" */
  headline?: string;
  /** Sticky text; por defecto "Record the hero demo by Friday" */
  stickyText?: string;
  /** Comment text; por defecto "Love this. Ship it Friday." */
  commentText?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): collaborators, boardTitle, headline, stickyText, commentText, theme, accent, speed, ground, groundParams. */
export default function MultiplayerCursors(props: IslaProps & { props?: MultiplayerCursorsProps }) {
  return <IslaGsh def={MultiplayerCursorsDef} {...props} />;
}
