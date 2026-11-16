/*
 * Weight Cut: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/weight-cut
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (BarlowCondensed -> Archivo Black) y el cuadro lo da el playhead.
 * A heavy figure counts down to a small value as its strokes thin to a light weight.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { WeightCut as deRemocn } from "./weight-cut.remocn.js";

export const WeightCutDef: DefRemocn = { name: "weight-cut", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Archivo Black"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WeightCutProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "KB" */
  suffix?: string;
  /** Eyebrow; por defecto "Per scene, gzipped" */
  eyebrow?: string;
  /** Label; por defecto "Lighter than your logo file." */
  label?: string;
  /** Value; por defecto 6.8; de 0 a 20.4 */
  value?: number;
  /** From; por defecto 94; de 0 a 282 */
  from?: number;
  /** Decimals; por defecto 1; de 0 a 10 */
  decimals?: number;
  /** Light weight; por defecto 100; de 0 a 300 */
  lightWeight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, eyebrow, label, lightWeight, accent, background, speed, theme. */
export default function WeightCut(props: IslaProps & { props?: WeightCutProps }) {
  return <IslaReact def={WeightCutDef} {...props} />;
}
