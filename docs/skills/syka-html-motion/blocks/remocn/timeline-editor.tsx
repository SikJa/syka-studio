/*
 * Timeline Editor: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/timeline-editor
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk, JetBrainsMono -> Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A video editor drops clips onto a timeline, scrubs the preview, then exports with a progress panel.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { TimelineEditor as deRemocn } from "./timeline-editor.remocn.js";

export const TimelineEditorDef: DefRemocn = { name: "timeline-editor", tipo: "componente", componente: deRemocn, fps: 30, frames: 360, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TimelineEditorProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Project name; por defecto "Launch video" */
  projectName?: string;
  /** Title; por defecto "Meet remocn" */
  title?: string;
  /** Audio name; por defecto "soundtrack.wav" */
  audioName?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): clips, projectName, title, audioName, accent, speed, theme, ground, groundParams. */
export default function TimelineEditor(props: IslaProps & { props?: TimelineEditorProps }) {
  return <IslaGsh def={TimelineEditorDef} {...props} />;
}
