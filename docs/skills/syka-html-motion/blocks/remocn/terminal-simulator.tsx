/*
 * Terminal Simulator: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/terminal-simulator
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * A console window that types out commands and rolls older lines off the top
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TerminalSimulator as deRemocn } from "./terminal-simulator.remocn.js";

export const TerminalSimulatorDef: DefRemocn = { name: "terminal-simulator", tipo: "componente", componente: deRemocn, fps: 30, frames: 240, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TerminalSimulatorProps = {
  /** Prompt; por defecto "$" */
  prompt?: string;
  /** Title; por defecto "~/projects/remocn" */
  title?: string;
  /** Background; por defecto "#0a0a0a" */
  background?: string;
  /** Chrome color; por defecto "#1a1a1a" */
  chromeColor?: string;
  /** Font size; por defecto 18; de 10 a 32 */
  fontSize?: number;
  /** Chars / frame; por defecto 1; de 0.25 a 6 */
  charsPerFrame?: number;
  /** Chunk size; por defecto 1; de 1 a 20 */
  chunkSize?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): lines, prompt, title, background, chromeColor, fontSize, charsPerFrame, chunkSize, speed, className. */
export default function TerminalSimulator(props: IslaProps & { props?: TerminalSimulatorProps }) {
  return <IslaReact def={TerminalSimulatorDef} {...props} />;
}
