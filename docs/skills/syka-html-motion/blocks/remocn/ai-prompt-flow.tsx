/*
 * AI Prompt Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/ai-prompt-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A full prompt-to-answer scene — the prompt types itself, the button runs to loading, a skeleton reveals, and the answer crossfades in
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AiPromptFlow as deRemocn } from "./ai-prompt-flow.remocn.js";

export const AiPromptFlowDef: DefRemocn = { name: "ai-prompt-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 230, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): prompt, buttonLabel, answerLines, toastTitle, theme. */
export default function AiPromptFlow(props: IslaProps) {
  return <IslaReact def={AiPromptFlowDef} {...props} />;
}
