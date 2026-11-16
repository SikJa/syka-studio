/*
 * Pixel Bars: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pixel-bars
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * LED-style pixel bars climb, the last column lighting orange and blue to +64%
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PixelBars as deRemocn } from "./pixel-bars.remocn.js";

export const PixelBarsDef: DefRemocn = { name: "pixel-bars", tipo: "componente", componente: deRemocn, fps: 30, frames: 115, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PixelBarsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "this quarter" */
  label?: string;
  /** Metric; por defecto "+64%" */
  metric?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): values, label, metric, accent, theme, speed. */
export default function PixelBars(props: IslaProps & { props?: PixelBarsProps }) {
  return <IslaReact def={PixelBarsDef} {...props} />;
}
