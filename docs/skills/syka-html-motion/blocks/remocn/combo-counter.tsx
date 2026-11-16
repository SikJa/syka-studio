/*
 * Combo Counter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/combo-counter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, Saira -> Inter) y el cuadro lo da el playhead.
 * A gradient hit counter climbs to '12 HIT COMBO' with rating words like 'PERFECT'
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ComboCounter as deRemocn } from "./combo-counter.remocn.js";

export const ComboCounterDef: DefRemocn = { name: "combo-counter", tipo: "componente", componente: deRemocn, fps: 30, frames: 132, width: 1280, height: 720, fuentes: ["Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ComboCounterProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): hits, ratings, accent, theme, speed. */
export default function ComboCounter(props: IslaProps & { props?: ComboCounterProps }) {
  return <IslaReact def={ComboCounterDef} {...props} />;
}
