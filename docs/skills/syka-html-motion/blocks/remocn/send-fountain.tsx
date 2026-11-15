/*
 * Send Fountain: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/send-fountain
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Onest) y el cuadro lo da el playhead.
 * A launch board dashboard fills with a video, signup bars, a metric and asset tiles
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { SendFountain as deRemocn } from "./send-fountain.remocn.js";

export const SendFountainDef: DefRemocn = { name: "send-fountain", tipo: "componente", componente: deRemocn, fps: 30, frames: 144, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SendFountainProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#ff5a1f" */
  accent?: string;
  /** Prompt; por defecto "Build a launch dashboard for the v2 release" */
  prompt?: string;
  /** App title; por defecto "Launch board" */
  appTitle?: string;
  /** Hero title; por defecto "Launch film" */
  heroTitle?: string;
  /** Stat label; por defecto "Weekly active" */
  statLabel?: string;
  /** Stat delta; por defecto "+18%" */
  statDelta?: string;
  /** Stat; por defecto 47200; de 0 a 141600 */
  stat?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, prompt, appTitle, heroTitle, stat, statLabel, statDelta, images, ground, groundParams. */
export default function SendFountain(props: IslaProps & { props?: SendFountainProps }) {
  return <IslaGsh def={SendFountainDef} {...props} />;
}
