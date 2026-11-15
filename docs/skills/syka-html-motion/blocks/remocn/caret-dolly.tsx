/*
 * Caret Dolly: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caret-dolly
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans) y el cuadro lo da el playhead.
 * A prompt box types a request while the camera dollies along the caret and punches in on one phrase.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CaretDolly as deRemocn } from "./caret-dolly.remocn.js";

export const CaretDollyDef: DefRemocn = { name: "caret-dolly", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CaretDollyProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prompt; por defecto "Make a launch video for our new app with a bold title, product shots and a calm ending" */
  prompt?: string;
  /** Focus; por defecto "launch video" */
  focus?: string;
  /** Chip label; por defecto "Video" */
  chipLabel?: string;
  /** Model label; por defecto "Remocn 1" */
  modelLabel?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): prompt, focus, chipLabel, modelLabel, accent, ink, background, theme, ground, groundParams. */
export default function CaretDolly(props: IslaProps & { props?: CaretDollyProps }) {
  return <IslaGsh def={CaretDollyDef} {...props} />;
}
