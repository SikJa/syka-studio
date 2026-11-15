/*
 * Glow Born Card: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/glow-born-card
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A glow condenses into an import dialog next to a split headline, then a field types and a button confirms.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GlowBornCard as deRemocn } from "./glow-born-card.remocn.js";

export const GlowBornCardDef: DefRemocn = { name: "glow-born-card", tipo: "componente", componente: deRemocn, fps: 30, frames: 136, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GlowBornCardProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#45f0d6" */
  accent?: string;
  /** Primary; por defecto "#3B5BFD" */
  primary?: string;
  /** Before; por defecto "Or import a scene from" */
  before?: string;
  /** After; por defecto "your repo" */
  after?: string;
  /** Title; por defecto "Import from repository" */
  title?: string;
  /** Label; por defecto "Repository" */
  label?: string;
  /** Value; por defecto "lumen-labs/launch" */
  value?: string;
  /** Hint; por defecto "Public or private, any branch" */
  hint?: string;
  /** Branch; por defecto "main · 214 commits · 3h ago" */
  branch?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, primary, before, after, title, label, value, hint, branch, ground, groundParams. */
export default function GlowBornCard(props: IslaProps & { props?: GlowBornCardProps }) {
  return <IslaGsh def={GlowBornCardDef} {...props} />;
}
