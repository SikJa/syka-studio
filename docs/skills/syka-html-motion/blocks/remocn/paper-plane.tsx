/*
 * Paper Plane: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/paper-plane
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Fraunces -> Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A paper plane flies a dotted path past three stops and lands as the full stop of the wordmark.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PaperPlane as deRemocn } from "./paper-plane.remocn.js";

export const PaperPlaneDef: DefRemocn = { name: "paper-plane", tipo: "componente", componente: deRemocn, fps: 30, frames: 220, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PaperPlaneProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Url; por defecto "remocn.dev" */
  url?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): steps, logo, url, accent, speed, theme. */
export default function PaperPlane(props: IslaProps & { props?: PaperPlaneProps }) {
  return <IslaReact def={PaperPlaneDef} {...props} />;
}
