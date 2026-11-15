/*
 * URL Bar CTA: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/url-bar-cta
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A URL bar types an address and docks into a browser window, then a landing page loads in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { UrlBarCta as deRemocn } from "./url-bar-cta.remocn.js";

export const UrlBarCtaDef: DefRemocn = { name: "url-bar-cta", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type UrlBarCtaProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Url; por defecto "remocn.dev" */
  url?: string;
  /** Suggestion title; por defecto "Launch videos from components" */
  suggestionTitle?: string;
  /** Headline; por defecto "Ship your launch video this afternoon." */
  headline?: string;
  /** Body; por defecto "Remotion components you install with one command and own the code." */
  body?: string;
  /** Cta; por defecto "Browse components" */
  cta?: string;
  /** Command; por defecto "npx shadcn add remocn/zoom-blur" */
  command?: string;
  /** Clip name; por defecto "Zoom Blur" */
  clipName?: string;
  /** Show cursor; por defecto true */
  showCursor?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): url, children, typingSpeed, showCursor, suggestionTitle, headline, body, cta, command, image, clipName, theme, accent, speed, ground, groundParams. */
export default function UrlBarCta(props: IslaProps & { props?: UrlBarCtaProps }) {
  return <IslaGsh def={UrlBarCtaDef} {...props} />;
}
