/*
 * Bounce Logo: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bounce-logo
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * The wordmark bounces around the frame like an old DVD logo until it hits the corner and resolves.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BounceLogo as deRemocn } from "./bounce-logo.remocn.js";

export const BounceLogoDef: DefRemocn = { name: "bounce-logo", tipo: "componente", componente: deRemocn, fps: 30, frames: 168, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BounceLogoProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** Line; por defecto "Hit the corner." */
  line?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): brand, line, accent, theme, speed. */
export default function BounceLogo(props: IslaProps & { props?: BounceLogoProps }) {
  return <IslaReact def={BounceLogoDef} {...props} />;
}
