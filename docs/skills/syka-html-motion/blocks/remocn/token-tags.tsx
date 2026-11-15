/*
 * Token Tags: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/token-tags
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * The UI washes out around one area and leader lines run from its elements to dark chips naming their design tokens
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TokenTags as deRemocn } from "./token-tags.remocn.js";

export const TokenTagsDef: DefRemocn = { name: "token-tags", tipo: "componente", componente: deRemocn, fps: 30, frames: 88, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TokenTagsProps = {
  /** Leaders; por defecto "#0E121B" */
  lineColor?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  /** Stagger; por defecto 6; de 1 a 12 */
  stagger?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, tokens, focus, lineColor, background, stagger, speed. */
export default function TokenTags(props: IslaProps & { props?: TokenTagsProps }) {
  return <IslaReact def={TokenTagsDef} {...props} />;
}
