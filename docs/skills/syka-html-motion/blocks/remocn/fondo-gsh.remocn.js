/*
 * Fondo gsh suelto: el degradado animado de remocn (MIT) sin nada encima, para poner detrás de texto o de una escena.
 * Hecho en Syka sobre el motor de remocn (./isla/gsh-motor.remocn.js, Copyright (c) 2026 Remocn, LICENSE-remocn.txt).
 * Es el mismo GshGround que usan de telón los bloques de la isla; los 39 presets están en blocks/isla-fondos.md.
 *
 * Props:
 *   preset      nombre del preset (por defecto "charcoal-satin").
 *   params      cambia parámetros del preset: colors (lista), background, speed, warp, blur, grain, scale, seed.
 *   timeScale   velocidad del movimiento (1 normal, 0.5 a la mitad).
 *   timeOffset  segundos de arranque dentro del loop del degradado.
 */
import { createElement } from "react";
import { AbsoluteFill } from "./isla/cuadros";
import { GshGround } from "./isla/gsh";

export function FondoGsh({ preset = "charcoal-satin", params, timeScale = 1, timeOffset = 0 }) {
  return createElement(AbsoluteFill, null, createElement(GshGround, { preset, params, timeScale, timeOffset }));
}
