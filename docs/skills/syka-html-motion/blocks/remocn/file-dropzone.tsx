/*
 * File Dropzone: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/file-dropzone
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Files drop into an upload dialog, progress bars fill, and an upload toast confirms the destination.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FileDropzone as deRemocn } from "./file-dropzone.remocn.js";

export const FileDropzoneDef: DefRemocn = { name: "file-dropzone", tipo: "componente", componente: deRemocn, fps: 30, frames: 195, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FileDropzoneProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Upload files" */
  title?: string;
  /** Destination; por defecto "Research" */
  destination?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): files, title, destination, image, accent, speed, theme, ground, groundParams. */
export default function FileDropzone(props: IslaProps & { props?: FileDropzoneProps }) {
  return <IslaGsh def={FileDropzoneDef} {...props} />;
}
