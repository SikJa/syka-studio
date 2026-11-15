/*
 * iMessage Chat Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/imessage-chat-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * iMessage-styled conversation with gray incoming and blue outgoing bubbles, typing indicator, Delivered label, and tapback reactions
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ImessageChatFlow as deRemocn } from "./imessage-chat-flow.remocn.js";

export const ImessageChatFlowDef: DefRemocn = { name: "imessage-chat-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 360, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): messages, contact, accentColor, speed, theme. */
export default function ImessageChatFlow(props: IslaProps) {
  return <IslaReact def={ImessageChatFlowDef} {...props} />;
}
