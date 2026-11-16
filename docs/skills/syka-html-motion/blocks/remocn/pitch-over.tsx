/*
 * Pitch Over: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pitch-over
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk, SpaceMono -> Geist Mono) y el cuadro lo da el playhead.
 * A big number counts up above a ruler of ticks while a marker slides along it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PitchOver as deRemocn } from "./pitch-over.remocn.js";

export const PitchOverDef: DefRemocn = { name: "pitch-over", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Space Grotesk","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PitchOverProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "Frames rendered, T+04:00" */
  label?: string;
  /** Value; por defecto 7200; de 0 a 21600 */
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
export default function PitchOver(props: IslaProps & { props?: PitchOverProps }) {
  return <IslaReact def={PitchOverDef} {...props} />;
}
