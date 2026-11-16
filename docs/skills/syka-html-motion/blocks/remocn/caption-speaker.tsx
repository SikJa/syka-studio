/*
 * Speaker: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-speaker
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Dialogue captions where every phrase takes its speaker's colour, so a conversation reads like a script
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CaptionSpeaker as deRemocn } from "./caption-speaker.remocn.js";

export const CaptionSpeakerDef: DefRemocn = { name: "caption-speaker", tipo: "componente", componente: deRemocn, fps: 30, frames: 282, width: 1280, height: 720, fuentes: [], porDefecto: {"captions":[{"text":" So","startMs":300,"endMs":460,"timestampMs":380,"confidence":0.96,"speaker":"host"},{"text":" what","startMs":460,"endMs":640,"timestampMs":550,"confidence":0.96,"speaker":"host"},{"text":" made","startMs":640,"endMs":860,"timestampMs":750,"confidence":0.96,"speaker":"host"},{"text":" you","startMs":860,"endMs":980,"timestampMs":920,"confidence":0.96,"speaker":"host"},{"text":" add","startMs":980,"endMs":1180,"timestampMs":1080,"confidence":0.96,"speaker":"host"},{"text":" captions?","startMs":1180,"endMs":1800,"timestampMs":1490,"confidence":0.96,"speaker":"host"},{"text":" Most","startMs":2300,"endMs":2560,"timestampMs":2430,"confidence":0.96,"speaker":"guest"},{"text":" people","startMs":2560,"endMs":2900,"timestampMs":2730,"confidence":0.96,"speaker":"guest"},{"text":" watch","startMs":2900,"endMs":3160,"timestampMs":3030,"confidence":0.96,"speaker":"guest"},{"text":" with","startMs":3160,"endMs":3280,"timestampMs":3220,"confidence":0.96,"speaker":"guest"},{"text":" the","startMs":3280,"endMs":3380,"timestampMs":3330,"confidence":0.96,"speaker":"guest"},{"text":" sound","startMs":3380,"endMs":3720,"timestampMs":3550,"confidence":0.96,"speaker":"guest"},{"text":" off.","startMs":3720,"endMs":4240,"timestampMs":3980,"confidence":0.96,"speaker":"guest"},{"text":" Really?","startMs":4800,"endMs":5400,"timestampMs":5100,"confidence":0.96,"speaker":"host"},{"text":" Almost","startMs":5800,"endMs":6140,"timestampMs":5970,"confidence":0.96,"speaker":"guest"},{"text":" everyone.","startMs":6140,"endMs":6760,"timestampMs":6450,"confidence":0.96,"speaker":"guest"},{"text":" Captions","startMs":7000,"endMs":7480,"timestampMs":7240,"confidence":0.96,"speaker":"guest"},{"text":" keep","startMs":7480,"endMs":7700,"timestampMs":7590,"confidence":0.96,"speaker":"guest"},{"text":" them","startMs":7700,"endMs":7860,"timestampMs":7780,"confidence":0.96,"speaker":"guest"},{"text":" watching.","startMs":7860,"endMs":8400,"timestampMs":8130,"confidence":0.96,"speaker":"guest"}]}, envoltura: {"position":"absolute","left":"10%","right":"10%","bottom":"10%","display":"flex","justifyContent":"center"} };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CaptionSpeakerProps = {
  /** Transcript; palabras con startMs y endMs; por defecto, una transcripción de ejemplo en inglés */
  captions?: { text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null }[];
  /** Font size; por defecto 64; de 24 a 140 */
  fontSize?: number;
  /** Font weight; por defecto 800; de 400 a 900 */
  fontWeight?: number;
  /** Upcoming opacity; por defecto 0.4; de 0 a 1 */
  upcomingOpacity?: number;
  /** Page window (ms); por defecto 1200; de 0 a 3000 */
  combineTokensWithinMilliseconds?: number;
  /** Hold (ms); por defecto 600; de 0 a 2000 */
  holdMs?: number;
  /** Shadow; por defecto true */
  shadow?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): captions, speakerColors, upcomingOpacity, shadow. */
export default function CaptionSpeaker(props: IslaProps & { props?: CaptionSpeakerProps }) {
  return <IslaReact def={CaptionSpeakerDef} {...props} />;
}
