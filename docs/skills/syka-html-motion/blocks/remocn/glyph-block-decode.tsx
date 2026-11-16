/*
 * Glyph Block Decode: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/glyph-block-decode
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Blocky glyphs flicker and decode into a product name, then its URL decodes and is underlined.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { GlyphBlockDecode as deRemocn } from "./glyph-block-decode.remocn.js";

export const GlyphBlockDecodeDef: DefRemocn = { name: "glyph-block-decode", tipo: "componente", componente: deRemocn, fps: 30, frames: 138, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type GlyphBlockDecodeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Name; por defecto "Remocn Studio" */
  name?: string;
  /** Url; por defecto "remocn.dev/studio" */
  url?: string;
  /** Seed; por defecto 7; de 0 a 21 */
  seed?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, url, images, blockColors, accent, ink, theme, ground, groundParams, speed, seed. */
export default function GlyphBlockDecode(props: IslaProps & { props?: GlyphBlockDecodeProps }) {
  return <IslaGsh def={GlyphBlockDecodeDef} {...props} />;
}
