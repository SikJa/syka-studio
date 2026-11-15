/*
 * Live Dashboard: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/live-dashboard
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A payments dashboard animates its stats, chart and recent activity feed
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { LiveDashboard as deRemocn } from "./live-dashboard.remocn.js";

export const LiveDashboardDef: DefRemocn = { name: "live-dashboard", tipo: "componente", componente: deRemocn, fps: 30, frames: 190, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LiveDashboardProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Today" */
  title?: string;
  /** Workspace; por defecto "Kitebase" */
  workspace?: string;
  /** Currency; por defecto "USD" */
  currency?: string;
  /** Change; por defecto 15.1; de 0 a 45.3 */
  change?: number;
  /** Visitors; por defecto 128; de 0 a 384 */
  visitors?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, workspace, series, change, metrics, live, payments, visitors, currency, accent, speed, theme, ground, groundParams. */
export default function LiveDashboard(props: IslaProps & { props?: LiveDashboardProps }) {
  return <IslaGsh def={LiveDashboardDef} {...props} />;
}
