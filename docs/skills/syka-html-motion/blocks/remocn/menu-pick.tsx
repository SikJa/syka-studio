/*
 * Menu Pick: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/menu-pick
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Rubik -> Inter) y el cuadro lo da el playhead.
 * A game-style menu lists options, a red selection bar hops between rows, blinks, and settles on the chosen one.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MenuPick as deRemocn } from "./menu-pick.remocn.js";

export const MenuPickDef: DefRemocn = { name: "menu-pick", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MenuPickProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prompt; por defecto "Choose your launch" */
  prompt?: string;
  /** Pick; por defecto 2; de 0 a 10 */
  pick?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): prompt, options, pick, accent, background, speed, theme, ground, groundParams. */
export default function MenuPick(props: IslaProps & { props?: MenuPickProps }) {
  return <IslaGsh def={MenuPickDef} {...props} />;
}
