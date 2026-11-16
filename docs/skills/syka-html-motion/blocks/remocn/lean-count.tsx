/*
 * Lean Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/lean-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * A heavy figure counts up in a few surges, each snapping its slant, beside a short label.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LeanCount as deRemocn } from "./lean-count.remocn.js";

export const LeanCountDef: DefRemocn = { name: "lean-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LeanCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "×" */
  suffix?: string;
  /** Label; por defecto "Faster renders on the laptop you already own." */
  label?: string;
  /** Value; por defecto 3.2; de 0 a 9.6 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Decimals; por defecto 1; de 0 a 10 */
  decimals?: number;
  /** Lean; por defecto 14; de 0 a 42 */
  lean?: number;
  /** Steps; por defecto 3; de 0 a 10 */
  steps?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, label, lean, steps, accent, background, speed, theme. */
export default function LeanCount(props: IslaProps & { props?: LeanCountProps }) {
  return <IslaReact def={LeanCountDef} {...props} />;
}
