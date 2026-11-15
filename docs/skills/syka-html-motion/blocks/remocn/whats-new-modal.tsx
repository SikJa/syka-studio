/*
 * What's New Modal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/whats-new-modal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono) y el cuadro lo da el playhead.
 * A product dashboard dims behind a modal that pages through feature slides and ends on a CTA click.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { WhatsNewModal as deRemocn } from "./whats-new-modal.remocn.js";

export const WhatsNewModalDef: DefRemocn = { name: "whats-new-modal", tipo: "componente", componente: deRemocn, fps: 30, frames: 250, width: 1280, height: 720, fuentes: ["Figtree","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WhatsNewModalProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** User name; por defecto "Maya Chen" */
  userName?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): slides, brand, userName, children, src, images, theme, accent, speed, ground, groundParams. */
export default function WhatsNewModal(props: IslaProps & { props?: WhatsNewModalProps }) {
  return <IslaGsh def={WhatsNewModalDef} {...props} />;
}
