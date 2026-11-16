/*
 * Ink Bloom: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ink-bloom
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Fraunces -> Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A drop of ink falls, blooms across the page and settles into the logo.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { InkBloom as deRemocn } from "./ink-bloom.remocn.js";

export const InkBloomDef: DefRemocn = { name: "ink-bloom", tipo: "componente", componente: deRemocn, fps: 30, frames: 200, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type InkBloomProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Seed; por defecto 3; de 0 a 10 */
  seed?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): logo, name, accent, speed, theme, seed. */
export default function InkBloom(props: IslaProps & { props?: InkBloomProps }) {
  return <IslaReact def={InkBloomDef} {...props} />;
}
