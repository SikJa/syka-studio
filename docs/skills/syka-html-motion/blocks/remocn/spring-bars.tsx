/*
 * Spring Bars: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/spring-bars
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * Bars spring up with overshoot, one gradient bar highlighted under a 3.4x stat
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SpringBars as deRemocn } from "./spring-bars.remocn.js";

export const SpringBarsDef: DefRemocn = { name: "spring-bars", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SpringBarsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "3.4×" */
  value?: string;
  /** Caption; por defecto "Least sag under the same load" */
  caption?: string;
  /** Accent index; por defecto 4; de 0 a 12 */
  accentIndex?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): values, accentIndex, value, caption, accent, theme, speed. */
export default function SpringBars(props: IslaProps & { props?: SpringBarsProps }) {
  return <IslaReact def={SpringBarsDef} {...props} />;
}
