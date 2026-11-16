/*
 * Play of the Game: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/play-of-the-game
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, Saira -> Inter) y el cuadro lo da el playhead.
 * A banner slices in, the logo slams in as the player, then a stat plate flashes with a gradient highlight.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PlayOfTheGame as deRemocn } from "./play-of-the-game.remocn.js";

export const PlayOfTheGameDef: DefRemocn = { name: "play-of-the-game", tipo: "componente", componente: deRemocn, fps: 30, frames: 100, width: 1280, height: 720, fuentes: ["Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PlayOfTheGameProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Play of the game" */
  title?: string;
  /** Role; por defecto "Solo builder" */
  role?: string;
  /** Stat; por defecto "Shipped in 6 hours" */
  stat?: string;
  /** Highlight; por defecto "6 hours" */
  highlight?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, role, stat, highlight, accent, theme, speed. */
export default function PlayOfTheGame(props: IslaProps & { props?: PlayOfTheGameProps }) {
  return <IslaReact def={PlayOfTheGameDef} {...props} />;
}
