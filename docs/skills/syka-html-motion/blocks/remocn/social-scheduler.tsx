/*
 * Social Scheduler: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/social-scheduler
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A post composer types a draft, attaches media, picks a time slot, and a toast confirms the schedule.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { SocialScheduler as deRemocn } from "./social-scheduler.remocn.js";

export const SocialSchedulerDef: DefRemocn = { name: "social-scheduler", tipo: "componente", componente: deRemocn, fps: 30, frames: 228, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SocialSchedulerProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** Handle; por defecto "remocn" */
  handle?: string;
  /** Week label; por defecto "Oct 26 – 30, 2026" */
  weekLabel?: string;
  /** Pick; por defecto 1; de 0 a 10 */
  pick?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): text, brand, handle, followers, mediaSrc, networks, slots, pick, queue, weekLabel, days, theme, accent, speed, ground, groundParams. */
export default function SocialScheduler(props: IslaProps & { props?: SocialSchedulerProps }) {
  return <IslaGsh def={SocialSchedulerDef} {...props} />;
}
