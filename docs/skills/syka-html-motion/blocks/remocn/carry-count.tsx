/*
 * Carry Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/carry-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Nunito) y el cuadro lo da el playhead.
 * A big counter reaches 13,580 with a small caption, \"scenes students built in week one\"
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CarryCount as deRemocn } from "./carry-count.remocn.js";

export const CarryCountDef: DefRemocn = { name: "carry-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Nunito"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CarryCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Label; por defecto "scenes students\nbuilt in week one" */
  label?: string;
  /** Value; por defecto 13580; de 0 a 40740 */
  value?: number;
  /** From; por defecto 2855; de 0 a 8565 */
  from?: number;
  /** Steps; por defecto 5; de 0 a 15 */
  steps?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, steps, label, accent, background, speed, theme. */
export default function CarryCount(props: IslaProps & { props?: CarryCountProps }) {
  return <IslaReact def={CarryCountDef} {...props} />;
}
