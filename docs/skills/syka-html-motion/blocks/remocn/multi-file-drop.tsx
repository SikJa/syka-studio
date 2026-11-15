/*
 * Multi File Drop: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/multi-file-drop
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk, JetBrainsMono -> Geist Mono) y el cuadro lo da el playhead.
 * A fan of files flies into a prompt box, deals into slots, finishes uploading, then the cursor presses send.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MultiFileDrop as deRemocn } from "./multi-file-drop.remocn.js";

export const MultiFileDropDef: DefRemocn = { name: "multi-file-drop", tipo: "componente", componente: deRemocn, fps: 30, frames: 144, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MultiFileDropProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Heading; por defecto "What are we launching?" */
  heading?: string;
  /** Prompt; por defecto "Build a launch page for v2 with a hero video, a pricing table and a waitlist." */
  prompt?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, heading, prompt, files, resolveOrder, ground, groundParams. */
export default function MultiFileDrop(props: IslaProps & { props?: MultiFileDropProps }) {
  return <IslaGsh def={MultiFileDropDef} {...props} />;
}
