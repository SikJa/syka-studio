/*
 * Flash Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flash-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A counter lands on 3,600 with a camera-flash pop, an exposure eyebrow in the corner
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FlashCount as deRemocn } from "./flash-count.remocn.js";

export const FlashCountDef: DefRemocn = { name: "flash-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FlashCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "frames in a two‑minute launch film" */
  label?: string;
  /** Eyebrow; por defecto "f/8  ·  1/250 s" */
  eyebrow?: string;
  /** Value; por defecto 3600; de 0 a 10800 */
  value?: number;
  /** From; por defecto 120; de 0 a 360 */
  from?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  /** Flash at; por defecto 54; de 0 a 162 */
  flashAt?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, label, eyebrow, flashAt, accent, background, speed, theme. */
export default function FlashCount(props: IslaProps & { props?: FlashCountProps }) {
  return <IslaReact def={FlashCountDef} {...props} />;
}
