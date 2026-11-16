/*
 * Share Donut: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/share-donut
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (DMSans -> Figtree, Fraunces -> Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A gradient donut sweeps around to 38% with competitor shares labeled outside
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ShareDonut as deRemocn } from "./share-donut.remocn.js";

export const ShareDonutDef: DefRemocn = { name: "share-donut", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Figtree","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ShareDonutProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Highlight; por defecto 0; de 0 a 10 */
  highlight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): segments, highlight, accent, theme, speed. */
export default function ShareDonut(props: IslaProps & { props?: ShareDonutProps }) {
  return <IslaReact def={ShareDonutDef} {...props} />;
}
