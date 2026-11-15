/*
 * String Art: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/string-art
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Threads are strung around a ring of pins as a times table, then the multiplier morphs the figure from a cardioid through a nephroid and beyond
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StringArt as deRemocn } from "./string-art.remocn.js";

export const StringArtDef: DefRemocn = { name: "string-art", tipo: "componente", componente: deRemocn, fps: 30, frames: 340, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StringArtProps = {
  /** Pins; por defecto 200; de 40 a 400 */
  pins?: number;
  /** From multiplier; por defecto 2; de 1 a 12 */
  from?: number;
  /** To multiplier; por defecto 4; de 1 a 12 */
  to?: number;
  /** Morph frames; por defecto 240; de 30 a 600 */
  morphFrames?: number;
  /** Accent sweep; por defecto 0.08; de 0 a 0.3 */
  sweep?: number;
  /** Thread opacity; por defecto 0.42; de 0.1 a 1 */
  threadOpacity?: number;
  /** Label; por defecto true */
  showLabel?: boolean;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Threads; por defecto "#FFFFFF" */
  color?: string;
  /** Accent; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): pins, from, to, stringFrames, morphFrames, sweep, sweepSpeed, threadOpacity, showLabel, speed, background, color, accent. */
export default function StringArt(props: IslaProps & { props?: StringArtProps }) {
  return <IslaReact def={StringArtDef} {...props} />;
}
