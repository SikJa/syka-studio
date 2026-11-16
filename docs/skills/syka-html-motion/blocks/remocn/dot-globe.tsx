/*
 * Dot Globe: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dot-globe
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * A dotted globe spins while arcs fly between cities and a counter ticks up with each landing.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DotGlobe as deRemocn } from "./dot-globe.remocn.js";

export const DotGlobeDef: DefRemocn = { name: "dot-globe", tipo: "componente", componente: deRemocn, fps: 30, frames: 210, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DotGlobeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "Live in" */
  prefix?: string;
  /** Suffix; por defecto "countries" */
  suffix?: string;
  /** Count; por defecto 142; de 0 a 426 */
  count?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): count, prefix, suffix, routes, accent, speed, theme. */
export default function DotGlobe(props: IslaProps & { props?: DotGlobeProps }) {
  return <IslaReact def={DotGlobeDef} {...props} />;
}
