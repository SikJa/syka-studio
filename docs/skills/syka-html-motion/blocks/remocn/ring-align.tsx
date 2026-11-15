/*
 * Ring Align: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ring-align
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Concentric dotted rings rotate until their slots align and a beam reveals a word in the channel
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RingAlign as deRemocn } from "./ring-align.remocn.js";

export const RingAlignDef: DefRemocn = { name: "ring-align", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RingAlignProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Word; por defecto "Aligned." */
  word?: string;
  /** Rings; por defecto 6; de 0 a 18 */
  rings?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): word, rings, accent, speed, theme. */
export default function RingAlign(props: IslaProps & { props?: RingAlignProps }) {
  return <IslaReact def={RingAlignDef} {...props} />;
}
