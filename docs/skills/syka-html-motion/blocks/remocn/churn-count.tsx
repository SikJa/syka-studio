/*
 * Churn Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/churn-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Urbanist) y el cuadro lo da el playhead.
 * A huge frame counter reaches 72,960 under a small blue caption on black
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChurnCount as deRemocn } from "./churn-count.remocn.js";

export const ChurnCountDef: DefRemocn = { name: "churn-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Urbanist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChurnCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Label; por defecto "frames played back live, straight from your props" */
  label?: string;
  /** Value; por defecto 72960; de 0 a 218880 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, label, accent, background, speed, theme. */
export default function ChurnCount(props: IslaProps & { props?: ChurnCountProps }) {
  return <IslaReact def={ChurnCountDef} {...props} />;
}
