/*
 * Agent Run: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/agent-run
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A brand-neutral AI agent run that thinks, calls tools against a real-seconds timer and streams a markdown answer in bursts
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AgentRun as deRemocn } from "./agent-run.remocn.js";

export const AgentRunDef: DefRemocn = { name: "agent-run", tipo: "componente", componente: deRemocn, fps: 30, frames: 355, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AgentRunProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#2563eb" */
  accentColor?: string;
  /** Compression; por defecto 3; de 1 a 8 */
  compression?: number;
  /** Seed; por defecto 1; de 1 a 99 */
  seed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): run, theme, accentColor, compression, seed, speed, className. */
export default function AgentRun(props: IslaProps & { props?: AgentRunProps }) {
  return <IslaReact def={AgentRunDef} {...props} />;
}
