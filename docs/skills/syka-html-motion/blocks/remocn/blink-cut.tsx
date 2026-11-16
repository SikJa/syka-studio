/*
 * Blink Cut: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/blink-cut
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Manrope) y el cuadro lo da el playhead.
 * Words blink in a fixed rhythm across changing layouts and grounds, then cut to the logo and a tagline.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BlinkCut as deRemocn } from "./blink-cut.remocn.js";

export const BlinkCutDef: DefRemocn = { name: "blink-cut", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BlinkCutProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** Line; por defecto "Launch films, built in Remotion." */
  line?: string;
  /** Frames per word; por defecto 6; de 0 a 18 */
  framesPerWord?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): words, framesPerWord, brand, line, logo, accent, speed, theme. */
export default function BlinkCut(props: IslaProps & { props?: BlinkCutProps }) {
  return <IslaReact def={BlinkCutDef} {...props} />;
}
