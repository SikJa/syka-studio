/*
 * Phone Trio: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/phone-trio
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Three phones rise side by side: a profile, a scrolling photo feed and a banner announcing the portfolio is live.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PhoneTrio as deRemocn } from "./phone-trio.remocn.js";

export const PhoneTrioDef: DefRemocn = { name: "phone-trio", tipo: "componente", componente: deRemocn, fps: 30, frames: 132, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PhoneTrioProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#ff5a36" */
  accent?: string;
  /** Name; por defecto "Ines Marlow" */
  name?: string;
  /** Handle; por defecto "ines.marlow" */
  handle?: string;
  /** Role; por defecto "Motion designer" */
  role?: string;
  /** Headline; por defecto "Driven by motion, obsessed with the" */
  headline?: string;
  /** Accent word; por defecto "seamless." */
  accentWord?: string;
  /** Live label; por defecto "Portfolio is live" */
  liveLabel?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, name, handle, role, headline, accentWord, images, skills, liveLabel, ground, groundParams. */
export default function PhoneTrio(props: IslaProps & { props?: PhoneTrioProps }) {
  return <IslaGsh def={PhoneTrioDef} {...props} />;
}
