/*
 * Roadmap Timeline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/roadmap-timeline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * A project roadmap draws its bars, a cursor drags one later while dependents shift, then a toast confirms.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { RoadmapTimeline as deRemocn } from "./roadmap-timeline.remocn.js";

export const RoadmapTimelineDef: DefRemocn = { name: "roadmap-timeline", tipo: "componente", componente: deRemocn, fps: 30, frames: 190, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RoadmapTimelineProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Today; por defecto "Aug 26" */
  today?: string;
  /** Drag project; por defecto "Public API" */
  dragProject?: string;
  /** Title; por defecto "Roadmap · H2 2026" */
  title?: string;
  /** Workspace; por defecto "remocn" */
  workspace?: string;
  /** Drag days; por defecto 14; de 0 a 42 */
  dragDays?: number;
  /** Start month; por defecto 6; de 0 a 18 */
  startMonth?: number;
  /** Month count; por defecto 5; de 0 a 15 */
  monthCount?: number;
  /** Year; por defecto 2026; de 0 a 6078 */
  year?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): projects, milestone, today, dragProject, dragDays, startMonth, monthCount, year, title, workspace, theme, accent, speed, ground, groundParams. */
export default function RoadmapTimeline(props: IslaProps & { props?: RoadmapTimelineProps }) {
  return <IslaGsh def={RoadmapTimelineDef} {...props} />;
}
