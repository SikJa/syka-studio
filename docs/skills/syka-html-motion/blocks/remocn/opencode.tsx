/*
 * OpenCode: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/opencode
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono) y el cuadro lo da el playhead.
 * Animated OpenCode TUI welcome screen that types a query into the input
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { OpenCode as deRemocn } from "./opencode.remocn.js";

export const OpencodeDef: DefRemocn = { name: "opencode", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type OpencodeProps = {
  /** Placeholder; por defecto "Ask anything... " */
  placeholder?: string;
  /** Query; por defecto "\"What is the tech stack of this project?\"" */
  query?: string;
  /** Agent; por defecto "Build" */
  agentName?: string;
  /** Model; por defecto "Kimi K2.5" */
  modelName?: string;
  /** Provider; por defecto "Moonshot AI" */
  provider?: string;
  /** Accent; por defecto "#2B7FFF" */
  accentColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): placeholder, query, agentName, modelName, provider, accentColor, speed. */
export default function Opencode(props: IslaProps & { props?: OpencodeProps }) {
  return <IslaReact def={OpencodeDef} {...props} />;
}
