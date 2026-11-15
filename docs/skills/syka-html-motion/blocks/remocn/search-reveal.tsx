/*
 * Search Reveal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/search-reveal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Construction circles expand into a search field, type your product name, and reveal an abstract graphic panel
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SearchReveal as deRemocn } from "./search-reveal.remocn.js";

export const SearchRevealDef: DefRemocn = { name: "search-reveal", tipo: "componente", componente: deRemocn, fps: 30, frames: 108, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SearchRevealProps = {
  /** Search text; por defecto "remocn" */
  text?: string;
  /** Field width; por defecto 464; de 320 a 640 */
  fieldWidth?: number;
  /** Font size; por defecto 34; de 18 a 54 */
  fontSize?: number;
  /** Frames per character; por defecto 4; de 1 a 12 */
  framesPerCharacter?: number;
  /** Graphic panel; por defecto true */
  showPanel?: boolean;
  /** Construction guides; por defecto true */
  showGuides?: boolean;
  /** Text and markers; por defecto "#26232b" */
  color?: string;
  /** Search field; por defecto "#ffffff" */
  fieldColor?: string;
  /** Circles and search icon; por defecto "#cbc5cf" */
  ringColor?: string;
  /** Panel color; por defecto "#a800b7" */
  panelColor?: string;
  /** Graphic accents; por defecto "#e8f99a" */
  accentColor?: string;
  /** Background; por defecto "#f5f1f5" */
  backgroundColor?: string;
  /** Static final pose; por defecto false */
  reducedMotion?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): text, fieldWidth, fontSize, framesPerCharacter, showPanel, showGuides, color, fieldColor, ringColor, panelColor, accentColor, backgroundColor, speed, reducedMotion, className. */
export default function SearchReveal(props: IslaProps & { props?: SearchRevealProps }) {
  return <IslaReact def={SearchRevealDef} {...props} />;
}
