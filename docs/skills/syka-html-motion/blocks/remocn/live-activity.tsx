/*
 * Live Activity: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/live-activity
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A phone island blooms into a live activity with a progress bar and countdown, then finishes with a check.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { LiveActivity as deRemocn } from "./live-activity.remocn.js";

export const LiveActivityDef: DefRemocn = { name: "live-activity", tipo: "componente", componente: deRemocn, fps: 30, frames: 285, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LiveActivityProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Date; por defecto "Tuesday, October 24" */
  date?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): status, date, accent, speed, theme, ground, groundParams. */
export default function LiveActivity(props: IslaProps & { props?: LiveActivityProps }) {
  return <IslaGsh def={LiveActivityDef} {...props} />;
}
