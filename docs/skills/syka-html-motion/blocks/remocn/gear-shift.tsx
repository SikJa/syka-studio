/*
 * Gear Shift: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/gear-shift
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (PlusJakartaSans -> Figtree) y el cuadro lo da el playhead.
 * A big 42 shifts up through numbered gear steps on a teal panel with a caption
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { GearShift as deRemocn } from "./gear-shift.remocn.js";

export const GearShiftDef: DefRemocn = { name: "gear-shift", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GearShiftProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "scenes in one launch film" */
  label?: string;
  /** Value; por defecto 42; de 0 a 126 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  /** Gears; por defecto 4; de 0 a 12 */
  gears?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, decimals, prefix, suffix, label, gears, accent, background, speed, theme. */
export default function GearShift(props: IslaProps & { props?: GearShiftProps }) {
  return <IslaReact def={GearShiftDef} {...props} />;
}
