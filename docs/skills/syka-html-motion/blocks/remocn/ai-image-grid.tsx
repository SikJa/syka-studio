/*
 * AI Image Grid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ai-image-grid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono) y el cuadro lo da el playhead.
 * A prompt generates a grid of images, then one is picked and zoomed with its details
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { AiImageGrid as deRemocn } from "./ai-image-grid.remocn.js";

export const AiImageGridDef: DefRemocn = { name: "ai-image-grid", tipo: "componente", componente: deRemocn, fps: 30, frames: 240, width: 1280, height: 720, fuentes: ["Figtree","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AiImageGridProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prompt; por defecto "isometric glass city at sunrise, soft light" */
  prompt?: string;
  /** Model; por defecto "remocn Image 2" */
  model?: string;
  /** Layout; por defecto "2x2" */
  layout?: "2x2" | "3x2";
  /** Pick; por defecto 1; de 0 a 10 */
  pick?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): prompt, images, model, layout, pick, accent, speed, theme, ground, groundParams. */
export default function AiImageGrid(props: IslaProps & { props?: AiImageGridProps }) {
  return <IslaGsh def={AiImageGridDef} {...props} />;
}
