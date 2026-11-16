/*
 * T Minus: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/t-minus
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono) y el cuadro lo da el playhead.
 * A mission clock ticks T-minus with rolling characters, then slams 'LIFTOFF' over a sunrise glow
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TMinus as deRemocn } from "./t-minus.remocn.js";

export const TMinusDef: DefRemocn = { name: "t-minus", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["JetBrains Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TMinusProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Liftoff" */
  title?: string;
  /** Subtitle; por defecto "remocn 2.0 is live" */
  subtitle?: string;
  /** Stage; por defecto "Stage 1" */
  stage?: string;
  /** Status; por defecto "Go" */
  status?: string;
  /** From; por defecto 10; de 0 a 30 */
  from?: number;
  /** Beat; por defecto 8; de 0 a 24 */
  beat?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, beat, title, subtitle, stage, status, accent, theme, speed. */
export default function TMinus(props: IslaProps & { props?: TMinusProps }) {
  return <IslaReact def={TMinusDef} {...props} />;
}
