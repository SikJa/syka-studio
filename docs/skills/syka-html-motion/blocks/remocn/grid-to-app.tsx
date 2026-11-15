/*
 * Grid to App: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/grid-to-app
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (DMMono -> Geist Mono, InterTight -> Inter) y el cuadro lo da el playhead.
 * A product grid expands into a store admin app with sidebar and product catalogue
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GridToApp as deRemocn } from "./grid-to-app.remocn.js";

export const GridToAppDef: DefRemocn = { name: "grid-to-app", tipo: "componente", componente: deRemocn, fps: 30, frames: 132, width: 1280, height: 720, fuentes: ["Geist Mono","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GridToAppProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#ff6a2b" */
  accent?: string;
  /** Store name; por defecto "Studio Goods" */
  storeName?: string;
  /** Page title; por defecto "Products" */
  pageTitle?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, storeName, pageTitle, images, products, ground, groundParams. */
export default function GridToApp(props: IslaProps & { props?: GridToAppProps }) {
  return <IslaGsh def={GridToAppDef} {...props} />;
}
