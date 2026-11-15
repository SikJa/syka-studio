/*
 * Voice Agent: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/voice-agent
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Hanken Grotesk) y el cuadro lo da el playhead.
 * A voice agent call transcript streams, handles an interruption and books a table
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { VoiceAgent as deRemocn } from "./voice-agent.remocn.js";

export const VoiceAgentDef: DefRemocn = { name: "voice-agent", tipo: "componente", componente: deRemocn, fps: 30, frames: 340, width: 1280, height: 720, fuentes: ["Geist Mono","Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type VoiceAgentProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Agent name; por defecto "Ava" */
  agentName?: string;
  /** Agent role; por defecto "Fernway concierge" */
  agentRole?: string;
  /** Caller name; por defecto "Maya Chen" */
  callerName?: string;
  /** Caller line; por defecto "+1 (415) ••• 0192" */
  callerLine?: string;
  /** Summary title; por defecto "Call summary" */
  summaryTitle?: string;
  /** Summary status; por defecto "Booked" */
  summaryStatus?: string;
  /** Start seconds; por defecto 41; de 0 a 123 */
  startSeconds?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): agentName, agentRole, callerName, callerLine, turns, summaryTitle, summaryStatus, summary, startSeconds, theme, accent, speed, ground, groundParams. */
export default function VoiceAgent(props: IslaProps & { props?: VoiceAgentProps }) {
  return <IslaGsh def={VoiceAgentDef} {...props} />;
}
