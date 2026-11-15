/*
 * Ride Tracking: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ride-tracking
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A phone map draws a route, the car drives it while the ETA falls, and an arrival check lands.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { RideTracking as deRemocn } from "./ride-tracking.remocn.js";

export const RideTrackingDef: DefRemocn = { name: "ride-tracking", tipo: "componente", componente: deRemocn, fps: 30, frames: 270, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RideTrackingProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Pickup; por defecto "214 Linden St" */
  pickup?: string;
  /** Eta; por defecto 4; de 0 a 12 */
  eta?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): driver, eta, pickup, accent, speed, theme, lines, ground, groundParams. */
export default function RideTracking(props: IslaProps & { props?: RideTrackingProps }) {
  return <IslaGsh def={RideTrackingDef} {...props} />;
}
