/*
 * Rim Draw Card: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/rim-draw-card
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Hanken Grotesk) y el cuadro lo da el playhead.
 * A line of light draws a card's rim, which then fills with a command chip, typed field and save press.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { RimDrawCard as deRemocn } from "./rim-draw-card.remocn.js";

export const RimDrawCardDef: DefRemocn = { name: "rim-draw-card", tipo: "componente", componente: deRemocn, fps: 30, frames: 138, width: 1280, height: 720, fuentes: ["Geist Mono","Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RimDrawCardProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Line; por defecto "Just tell it once." */
  line?: string;
  /** Command; por defecto "/brand-voice" */
  command?: string;
  /** Title; por defecto "Brand voice" */
  title?: string;
  /** Subtitle; por defecto "Used every time you write launch copy." */
  subtitle?: string;
  /** Label; por defecto "Instructions" */
  label?: string;
  /** Instructions; por defecto "Short, calm sentences. Name the feature first, then what it saves you." */
  instructions?: string;
  /** Action; por defecto "Save skill" */
  action?: string;
  /** Done; por defecto "Saved" */
  done?: string;
  /** Preview; por defecto "Scenes now render three times faster. Ship the reel tonight." */
  preview?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, primary, line, command, title, subtitle, label, instructions, action, limit, done, uses, preview, ground, groundParams. */
export default function RimDrawCard(props: IslaProps & { props?: RimDrawCardProps }) {
  return <IslaGsh def={RimDrawCardDef} {...props} />;
}
