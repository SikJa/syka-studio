/*
 * Stat Rail: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stat-rail
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Serif, InterTight -> Inter, Manrope) y el cuadro lo da el playhead.
 * A headline card shrinks over scenery while a rail of stats steps through on the left.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { StatRail as deRemocn } from "./stat-rail.remocn.js";

export const StatRailDef: DefRemocn = { name: "stat-rail", tipo: "componente", componente: deRemocn, fps: 30, frames: 144, width: 1280, height: 720, fuentes: ["Instrument Serif","Inter","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StatRailProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Tagline; por defecto "The *future* of launch video is code" */
  tagline?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): stats, image, tagline, theme, background, accent, card, faded, ground, groundParams. */
export default function StatRail(props: IslaProps & { props?: StatRailProps }) {
  return <IslaGsh def={StatRailDef} {...props} />;
}
