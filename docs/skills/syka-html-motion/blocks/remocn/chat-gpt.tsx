/*
 * ChatGPT: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chat-gpt
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Inter) y el cuadro lo da el playhead.
 * Animated ChatGPT composer that types a prompt and morphs the voice button into a send button
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChatGpt as deRemocn } from "./chat-gpt.remocn.js";

export const ChatGptDef: DefRemocn = { name: "chat-gpt", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChatGptProps = {
  /** Greeting; por defecto "What's on your mind today?" */
  greeting?: string;
  /** Placeholder; por defecto "Ask anything" */
  placeholder?: string;
  /** Prompt; por defecto "Make a sunset over a calm ocean" */
  prompt?: string;
  /** Accent; por defecto "#2F6FED" */
  accentColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): greeting, placeholder, prompt, accentColor, speed. */
export default function ChatGpt(props: IslaProps & { props?: ChatGptProps }) {
  return <IslaReact def={ChatGptDef} {...props} />;
}
