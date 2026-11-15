/*
 * Terminal Cursor Zoom: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/terminal-cursor-zoom
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * Camera locked to the typing cursor, dollying across a terminal as a command types at high zoom
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TerminalCursorZoom as deRemocn } from "./terminal-cursor-zoom.remocn.js";

export const TerminalCursorZoomDef: DefRemocn = { name: "terminal-cursor-zoom", tipo: "componente", componente: deRemocn, fps: 30, frames: 90, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TerminalCursorZoomProps = {
  /** Command; por defecto "npx shadcn add @remocn/terminal-cursor-zoom" */
  command?: string;
  /** Zoom; por defecto 2.8; de 1 a 4 */
  zoom?: number;
  /** Font size; por defecto 20; de 10 a 32 */
  fontSize?: number;
  /** Prompt; por defecto "$" */
  prompt?: string;
  /** Title; por defecto "~/code/remocn-demo" */
  title?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): command, zoom, fontSize, prompt, title, charsPerFrame, chunkSize, speed, className. */
export default function TerminalCursorZoom(props: IslaProps & { props?: TerminalCursorZoomProps }) {
  return <IslaReact def={TerminalCursorZoomDef} {...props} />;
}
