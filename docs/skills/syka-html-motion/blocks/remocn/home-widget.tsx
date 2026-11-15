/*
 * Home Widget: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/home-widget
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A phone home screen jiggles, a widget is picked from the gallery and dropped in, and its numbers count up.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { HomeWidget as deRemocn } from "./home-widget.remocn.js";

export const HomeWidgetDef: DefRemocn = { name: "home-widget", tipo: "componente", componente: deRemocn, fps: 30, frames: 290, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HomeWidgetProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** App name; por defecto "remocn" */
  appName?: string;
  /** Widget name; por defecto "Renders" */
  widgetName?: string;
  /** Widget description; por defecto "Track renders and views at a glance." */
  widgetDescription?: string;
  /** Size; por defecto "medium" */
  size?: "small" | "medium";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): appName, widgetName, widgetDescription, size, stat, bars, accent, speed, theme, lines, ground, groundParams. */
export default function HomeWidget(props: IslaProps & { props?: HomeWidgetProps }) {
  return <IslaGsh def={HomeWidgetDef} {...props} />;
}
