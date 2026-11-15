/*
 * Rotary Dial: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/rotary-dial
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * A knurled dial is grabbed and turned, the value counts up with it, and it clicks into its final detent.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { RotaryDial as deRemocn } from "./rotary-dial.remocn.js";

export const RotaryDialDef: DefRemocn = { name: "rotary-dial", tipo: "componente", componente: deRemocn, fps: 30, frames: 125, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RotaryDialProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "×" */
  unit?: string;
  /** Label; por defecto "Render speed" */
  label?: string;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** To; por defecto 10; de 0 a 30 */
  to?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, to, unit, label, accent, theme, ground, groundParams, speed. */
export default function RotaryDial(props: IslaProps & { props?: RotaryDialProps }) {
  return <IslaGsh def={RotaryDialDef} {...props} />;
}
