/*
 * Ghost Complete: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ghost-complete
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A sentence types in an editor card, grey ghost text suggests the rest, and each suggestion fills in as accepted.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GhostComplete as deRemocn } from "./ghost-complete.remocn.js";

export const GhostCompleteDef: DefRemocn = { name: "ghost-complete", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GhostCompleteProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Launch notes" */
  title?: string;
  /** Typed; por defecto "Ship the" */
  typed?: string;
  /** Keep last fill; por defecto true */
  keepLastFill?: boolean;
  /** Show logo; por defecto true */
  showLogo?: boolean;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, typed, suggestions, keepLastFill, showLogo, accent, theme, ground, groundParams, speed. */
export default function GhostComplete(props: IslaProps & { props?: GhostCompleteProps }) {
  return <IslaGsh def={GhostCompleteDef} {...props} />;
}
