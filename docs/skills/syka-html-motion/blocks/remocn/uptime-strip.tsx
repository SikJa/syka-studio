/*
 * Uptime Strip: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/uptime-strip
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * A strip of ticks fills in green with a few incident bars, then an uptime figure types out beside an italic word.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { UptimeStrip as deRemocn } from "./uptime-strip.remocn.js";

export const UptimeStripDef: DefRemocn = { name: "uptime-strip", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type UptimeStripProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "99.99%" */
  value?: string;
  /** Label; por defecto "uptime" */
  label?: string;
  /** Days; por defecto 90; de 0 a 270 */
  days?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, days, incidents, label, accent, theme, speed. */
export default function UptimeStrip(props: IslaProps & { props?: UptimeStripProps }) {
  return <IslaReact def={UptimeStripDef} {...props} />;
}
