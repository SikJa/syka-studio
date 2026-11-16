/*
 * Free As In: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/free-as-in
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (AlbertSans -> Inter) y el cuadro lo da el playhead.
 * A big word is glossed line by line, each new line pushing the last one up.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FreeAsIn as deRemocn } from "./free-as-in.remocn.js";

export const FreeAsInDef: DefRemocn = { name: "free-as-in", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FreeAsInProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Word; por defecto "Free" */
  word?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): word, glosses, accent, background, speed, theme. */
export default function FreeAsIn(props: IslaProps & { props?: FreeAsInProps }) {
  return <IslaReact def={FreeAsInDef} {...props} />;
}
