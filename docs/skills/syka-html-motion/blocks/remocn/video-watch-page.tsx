/*
 * Video Watch Page: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/video-watch-page
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A video watch page where the cursor subscribes and likes while view, like and subscriber counts climb.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { VideoWatchPage as deRemocn } from "./video-watch-page.remocn.js";

export const VideoWatchPageDef: DefRemocn = { name: "video-watch-page", tipo: "componente", componente: deRemocn, fps: 30, frames: 210, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type VideoWatchPageProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Introducing remocn 2.0" */
  title?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, channel, stats, src, children, accent, speed, theme, ground, groundParams. */
export default function VideoWatchPage(props: IslaProps & { props?: VideoWatchPageProps }) {
  return <IslaGsh def={VideoWatchPageDef} {...props} />;
}
