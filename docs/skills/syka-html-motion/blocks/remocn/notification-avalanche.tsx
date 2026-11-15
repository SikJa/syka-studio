/*
 * Notification Avalanche: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/notification-avalanche
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * Notifications arrive faster and faster on a phone, group into a stack, then clear to a calm caught-up message.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { NotificationAvalanche as deRemocn } from "./notification-avalanche.remocn.js";

export const NotificationAvalancheDef: DefRemocn = { name: "notification-avalanche", tipo: "componente", componente: deRemocn, fps: 30, frames: 125, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NotificationAvalancheProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Clear label; por defecto "All caught up." */
  clearLabel?: string;
  /** Clear sub label; por defecto "remocn sorted 128 notifications" */
  clearSubLabel?: string;
  /** Counter label; por defecto "unread before 10 am" */
  counterLabel?: string;
  /** Surface; por defecto "phone" */
  surface?: "phone" | "desktop";
  /** Total; por defecto 128; de 0 a 384 */
  total?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): notifications, clearLabel, clearSubLabel, total, counterLabel, surface, wallpaper, accent, speed, theme, ground, groundParams. */
export default function NotificationAvalanche(props: IslaProps & { props?: NotificationAvalancheProps }) {
  return <IslaGsh def={NotificationAvalancheDef} {...props} />;
}
