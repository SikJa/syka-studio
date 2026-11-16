/*
 * Noise Forge Sting: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/noise-forge-sting
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Manrope) y el cuadro lo da el playhead.
 * A seam of light forges the wordmark out of hot noise, then it cools beneath a tagline.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { NoiseForgeSting as deRemocn } from "./noise-forge-sting.remocn.js";

export const NoiseForgeStingDef: DefRemocn = { name: "noise-forge-sting", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Geist","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NoiseForgeStingProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Tagline; por defecto "Launch videos, built from parts." */
  tagline?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, ink, hot, tagline, ground, groundParams. */
export default function NoiseForgeSting(props: IslaProps & { props?: NoiseForgeStingProps }) {
  return <IslaGsh def={NoiseForgeStingDef} {...props} />;
}
