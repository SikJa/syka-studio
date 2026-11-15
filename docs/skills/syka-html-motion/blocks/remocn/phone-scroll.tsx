/*
 * Phone Scroll: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/phone-scroll
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Instrument Serif) y el cuadro lo da el playhead.
 * A phone rises and flicks a tall app screen to each scroll stop while a headline slides in beside it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PhoneScroll as deRemocn } from "./phone-scroll.remocn.js";

export const PhoneScrollDef: DefRemocn = { name: "phone-scroll", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Figtree","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PhoneScrollProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Find your next stay in two taps." */
  label?: string;
  /** Label accent; por defecto "two taps." */
  labelAccent?: string;
  /** Eyebrow; por defecto "remocn for iOS" */
  eyebrow?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): src, stops, label, labelAccent, eyebrow, children, accent, speed, theme, ground, groundParams. */
export default function PhoneScroll(props: IslaProps & { props?: PhoneScrollProps }) {
  return <IslaGsh def={PhoneScrollDef} {...props} />;
}
