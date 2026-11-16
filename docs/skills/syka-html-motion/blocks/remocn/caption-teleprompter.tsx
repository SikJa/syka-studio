/*
 * Teleprompter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-teleprompter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * The whole transcript scrolls smoothly through a short window with the current line centred, past lines fading above and the next line waiting below
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CaptionTeleprompter as deRemocn } from "./caption-teleprompter.remocn.js";

export const CaptionTeleprompterDef: DefRemocn = { name: "caption-teleprompter", tipo: "componente", componente: deRemocn, fps: 30, frames: 279, width: 1280, height: 720, fuentes: [], porDefecto: {"captions":[{"text":" So","startMs":300,"endMs":460,"timestampMs":380,"confidence":0.97},{"text":" here's","startMs":460,"endMs":700,"timestampMs":580,"confidence":0.97},{"text":" the","startMs":700,"endMs":820,"timestampMs":760,"confidence":0.97},{"text":" thing.","startMs":820,"endMs":1240,"timestampMs":1030,"confidence":0.97},{"text":" Most","startMs":1700,"endMs":1960,"timestampMs":1830,"confidence":0.97},{"text":" demo","startMs":1960,"endMs":2240,"timestampMs":2100,"confidence":0.97},{"text":" videos","startMs":2240,"endMs":2680,"timestampMs":2460,"confidence":0.97},{"text":" lose","startMs":2680,"endMs":2960,"timestampMs":2820,"confidence":0.97},{"text":" people","startMs":2960,"endMs":3320,"timestampMs":3140,"confidence":0.97},{"text":" in","startMs":3320,"endMs":3420,"timestampMs":3370,"confidence":0.97},{"text":" the","startMs":3420,"endMs":3520,"timestampMs":3470,"confidence":0.97},{"text":" first","startMs":3520,"endMs":3820,"timestampMs":3670,"confidence":0.97},{"text":" three","startMs":3820,"endMs":4100,"timestampMs":3960,"confidence":0.97},{"text":" seconds.","startMs":4100,"endMs":4780,"timestampMs":4440,"confidence":0.97},{"text":" Captions","startMs":5400,"endMs":5920,"timestampMs":5660,"confidence":0.97},{"text":" keep","startMs":5920,"endMs":6140,"timestampMs":6030,"confidence":0.97},{"text":" them","startMs":6140,"endMs":6300,"timestampMs":6220,"confidence":0.97},{"text":" watching,","startMs":6300,"endMs":6860,"timestampMs":6580,"confidence":0.97},{"text":" even","startMs":6960,"endMs":7180,"timestampMs":7070,"confidence":0.97},{"text":" with","startMs":7180,"endMs":7320,"timestampMs":7250,"confidence":0.97},{"text":" the","startMs":7320,"endMs":7420,"timestampMs":7370,"confidence":0.97},{"text":" sound","startMs":7420,"endMs":7760,"timestampMs":7590,"confidence":0.97},{"text":" off.","startMs":7760,"endMs":8300,"timestampMs":8030,"confidence":0.97}]}, envoltura: {"position":"absolute","top":0,"bottom":0,"left":"10%","right":"10%","display":"flex","flexDirection":"column","justifyContent":"center"} };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CaptionTeleprompterProps = {
  /** Transcript; palabras con startMs y endMs; por defecto, una transcripción de ejemplo en inglés */
  captions?: { text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null }[];
  /** Font size; por defecto 64; de 24 a 140 */
  fontSize?: number;
  /** Font weight; por defecto 800; de 400 a 900 */
  fontWeight?: number;
  /** Text color; por defecto "#ffffff" */
  color?: string;
  /** Visible lines; por defecto 3; de 1 a 6 */
  visibleLines?: number;
  /** Past line opacity; por defecto 0.35; de 0 a 1 */
  pastOpacity?: number;
  /** Next line opacity; por defecto 0.35; de 0 a 1 */
  futureOpacity?: number;
  /** Unspoken word opacity; por defecto 0.55; de 0 a 1 */
  upcomingOpacity?: number;
  /** Line window (ms); por defecto 1500; de 0 a 4000 */
  combineTokensWithinMilliseconds?: number;
  /** Silence break (ms); por defecto 600; de 0 a 2000 */
  holdMs?: number;
  /** Shadow; por defecto true */
  shadow?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): visibleLines, pastOpacity, futureOpacity, upcomingOpacity, shadow. */
export default function CaptionTeleprompter(props: IslaProps & { props?: CaptionTeleprompterProps }) {
  return <IslaReact def={CaptionTeleprompterDef} {...props} />;
}
