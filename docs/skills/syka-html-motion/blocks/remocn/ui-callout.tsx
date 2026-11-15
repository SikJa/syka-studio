/*
 * UI Callout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ui-callout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans) y el cuadro lo da el playhead.
 * Callout cards appear one by one beside a product screenshot, each with a pulsing marker on its target.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { UiCallout as deRemocn } from "./ui-callout.remocn.js";

export const UiCalloutDef: DefRemocn = { name: "ui-callout", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type UiCalloutProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Variant; por defecto "tooltip" */
  variant?: "tooltip" | "pill";
  /** Stagger; por defecto 30; de 0 a 90 */
  stagger?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): callouts, variant, src, children, screenshotWidth, screenshotHeight, stagger, theme, accent, ground, groundParams, speed. */
export default function UiCallout(props: IslaProps & { props?: UiCalloutProps }) {
  return <IslaGsh def={UiCalloutDef} {...props} />;
}
