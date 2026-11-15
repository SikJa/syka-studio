/*
 * App Store Listing: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/app-store-listing
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A phone storefront listing taps Get, downloads while screenshots swipe past, then the button becomes Open.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { AppStoreListing as deRemocn } from "./app-store-listing.remocn.js";

export const AppStoreListingDef: DefRemocn = { name: "app-store-listing", tipo: "componente", componente: deRemocn, fps: 30, frames: 200, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AppStoreListingProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** App name; por defecto "remocn" */
  appName?: string;
  /** Subtitle; por defecto "Launch videos, written in React" */
  subtitle?: string;
  /** Developer; por defecto "remocn Labs" */
  developer?: string;
  /** Rating count; por defecto "12K" */
  ratingCount?: string;
  /** Age rating; por defecto "4+" */
  ageRating?: string;
  /** Category; por defecto "Developer Tools" */
  category?: string;
  /** Rating; por defecto 4.8; de 0 a 14.4 */
  rating?: number;
  /** Chart rank; por defecto 3; de 0 a 10 */
  chartRank?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): appName, subtitle, developer, iconSrc, rating, ratingCount, ageRating, category, chartRank, award, screenshots, accent, speed, theme, lines, ground, groundParams. */
export default function AppStoreListing(props: IslaProps & { props?: AppStoreListingProps }) {
  return <IslaGsh def={AppStoreListingDef} {...props} />;
}
