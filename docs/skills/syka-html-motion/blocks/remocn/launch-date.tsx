/*
 * Launch Date: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/launch-date
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * A calendar month draws itself, days sweep on and the launch date glows in a ring
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LaunchDate as deRemocn } from "./launch-date.remocn.js";

export const LaunchDateDef: DefRemocn = { name: "launch-date", tipo: "componente", componente: deRemocn, fps: 30, frames: 195, width: 1280, height: 720, fuentes: ["Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LaunchDateProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Coming soon" */
  label?: string;
  /** Order; por defecto "month-day" */
  order?: "month-day" | "day-month";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): date, label, order, accent, speed, theme. */
export default function LaunchDate(props: IslaProps & { props?: LaunchDateProps }) {
  return <IslaReact def={LaunchDateDef} {...props} />;
}
