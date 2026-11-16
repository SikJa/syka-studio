/*
 * CTA Collapse Mark: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cta-collapse-mark
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Manrope) y el cuadro lo da el playhead.
 * A call to action collapses into pixels that rebuild the Remocn wordmark, with a URL beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CtaCollapseMark as deRemocn } from "./cta-collapse-mark.remocn.js";

export const CtaCollapseMarkDef: DefRemocn = { name: "cta-collapse-mark", tipo: "componente", componente: deRemocn, fps: 30, frames: 138, width: 1280, height: 720, fuentes: ["Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CtaCollapseMarkProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Cta; por defecto "Ship your first launch film" */
  cta?: string;
  /** Url; por defecto "remocn.dev" */
  url?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, cta, url, ground, groundParams. */
export default function CtaCollapseMark(props: IslaProps & { props?: CtaCollapseMarkProps }) {
  return <IslaGsh def={CtaCollapseMarkDef} {...props} />;
}
