/*
 * Now Playing: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/now-playing
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * A music player taps play, likes the track, then scrolls synced lyrics that light up one line at a time.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { NowPlaying as deRemocn } from "./now-playing.remocn.js";

export const NowPlayingDef: DefRemocn = { name: "now-playing", tipo: "componente", componente: deRemocn, fps: 30, frames: 300, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NowPlayingProps = {
  /** Tint; por defecto "#B8553A" */
  tint?: string;
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Launch Day" */
  title?: string;
  /** Artist; por defecto "remocn" */
  artist?: string;
  /** Playlist; por defecto "Launch Week Mix" */
  playlist?: string;
  /** Variant; por defecto "full" */
  variant?: "full" | "mini";
  /** Duration; por defecto 165; de 0 a 495 */
  duration?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, artist, playlist, src, tint, lyrics, duration, variant, accent, speed, ground, groundParams. */
export default function NowPlaying(props: IslaProps & { props?: NowPlayingProps }) {
  return <IslaGsh def={NowPlayingDef} {...props} />;
}
