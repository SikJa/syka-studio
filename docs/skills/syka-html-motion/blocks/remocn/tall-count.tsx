/*
 * Tall Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/tall-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, RobotoFlex -> Inter) y el cuadro lo da el playhead.
 * A tall condensed figure counts up beside a short caption while its width opens and it lifts into place.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TallCount as deRemocn } from "./tall-count.remocn.js";

export const TallCountDef: DefRemocn = { name: "tall-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Instrument Sans","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TallCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "+" */
  prefix?: string;
  /** Suffix; por defecto "%" */
  suffix?: string;
  /** Label; por defecto "more watch time on launch posts that move" */
  label?: string;
  /** Value; por defecto 240; de 0 a 720 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, label, accent, background, speed, theme. */
export default function TallCount(props: IslaProps & { props?: TallCountProps }) {
  return <IslaReact def={TallCountDef} {...props} />;
}
