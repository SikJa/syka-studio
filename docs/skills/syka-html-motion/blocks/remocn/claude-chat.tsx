/*
 * Claude Chat: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/claude-chat
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Inter) y el cuadro lo da el playhead.
 * Animated Claude chat input that types a prompt and morphs the waveform button into a send button
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ClaudeChat as deRemocn } from "./claude-chat.remocn.js";

export const ClaudeChatDef: DefRemocn = { name: "claude-chat", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ClaudeChatProps = {
  /** Greeting; por defecto "Back at it, Dima" */
  greeting?: string;
  /** Placeholder; por defecto "Try: draft an email · summarize a doc · plan your week" */
  placeholder?: string;
  /** Prompt; por defecto "Draft a launch tweet for our new release" */
  prompt?: string;
  /** Model; por defecto "Opus 4.8" */
  modelName?: string;
  /** Tier; por defecto "Max" */
  modelTier?: string;
  /** Accent; por defecto "#D97757" */
  accentColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): greeting, placeholder, prompt, modelName, modelTier, accentColor, speed. */
export default function ClaudeChat(props: IslaProps & { props?: ClaudeChatProps }) {
  return <IslaReact def={ClaudeChatDef} {...props} />;
}
