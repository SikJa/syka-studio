/*
 * Toggle On: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/toggle-on
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * A large switch flips on, the stage lights up, and a feature label and its state write in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { ToggleOn as deRemocn } from "./toggle-on.remocn.js";

export const ToggleOnDef: DefRemocn = { name: "toggle-on", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ToggleOnProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Auto-captions" */
  label?: string;
  /** State; por defecto "On" */
  state?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): label, state, accent, theme, ground, groundParams, speed. */
export default function ToggleOn(props: IslaProps & { props?: ToggleOnProps }) {
  return <IslaGsh def={ToggleOnDef} {...props} />;
}
