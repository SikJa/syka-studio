/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

export type MemoriaNota = { path: string; title: string; type?: string; summary?: string; updated?: string; scope?: string; status?: string; aliases: string[] };
export type MemoriaPropuesta = {
  id: string; texto: string; ambito: string; por: string; veces: number;
  evidencia: { fecha: string; proyecto?: string; pedido?: string }[]; creada: string;
};

export type MemoriaRequest =
  | { action: 'estado' }
  | { action: 'leer'; ruta: string }
  | { action: 'guardar'; ruta: string; cuerpo: string; hash: string }
  | { action: 'crear'; carpeta: string; titulo: string; tipo: string; resumen?: string }
  | { action: 'buscar'; q: string }
  /** The search list of the Memory view, as the person types. */
  | { action: 'lista'; q: string }
  | { action: 'enlaces'; ruta: string }
  | { action: 'aprobar'; id: string; texto?: string; ambito?: string; decision?: 'reemplazar' | 'quedarme' | 'ambas' }
  | { action: 'descartar'; id: string }
  | { action: 'crear-carpeta'; padre: string; nombre: string }
  | { action: 'renombrar'; ruta: string; titulo: string }
  | { action: 'papelera'; ruta: string }
  | { action: 'mostrar'; ruta: string }
  | { action: 'grafo' }
  | { action: 'salud' }
  | { action: 'abrir-carpeta' }
  | { action: 'abrir-obsidian'; ruta?: string };

export type MemoriaResponse = {
  ruta?: string;
  notas?: MemoriaNota[];
  /** Every folder, empty ones too, vault-relative. */
  carpetas?: string[];
  /** A note renamed: its new path and how many links to it were rewritten. */
  renombrada?: { path: string; links: number };
  pendientes?: MemoriaPropuesta[];
  /** What the person corrected in each video, newest first: where proposals come from. */
  historial?: MemoriaCorreccion[];
  /** Obsidian is installed and handles obsidian:// links. */
  obsidian?: boolean;
  nota?: { meta: MemoriaNota; frontmatter: Record<string, unknown>; body: string; hash: string };
  hash?: string;
  creada?: string;
  resultado?: unknown;
  enlaces?: string[];
  lista?: MemoriaCoincidencia[];
  aprobacion?: { estado: 'guardada' | 'conservada' | 'choque'; nota?: string; regla?: string; choque?: string };
  /** The notes, their links and topics, as Graphify last indexed them; absent until the first index. */
  grafo?: MemoriaGrafo;
  salud?: MemoriaSalud;
};

export type MemoriaCorreccion = { fecha: string; proyecto: string; pedido: string; cambio: string; ambito?: string };

/** A note found by the view's search; the matched words sit between \u0001 and \u0002 in `fragmento`. */
export type MemoriaCoincidencia = { ruta: string; titulo: string; tipo: string; seccion: string; fragmento: string; porNombre: boolean };

export type MemoriaGrafo = {
  generacion: string; degradado?: string;
  notas: { ruta: string; titulo: string; tipo?: string; tema: number | null; entrantes: number }[];
  enlaces: [number, number, string][];
  temas: { id: number; nombre: string; notas: number }[];
};
export type MemoriaSalud = {
  notas: number; enlaces: number; temas: number; degradado?: string;
  rotos: { total: number; lista: { nota: string; enlace: string; linea: number }[] };
  huerfanas: { total: number; lista: { path: string; type?: string; isolated?: boolean }[] };
  duplicados: { total: number; lista: { texto: string; notas: [string, number][]; total: number }[] };
};
