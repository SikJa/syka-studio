/*
 * Spell Out: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/spell-out
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Nunito) y el cuadro lo da el playhead.
 * Letters drop in one at a time with hyphens between them, then close into the word with a line beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SpellOut as deRemocn } from "./spell-out.remocn.js";

export const SpellOutDef: DefRemocn = { name: "spell-out", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Nunito"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SpellOutProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Name; por defecto "remocn" */
  name?: string;
  /** Line; por defecto "Say it once. Remember it." */
  line?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, line, accent, background, speed, theme. */
export default function SpellOut(props: IslaProps & { props?: SpellOutProps }) {
  return <IslaReact def={SpellOutDef} {...props} />;
}
