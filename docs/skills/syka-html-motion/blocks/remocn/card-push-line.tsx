/*
 * Card Push Line: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/card-push-line
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A headline lands, then the camera pushes in on a prompt card that types a slash command and prompt.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CardPushLine as deRemocn } from "./card-push-line.remocn.js";

export const CardPushLineDef: DefRemocn = { name: "card-push-line", tipo: "componente", componente: deRemocn, fps: 30, frames: 144, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CardPushLineProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Line; por defecto "You can just write it" */
  line?: string;
  /** Command; por defecto "/launch-video" */
  command?: string;
  /** Prompt; por defecto "a teaser for the 2.0 release" */
  prompt?: string;
  /** Placeholder; por defecto "Describe your launch…" */
  placeholder?: string;
  /** Model label; por defecto "Remocn 1" */
  modelLabel?: string;
  /** Chip label; por defecto "Brand kit" */
  chipLabel?: string;
  /** Attach name; por defecto "release-notes-2.0.md" */
  attachName?: string;
  /** Attach meta; por defecto "Markdown · 18 KB" */
  attachMeta?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): line, command, prompt, placeholder, modelLabel, chipLabel, attachName, attachMeta, accent, ink, background, theme, ground, groundParams. */
export default function CardPushLine(props: IslaProps & { props?: CardPushLineProps }) {
  return <IslaGsh def={CardPushLineDef} {...props} />;
}
