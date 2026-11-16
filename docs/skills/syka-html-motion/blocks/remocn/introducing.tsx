/*
 * Introducing: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/introducing
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * An eyebrow settles then lifts as the wordmark lands with a sweep of light and a tagline.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Introducing as deRemocn } from "./introducing.remocn.js";

export const IntroducingDef: DefRemocn = { name: "introducing", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type IntroducingProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Eyebrow; por defecto "Introducing" */
  eyebrow?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Tagline; por defecto "Launch-video scenes for Remotion. Copy, paste, render." */
  tagline?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): eyebrow, name, logo, tagline, accent, background, speed, theme. */
export default function Introducing(props: IslaProps & { props?: IntroducingProps }) {
  return <IslaReact def={IntroducingDef} {...props} />;
}
