/*
 * Status Page: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/status-page
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A status page builds 90-day uptime strips, resolves its banner, then a cursor hovers two incident bars.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { StatusPage as deRemocn } from "./status-page.remocn.js";

export const StatusPageDef: DefRemocn = { name: "status-page", tipo: "componente", componente: deRemocn, fps: 30, frames: 240, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StatusPageProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** Url; por defecto "status.remocn.dev" */
  url?: string;
  /** Year; por defecto 2026; de 0 a 6078 */
  year?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): brand, url, components, hover, year, accent, speed, theme, ground, groundParams. */
export default function StatusPage(props: IslaProps & { props?: StatusPageProps }) {
  return <IslaGsh def={StatusPageDef} {...props} />;
}
