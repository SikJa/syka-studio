/*
 * Keycap Press: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/keycap-press
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Keycaps rise in 3D and press as a shortcut chord, then a line of text writes in below.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { KeycapPress as deRemocn } from "./keycap-press.remocn.js";

export const KeycapPressDef: DefRemocn = { name: "keycap-press", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type KeycapPressProps = {
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Everything, one shortcut away" */
  label?: string;
  /** Material; por defecto "dark" */
  material?: "dark" | "light";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): keys, label, material, theme, accent, ground, groundParams, speed. */
export default function KeycapPress(props: IslaProps & { props?: KeycapPressProps }) {
  return <IslaGsh def={KeycapPressDef} {...props} />;
}
