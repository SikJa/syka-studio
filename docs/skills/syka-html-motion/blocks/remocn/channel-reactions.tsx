/*
 * Channel Reactions: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/channel-reactions
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A team chat channel where a launch message collects emoji reactions and replies
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { ChannelReactions as deRemocn } from "./channel-reactions.remocn.js";

export const ChannelReactionsDef: DefRemocn = { name: "channel-reactions", tipo: "componente", componente: deRemocn, fps: 30, frames: 220, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChannelReactionsProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Message; por defecto "remocn v2 is live. Thirty new components, a captions tab, and a studio that renders right in your browser. Take it for a spin:" */
  message?: string;
  /** Workspace; por defecto "remocn" */
  workspace?: string;
  /** Channel; por defecto "launch" */
  channel?: string;
  /** Headline; por defecto "Launch day, live" */
  headline?: string;
  /** Reply count; por defecto 14; de 0 a 42 */
  replyCount?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): author, message, link, image, reactions, replies, replyCount, workspace, channel, headline, theme, accent, speed, ground, groundParams. */
export default function ChannelReactions(props: IslaProps & { props?: ChannelReactionsProps }) {
  return <IslaGsh def={ChannelReactionsDef} {...props} />;
}
