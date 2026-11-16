/*
 * Smash Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/smash-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Rubik -> Inter) y el cuadro lo da el playhead.
 * A giant numeral hard-cuts up through larger values between corners and lands beside a small caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SmashCount as deRemocn } from "./smash-count.remocn.js";

export const SmashCountDef: DefRemocn = { name: "smash-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SmashCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "scenes, zero keyframes" */
  label?: string;
  /** Value; por defecto 64; de 0 a 192 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Cuts; por defecto 6; de 0 a 18 */
  cuts?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, cuts, prefix, suffix, label, accent, background, speed, theme. */
export default function SmashCount(props: IslaProps & { props?: SmashCountProps }) {
  return <IslaReact def={SmashCountDef} {...props} />;
}
