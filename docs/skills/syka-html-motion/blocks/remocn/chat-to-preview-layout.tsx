/*
 * Chat to Preview Layout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chat-to-preview-layout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A two-column split where the chat column shrinks and the preview column expands, for showing an agent building something
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChatToPreviewLayout as deRemocn } from "./chat-to-preview-layout.remocn.js";

export const ChatToPreviewLayoutDef: DefRemocn = { name: "chat-to-preview-layout", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChatToPreviewLayoutProps = {
  /** Start chat ratio; por defecto 0.5; de 0.1 a 0.9 */
  startChatRatio?: number;
  /** End chat ratio; por defecto 0.25; de 0.05 a 0.9 */
  endChatRatio?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): chat, preview, startChatRatio, endChatRatio, speed, className. */
export default function ChatToPreviewLayout(props: IslaProps & { props?: ChatToPreviewLayoutProps }) {
  return <IslaReact def={ChatToPreviewLayoutDef} {...props} />;
}
