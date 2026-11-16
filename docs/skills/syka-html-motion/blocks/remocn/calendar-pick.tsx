/*
 * Calendar Pick: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/calendar-pick
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Onest) y el cuadro lo da el playhead.
 * A month calendar picks a launch day, tagging dates with small event labels
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CalendarPick as deRemocn } from "./calendar-pick.remocn.js";

export const CalendarPickDef: DefRemocn = { name: "calendar-pick", tipo: "componente", componente: deRemocn, fps: 30, frames: 168, width: 1280, height: 720, fuentes: ["Geist Mono","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CalendarPickProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#F26A2E" */
  accent?: string;
  /** Title; por defecto "Launch day, booked." */
  title?: string;
  /** Month; por defecto "June" */
  month?: string;
  /** Year; por defecto "2026" */
  year?: string;
  /** Time range; por defecto "10:00 AM – 4:00 PM" */
  timeRange?: string;
  /** Event label; por defecto "Launch" */
  eventLabel?: string;
  /** First weekday; por defecto 0; de 0 a 10 */
  firstWeekday?: number;
  /** Days in month; por defecto 30; de 0 a 90 */
  daysInMonth?: number;
  /** Today; por defecto 9; de 0 a 27 */
  today?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, title, month, year, firstWeekday, daysInMonth, today, pickDay, timeRange, eventLabel, busyDays, ground, groundParams. */
export default function CalendarPick(props: IslaProps & { props?: CalendarPickProps }) {
  return <IslaGsh def={CalendarPickDef} {...props} />;
}
