/*
 * Fourier Sum: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/fourier-sum
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono, Newsreader -> Instrument Serif) y el cuadro lo da el playhead.
 * Sine harmonics are drawn one by one, merge into a square wave and a serif caption lands below
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FourierSum as deRemocn } from "./fourier-sum.remocn.js";

export const FourierSumDef: DefRemocn = { name: "fourier-sum", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Geist Mono","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FourierSumProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Many parts. One signal." */
  title?: string;
  /** Periods; por defecto 2; de 0 a 10 */
  periods?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): harmonics, title, periods, accent, speed, theme. */
export default function FourierSum(props: IslaProps & { props?: FourierSumProps }) {
  return <IslaReact def={FourierSumDef} {...props} />;
}
