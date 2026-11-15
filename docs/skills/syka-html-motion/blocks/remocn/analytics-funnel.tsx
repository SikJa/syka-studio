/*
 * Analytics Funnel: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/analytics-funnel
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * An activation funnel chart steps down while a tooltip shows breakdowns
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { AnalyticsFunnel as deRemocn } from "./analytics-funnel.remocn.js";

export const AnalyticsFunnelDef: DefRemocn = { name: "analytics-funnel", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AnalyticsFunnelProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Activation funnel" */
  title?: string;
  /** Variant label; por defecto "New onboarding" */
  variantLabel?: string;
  /** Date range; por defecto "Last 30 days" */
  dateRange?: string;
  /** Tooltip step; por defecto 2; de 0 a 10 */
  tooltipStep?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): steps, title, variantLabel, tooltipStep, breakdown, dateRange, theme, accent, speed, ground, groundParams. */
export default function AnalyticsFunnel(props: IslaProps & { props?: AnalyticsFunnelProps }) {
  return <IslaGsh def={AnalyticsFunnelDef} {...props} />;
}
