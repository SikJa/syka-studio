/*
 * Telegram Chat Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/telegram-chat-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Telegram-styled conversation with tailed bubbles, delivery checks, typing status, and reaction chips
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TelegramChatFlow as deRemocn } from "./telegram-chat-flow.remocn.js";

export const TelegramChatFlowDef: DefRemocn = { name: "telegram-chat-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 360, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): messages, contact, accentColor, speed, theme. */
export default function TelegramChatFlow(props: IslaProps) {
  return <IslaReact def={TelegramChatFlowDef} {...props} />;
}
