/*
 * Card Fan: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/card-fan
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Instrument Serif, Onest) y el cuadro lo da el playhead.
 * A stack of colored format cards fans out, one card lifts forward, and a caption writes in below.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CardFan as deRemocn } from "./card-fan.remocn.js";

export const CardFanDef: DefRemocn = { name: "card-fan", tipo: "componente", componente: deRemocn, fps: 30, frames: 132, width: 1280, height: 720, fuentes: ["Geist Mono","Instrument Serif","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CardFanProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Title; por defecto "Your top formats" */
  title?: string;
  /** Caption; por defecto "Launch films are 41% of this month’s renders" */
  caption?: string;
  /** Accent word; por defecto 2; de 0 a 10 */
  accentWord?: number;
  /** Pick; por defecto 0; de 0 a 10 */
  pick?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, accentWord, cards, pick, caption, theme, ink, ground, groundParams. */
export default function CardFan(props: IslaProps & { props?: CardFanProps }) {
  return <IslaGsh def={CardFanDef} {...props} />;
}
