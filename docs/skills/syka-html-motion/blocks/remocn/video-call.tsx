/*
 * Video Call: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/video-call
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A video call fills with participants, then one shares a screen while emoji reactions float up
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { VideoCall as deRemocn } from "./video-call.remocn.js";

export const VideoCallDef: DefRemocn = { name: "video-call", tipo: "componente", componente: deRemocn, fps: 30, frames: 300, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type VideoCallProps = {
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Meeting code; por defecto "kqv-mnrt-zpa" */
  meetingCode?: string;
  /** Time; por defecto "10:42 AM" */
  time?: string;
  /** Present; por defecto true */
  present?: boolean;
  /** Presenter; por defecto 1; de 0 a 10 */
  presenter?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): participants, meetingCode, time, presenter, present, src, children, accent, speed, ground, groundParams. */
export default function VideoCall(props: IslaProps & { props?: VideoCallProps }) {
  return <IslaGsh def={VideoCallDef} {...props} />;
}
