/*
 * Drop Upload: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/drop-upload
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans, JetBrainsMono -> Geist Mono) y el cuadro lo da el playhead.
 * A file card drops into a zone, becomes an upload row, fills a progress bar and ends on a check.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { DropUpload as deRemocn } from "./drop-upload.remocn.js";

export const DropUploadDef: DefRemocn = { name: "drop-upload", tipo: "componente", componente: deRemocn, fps: 30, frames: 162, width: 1280, height: 720, fuentes: ["Instrument Sans","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DropUploadProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Drop in your launch notes" */
  title?: string;
  /** File name; por defecto "launch-notes.md" */
  fileName?: string;
  /** File kind; por defecto "MD" */
  fileKind?: string;
  /** File size; por defecto "2.4 MB" */
  fileSize?: string;
  /** Hint; por defecto "MD, PDF or ZIP · up to 50 MB" */
  hint?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, title, fileName, fileKind, fileSize, hint, history, ground, groundParams. */
export default function DropUpload(props: IslaProps & { props?: DropUploadProps }) {
  return <IslaGsh def={DropUploadDef} {...props} />;
}
