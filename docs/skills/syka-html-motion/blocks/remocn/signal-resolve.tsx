/*
 * Signal Resolve: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/signal-resolve
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Noisy scope traces are swept clean into a single line that locks into the logo with a caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SignalResolve as deRemocn } from "./signal-resolve.remocn.js";

export const SignalResolveDef: DefRemocn = { name: "signal-resolve", tipo: "componente", componente: deRemocn, fps: 30, frames: 250, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SignalResolveProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "emocn" */
  name?: string;
  /** Caption; por defecto "Less noise. More signal." */
  caption?: string;
  /** Traces; por defecto 5; de 0 a 15 */
  traces?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, caption, traces, accent, speed, theme. */
export default function SignalResolve(props: IslaProps & { props?: SignalResolveProps }) {
  return <IslaReact def={SignalResolveDef} {...props} />;
}
