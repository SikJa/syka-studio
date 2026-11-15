/*
 * Macro Click: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/macro-click
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A macro close-up of a site builder: a click publishes, the status flips to Live, and the view pulls back.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MacroClick as deRemocn } from "./macro-click.remocn.js";

export const MacroClickDef: DefRemocn = { name: "macro-click", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MacroClickProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "One click. It's live." */
  title?: string;
  /** Doc title; por defecto "Launch site" */
  docTitle?: string;
  /** Publish label; por defecto "Publish" */
  publishLabel?: string;
  /** Busy label; por defecto "Publishing" */
  busyLabel?: string;
  /** Live label; por defecto "Live" */
  liveLabel?: string;
  /** Url; por defecto "remocn.dev/launch" */
  url?: string;
  /** Toast; por defecto "Your site is live" */
  toast?: string;
  /** Hero line; por defecto "Ship the launch today." */
  heroLine?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, title, docTitle, publishLabel, busyLabel, liveLabel, url, toast, pages, heroLine, src, ground, groundParams. */
export default function MacroClick(props: IslaProps & { props?: MacroClickProps }) {
  return <IslaGsh def={MacroClickDef} {...props} />;
}
