/*
 * Beat Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/beat-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * A big thin numeral counts to 64 in steps locked to a BPM, with a small caption
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BeatCount as deRemocn } from "./beat-count.remocn.js";

export const BeatCountDef: DefRemocn = { name: "beat-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BeatCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "cuts, each one landing on the kick" */
  label?: string;
  /** Value; por defecto 64; de 0 a 192 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Beats; por defecto 8; de 0 a 24 */
  beats?: number;
  /** Bpm; por defecto 120; de 0 a 360 */
  bpm?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, beats, bpm, decimals, prefix, suffix, label, accent, background, speed, theme. */
export default function BeatCount(props: IslaProps & { props?: BeatCountProps }) {
  return <IslaReact def={BeatCountDef} {...props} />;
}
