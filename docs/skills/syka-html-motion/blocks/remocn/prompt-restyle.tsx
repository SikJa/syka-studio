/*
 * Prompt Restyle: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/prompt-restyle
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif) y el cuadro lo da el playhead.
 * A headline is restyled by prompt instructions, ending in a serif italic gradient 'you own'
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PromptRestyle as deRemocn } from "./prompt-restyle.remocn.js";

export const PromptRestyleDef: DefRemocn = { name: "prompt-restyle", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PromptRestyleProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Headline; por defecto "Launch videos from parts you own." */
  headline?: string;
  /** Highlight; por defecto "you own" */
  highlight?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): headline, highlight, instructions, accent, background, speed, theme. */
export default function PromptRestyle(props: IslaProps & { props?: PromptRestyleProps }) {
  return <IslaReact def={PromptRestyleDef} {...props} />;
}
