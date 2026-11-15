/*
 * Claude Code: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/claude-code
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono) y el cuadro lo da el playhead.
 * Animated Claude Code CLI welcome screen that types a command into the terminal prompt
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ClaudeCode as deRemocn } from "./claude-code.remocn.js";

export const ClaudeCodeDef: DefRemocn = { name: "claude-code", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ClaudeCodeProps = {
  /** Title; por defecto "Claude Code v2.0.0" */
  title?: string;
  /** User name; por defecto "Remocn" */
  userName?: string;
  /** Model; por defecto "Opus 4.8 • Max 20x" */
  model?: string;
  /** Cwd; por defecto "/users/remocn/code/apps" */
  cwd?: string;
  /** Placeholder; por defecto "Try \"edit <filepath> to ...\"" */
  placeholder?: string;
  /** Prompt; por defecto "edit src/theme.ts to add a dark mode toggle" */
  prompt?: string;
  /** Accent; por defecto "#D97757" */
  accentColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, userName, model, cwd, placeholder, prompt, accentColor, speed. */
export default function ClaudeCode(props: IslaProps & { props?: ClaudeCodeProps }) {
  return <IslaReact def={ClaudeCodeDef} {...props} />;
}
