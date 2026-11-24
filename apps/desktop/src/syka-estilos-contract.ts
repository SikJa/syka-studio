/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/** A video reference the agent analysed in a project, as the Styles section lists it. */
export type ReferenciaResumen = {
  id: string;
  /** Project folder it lives in, and the project's name. */
  dir: string;
  proyecto: string;
  source: string;
  focus: string;
  createdAt: string;
  duration: number;
  frames: number;
  shots: number;
  /** Where each shot starts, as a share of the analysed stretch (0 to 1): the card's cut strip. */
  cortes: number[];
  /** The first frame as a data URL, when it is there. */
  poster?: string;
  /** Width over height of that frame. */
  aspect?: number;
  /** The source video was kept beside the frames. */
  conVideo: boolean;
  /** It has a shot-by-shot breakdown (rea/). */
  desglose: boolean;
};

export type ReferenciaDetalle = ReferenciaResumen & {
  frameList: { src: string; time: number; shot?: number }[];
  shotList: { start: number; end: number; transition?: string }[];
  sheets: string[];
  carpeta: string;
};

/** A recipe, factory or the person's own, reduced to what its card and detail show. */
export type RecetaResumen = {
  slug: string; nombre: string; tipo: string; descripcion: string; cuandoUsar: string;
  fabrica: boolean; revision: number;
  formato: { ancho: number; alto: number; fps: number; duracion: { min: number; max: number } };
  estructura: { nombre: string; proposito: string; duracion: { min: number; max: number } }[];
  estilo: string[]; sonido: string[]; ritmo: string[]; controles: string[];
};

export type EstilosRequest =
  /** The projects the app knows, plus every project in the projects folder (`raiz`) the app has not opened yet. */
  | { action: 'referencias'; proyectos: { dir: string; nombre: string }[]; raiz?: string | null }
  | { action: 'referencia'; dir: string; id: string }
  | { action: 'recetas' }
  | { action: 'mostrar'; dir: string; id: string }
  /** A cover for each project that has none on record: a frame of its newest final, or of its raw material. */
  | { action: 'portadas'; dirs: string[] };

export type EstilosResponse = {
  referencias?: ReferenciaResumen[];
  referencia?: ReferenciaDetalle;
  recetas?: RecetaResumen[];
  /** Project folder → cover as a data URL; projects with nothing to show are left out. */
  portadas?: Record<string, string>;
};
