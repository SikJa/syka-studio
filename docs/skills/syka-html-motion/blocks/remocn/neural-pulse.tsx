/*
 * Neural Pulse: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/neural-pulse
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A neural network fires a prompt through its nodes and resolves into the logo.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { NeuralPulse as deRemocn } from "./neural-pulse.remocn.js";

export const NeuralPulseDef: DefRemocn = { name: "neural-pulse", tipo: "componente", componente: deRemocn, fps: 30, frames: 230, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NeuralPulseProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Input; por defecto "Make a launch film" */
  input?: string;
  /** Output; por defecto "remocn" */
  output?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): input, output, logo, accent, speed, theme. */
export default function NeuralPulse(props: IslaProps & { props?: NeuralPulseProps }) {
  return <IslaReact def={NeuralPulseDef} {...props} />;
}
