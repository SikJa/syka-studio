/*
 * World Signups: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/world-signups
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A dotted world map pings signup locations next to a rolling signup counter and live feed
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { WorldSignups as deRemocn } from "./world-signups.remocn.js";

export const WorldSignupsDef: DefRemocn = { name: "world-signups", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WorldSignupsProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Signups around the world" */
  title?: string;
  /** Counter label; por defecto "Signups today" */
  counterLabel?: string;
  /** Delta; por defecto "+18.2% vs. yesterday" */
  delta?: string;
  /** Start count; por defecto 12847; de 0 a 38541 */
  startCount?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): signups, startCount, countries, title, counterLabel, delta, theme, accent, speed, ground, groundParams. */
export default function WorldSignups(props: IslaProps & { props?: WorldSignupsProps }) {
  return <IslaGsh def={WorldSignupsDef} {...props} />;
}
