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
  | { action: 'enlaces'; ruta: string }
  | { action: 'aprobar'; id: string; texto?: string; ambito?: string; decision?: 'reemplazar' | 'quedarme' | 'ambas' }
  | { action: 'descartar'; id: string }
  | { action: 'abrir-carpeta' }
  | { action: 'abrir-obsidian'; ruta?: string };

export type MemoriaResponse = {
  ruta?: string;
  notas?: MemoriaNota[];
  pendientes?: MemoriaPropuesta[];
  /** Obsidian is installed and handles obsidian:// links. */
  obsidian?: boolean;
  nota?: { meta: MemoriaNota; frontmatter: Record<string, unknown>; body: string; hash: string };
  hash?: string;
  creada?: string;
  resultado?: unknown;
  enlaces?: string[];
  aprobacion?: { estado: 'guardada' | 'conservada' | 'choque'; nota?: string; regla?: string; choque?: string };
};
