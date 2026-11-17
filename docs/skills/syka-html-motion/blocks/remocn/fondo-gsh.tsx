/*
 * Fondo gsh: el degradado animado de remocn (MIT) solo, como fondo de una escena.
 * Hecho en Syka sobre el motor de remocn; copyright (c) 2026 Remocn, licencia MIT: ver LICENSE-remocn.txt.
 * El fondo lo dibuja IslaGsh en un <surface> nativo debajo de la caja: lo que vaya después en la escena queda encima.
 * Dura hasta 60 s; los presets y sus colores están en blocks/isla-fondos.md.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FondoGsh as componente } from "./fondo-gsh.remocn.js";

export const FondoGshDef: DefRemocn = { name: "fondo-gsh", tipo: "componente", componente, fps: 30, frames: 1800, width: 1920, height: 1080, fuentes: [] };

export type FondoGshProps = {
  /** Preset de isla-fondos.md; por defecto "charcoal-satin" */
  preset?: string;
  /** Cambios al preset: colors, background, speed, warp, blur, grain, scale, seed */
  params?: Record<string, unknown>;
  /** Velocidad del movimiento; por defecto 1 */
  timeScale?: number;
  /** Segundos de arranque dentro del loop; por defecto 0 */
  timeOffset?: number;
};

/** `<FondoGsh id="fondo" start={0} end={6} width={1920} height={1080} props={{ preset: "blue-hour" }} />` */
export default function FondoGsh(props: IslaProps & { props?: FondoGshProps }) {
  return <IslaGsh def={FondoGshDef} {...props} />;
}
