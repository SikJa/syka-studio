/*
 * Slim Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/slim-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Anton -> Archivo Black) y el cuadro lo da el playhead.
 * A slim outlined numeral counts down as a wavy fill drains out of it, beside a condensed caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SlimCount as deRemocn } from "./slim-count.remocn.js";

export const SlimCountDef: DefRemocn = { name: "slim-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Archivo Black"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SlimCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "Keyframes left to set by hand" */
  label?: string;
  /** Value; por defecto 0; de 0 a 10 */
  value?: number;
  /** From; por defecto 100; de 0 a 300 */
  from?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, label, accent, background, speed, theme. */
export default function SlimCount(props: IslaProps & { props?: SlimCountProps }) {
  return <IslaReact def={SlimCountDef} {...props} />;
}
