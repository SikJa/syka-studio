/*
 * Browser Extension: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/browser-extension
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans, SourceSerif4 -> Instrument Serif) y el cuadro lo da el playhead.
 * A browser extension highlights key lines in an article and saves a generated summary to a reading list.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { BrowserExtension as deRemocn } from "./browser-extension.remocn.js";

export const BrowserExtensionDef: DefRemocn = { name: "browser-extension", tipo: "componente", componente: deRemocn, fps: 30, frames: 200, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BrowserExtensionProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Url; por defecto "quarry.blog/notes/why-small-teams-ship-faster" */
  url?: string;
  /** Site name; por defecto "Quarry Journal" */
  siteName?: string;
  /** Kicker; por defecto "Notes · 6 min read" */
  kicker?: string;
  /** Title; por defecto "Why small teams ship faster" */
  title?: string;
  /** Dek; por defecto "On the short loop between a decision and a deploy." */
  dek?: string;
  /** Author; por defecto "Priya Raman" */
  author?: string;
  /** Date; por defecto "Oct 14, 2026" */
  date?: string;
  /** Extension name; por defecto "remocn" */
  extensionName?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): url, siteName, kicker, title, dek, author, date, paragraphs, highlights, summary, extensionName, collection, saveLabel, highlightColor, theme, accent, speed, ground, groundParams. */
export default function BrowserExtension(props: IslaProps & { props?: BrowserExtensionProps }) {
  return <IslaGsh def={BrowserExtensionDef} {...props} />;
}
