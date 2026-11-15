/*
 * AI Answer Sources: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ai-answer-sources
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Newsreader -> Instrument Serif) y el cuadro lo da el playhead.
 * An AI answer streams in with inline citations, then a source panel opens from a cited number
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { AiAnswerSources as deRemocn } from "./ai-answer-sources.remocn.js";

export const AiAnswerSourcesDef: DefRemocn = { name: "ai-answer-sources", tipo: "componente", componente: deRemocn, fps: 30, frames: 419, width: 1280, height: 720, fuentes: ["Geist","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AiAnswerSourcesProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Query; por defecto "What is the fastest way to make a launch video?" */
  query?: string;
  /** Brand; por defecto "sift" */
  brand?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): query, sources, answer, related, brand, accent, speed, theme, ground, groundParams. */
export default function AiAnswerSources(props: IslaProps & { props?: AiAnswerSourcesProps }) {
  return <IslaGsh def={AiAnswerSourcesDef} {...props} />;
}
