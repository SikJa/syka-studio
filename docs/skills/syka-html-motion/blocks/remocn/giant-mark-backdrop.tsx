/*
 * Giant Mark Backdrop: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/giant-mark-backdrop
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans, Manrope) y el cuadro lo da el playhead.
 * A small wordmark balloons into a giant backdrop while a prompt card pops in and types.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GiantMarkBackdrop as deRemocn } from "./giant-mark-backdrop.remocn.js";

export const GiantMarkBackdropDef: DefRemocn = { name: "giant-mark-backdrop", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Instrument Sans","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GiantMarkBackdropProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prompt; por defecto "Make a launch film for our v2 release" */
  prompt?: string;
  /** Placeholder; por defecto "Describe your launch film" */
  placeholder?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, prompt, placeholder, ground, groundParams. */
export default function GiantMarkBackdrop(props: IslaProps & { props?: GiantMarkBackdropProps }) {
  return <IslaGsh def={GiantMarkBackdropDef} {...props} />;
}
