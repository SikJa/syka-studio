/*
 * Block City: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/block-city
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * A 3D grid of blocks rises like a city skyline while +340% renders counts up
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BlockCity as deRemocn } from "./block-city.remocn.js";

export const BlockCityDef: DefRemocn = { name: "block-city", tipo: "componente", componente: deRemocn, fps: 30, frames: 250, width: 1280, height: 720, fuentes: ["Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BlockCityProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "+" */
  prefix?: string;
  /** Suffix; por defecto "%" */
  suffix?: string;
  /** Caption; por defecto "renders" */
  caption?: string;
  /** Value; por defecto 340; de 0 a 1020 */
  value?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, prefix, suffix, caption, data, accent, speed, theme. */
export default function BlockCity(props: IslaProps & { props?: BlockCityProps }) {
  return <IslaReact def={BlockCityDef} {...props} />;
}
