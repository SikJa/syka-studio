/*
 * Prompt Swell: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/prompt-swell
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A prompt card swells into a builder window that generates a pricing page and ships it
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PromptSwell as deRemocn } from "./prompt-swell.remocn.js";

export const PromptSwellDef: DefRemocn = { name: "prompt-swell", tipo: "componente", componente: deRemocn, fps: 30, frames: 156, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PromptSwellProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#ff7a3d" */
  accent?: string;
  /** Prompt; por defecto "Build a launch page for our video kit with a hero, pricing and a waitlist" */
  prompt?: string;
  /** Url; por defecto "preview.remocn.dev" */
  url?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, prompt, src, url, steps, tiers, ground, groundParams. */
export default function PromptSwell(props: IslaProps & { props?: PromptSwellProps }) {
  return <IslaGsh def={PromptSwellDef} {...props} />;
}
