/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The memory a new person starts with: its structure and what each note is for, and no rules. A rule only enters
// once the person approves it, so a fresh install never pretends to know someone's taste. Starter notes are only
// written where nothing exists yet: an existing note, the person's own or edited in Obsidian, is never replaced.

import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MACHINE_DIR, cleanTitle, createNoteIfMissing, today } from './vault';

/** A kind of video Syka knows how to make: one of its recipes, factory or the person's own. */
export type Formato = { slug: string; nombre: string; descripcion?: string; cuandoUsar?: string; personal?: boolean };

const RULES_HINT = '<!-- Las reglas aprobadas aparecen acá, una por línea con su fecha. Syka las propone a partir de tus correcciones y solo las guarda con tu OK; también podés escribirlas vos. -->';

export const OFICIOS: { title: string; summary: string; aliases: string[] }[] = [
  { title: 'Corte', summary: 'Ritmo y cortes: qué se saca (silencios, repeticiones, muletillas), cuánto dura cada plano, cómo arranca el video.', aliases: ['cortes', 'edición', 'ritmo'] },
  { title: 'Audio', summary: 'Voz, música y efectos: niveles, limpieza, qué música y cuándo suenan los efectos.', aliases: ['sonido', 'música', 'voz'] },
  { title: 'Subtítulos', summary: 'Subtítulos: tamaño, posición, cantidad de líneas, palabra destacada y estilo.', aliases: ['captions', 'subtitulos'] },
  { title: 'Color', summary: 'Color y look de la imagen: corrección, tono y contraste.', aliases: ['colorimetría', 'look'] },
  { title: 'Motion', summary: 'Gráficos animados: títulos, cifras, tarjetas y tipografía en movimiento.', aliases: ['motion graphics', 'gráficos', 'animación'] },
  { title: 'Transiciones', summary: 'Cómo se pasa de una escena a otra.', aliases: ['transición'] },
  { title: 'Entrega', summary: 'Exportación y publicación: medidas, peso, plataformas, portada y textos.', aliases: ['exportar', 'publicar'] },
];

export const formatoPath = (formato: Formato) => `Formatos/${cleanTitle(formato.nombre)}.md`;

/** The first sentence of a description, whole, for a one-line entry of the map. */
export function firstSentence(text: string): string {
  const sentence = /^.+?[.!?](?=\s|$)/.exec(text.trim())?.[0] ?? text.trim();
  if (sentence.length <= 180) return sentence;
  return `${sentence.slice(0, 180).replace(/\s+\S*$/, '')}…`;
}

/** The notes of a new memory, given the recipes Syka has. */
export function starterNotes(formatos: Formato[]): { path: string; properties: Record<string, unknown>; body: string }[] {
  const link = (path: string) => `[[${path.split('/').pop()!.replace(/\.md$/, '')}]]`;
  const notes: { path: string; properties: Record<string, unknown>; body: string }[] = [];
  notes.push({ path: 'Persona/Ficha.md', properties: { type: 'ficha', summary: 'Quién sos y lo que vale siempre: idioma, canales, marca, lo que nunca querés. Corta: se carga en cada video.' },
    body: '# Ficha\n\nParte de [[Mapa]].\n\n## Quién soy\n\n<!-- Por ejemplo: idioma de tus videos, en qué redes publicás, de qué tratan. -->\n\n## Siempre\n\n<!-- Lo que vale para cualquier video, dicho por vos. -->\n' });
  notes.push({ path: 'Reglas.md', properties: { type: 'reglas', scope: 'global', summary: 'Reglas para todos tus videos. Se cargan en cada video; las de un tipo de video van en su formato.' },
    body: `# Reglas para todos los videos\n\nParte de [[Mapa]]. Si una regla vale solo para un tipo de video, va en su nota de formato; si es de un paso (subtítulos, audio…), en su oficio.\n\n## Reglas\n\n${RULES_HINT}\n` });
  for (const oficio of OFICIOS) {
    notes.push({ path: `Oficios/${oficio.title}.md`, properties: { type: 'oficio', summary: oficio.summary, aliases: oficio.aliases },
      body: `# ${oficio.title}\n\nParte de [[Mapa]]. ${oficio.summary}\n\n## Reglas\n\n${RULES_HINT}\n\n## Notas\n` });
  }
  for (const formato of formatos) {
    const path = formatoPath(formato);
    const text = [formato.descripcion, formato.cuandoUsar ? `Cuándo usarlo: ${formato.cuandoUsar}` : ''].filter(Boolean).join('\n\n');
    notes.push({ path, properties: { type: 'formato', scope: `formato:${formato.slug}`, receta: formato.slug, summary: (formato.descripcion ?? formato.nombre).slice(0, 200) },
      body: `# ${formato.nombre}\n\nParte de [[Mapa]].${text ? `\n\n${text}` : ''}\n\nLas medidas, la duración y los controles de este formato están en su receta de Syka (${formato.personal ? 'tu receta' : 'receta de fábrica'} «${formato.slug}»). Acá van tus reglas para este tipo de video, que ganan sobre las generales.\n\n## Reglas\n\n${RULES_HINT}\n` });
  }
  notes.push({ path: 'Biblioteca/Referencias.md', properties: { type: 'indice', summary: 'Videos que te gustan: una nota por referencia, con qué copiar y qué no.' },
    body: '# Referencias\n\nParte de [[Mapa]]. Cada referencia es una nota en esta carpeta: el video (enlace o archivo), qué te gusta de él, qué copiar (ritmo, subtítulos, cortes…) y qué no. Syka mide los números cuando analiza una referencia.\n' });
  notes.push({ path: 'Biblioteca/Estilos.md', properties: { type: 'indice', summary: 'Looks con nombre: colores, tipografías, movimiento y sonido, para combinar con cualquier formato.' },
    body: '# Estilos\n\nParte de [[Mapa]]. Un estilo es el look (colores, tipografías, movimiento, sonido); el formato es el tipo de video. Cada estilo es una nota en esta carpeta y se puede usar con cualquier formato.\n' });
  notes.push({ path: 'Marcas.md', properties: { type: 'indice', summary: 'Tus marcas o clientes: logo, colores, tipografías y tono.' },
    body: '# Marcas\n\nParte de [[Mapa]]. Una nota por marca o cliente en la carpeta Marcas, con sus colores, tipografías, tono y lo que nunca hay que hacer con ella.\n' });
  notes.push({ path: 'Agente/Lecciones.md', properties: { type: 'lecciones', summary: 'Errores que el agente ya cometió con vos, para no repetirlos.' },
    body: '# Lecciones del agente\n\nParte de [[Mapa]].\n\n## Reglas\n\n' + RULES_HINT + '\n' });
  const formatLines = formatos.map(formato => `- ${link(formatoPath(formato))}: ${firstSentence(formato.cuandoUsar ?? formato.descripcion ?? '')}`);
  notes.push({ path: 'Mapa.md', properties: { type: 'mapa', summary: 'Por dónde empieza el agente: qué hay en esta memoria y cuándo abrir cada nota.' },
    body: [
      '# Mapa de la memoria', '',
      'Esta carpeta es la memoria de Syka Studio: tus reglas, tus formatos, cómo te gusta cada paso, tus referencias y tus estilos. Son notas de texto que podés leer y editar en Syka o con cualquier editor de Markdown, como Obsidian. Las reglas entran con tu OK.', '',
      '## Siempre', '', '- [[Ficha]]: quién sos y lo que vale siempre.', '- [[Reglas]]: reglas para todos los videos.', '',
      '## Formatos: el del video que estás haciendo', '', ...(formatLines.length ? formatLines : ['- (ninguno todavía)']), '',
      '## Oficios: el del paso en que estás', '', ...OFICIOS.map(oficio => `- [[${oficio.title}]]: ${oficio.summary}`), '',
      '## Biblioteca: cuando hace falta un look', '', '- [[Referencias]]: videos que te gustan.', '- [[Estilos]]: looks con nombre.', '- [[Marcas]]: tus marcas y clientes.', '',
      '## Para el agente', '', '- [[Lecciones]]: errores que no hay que repetir.', '',
    ].join('\n') });
  return notes;
}

/** The recipes in a recipes folder (`<slug>/receta.json`), factory or personal. */
export async function recipesIn(dir: string | undefined, personal = false): Promise<Formato[]> {
  if (!dir) return [];
  const found: Formato[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
    const receta = await readFile(join(dir, entry.name, 'receta.json'), 'utf8').then(text => JSON.parse(text) as Record<string, unknown>, () => null);
    if (!receta || typeof receta.nombre !== 'string' || typeof receta.slug !== 'string') continue;
    found.push({ slug: receta.slug, nombre: receta.nombre,
      ...(typeof receta.descripcion === 'string' ? { descripcion: receta.descripcion } : {}),
      ...(typeof receta.cuandoUsar === 'string' ? { cuandoUsar: receta.cuandoUsar } : {}), ...(personal ? { personal: true } : {}) });
  }
  return found.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

/** Creates whatever is missing of the starter memory and returns what it wrote. Idempotent. */
export async function ensureVault(root: string, formatos: Formato[]): Promise<string[]> {
  await mkdir(join(root, MACHINE_DIR), { recursive: true });
  const marker = join(root, MACHINE_DIR, 'boveda.json');
  if (!await readFile(marker).then(() => true, () => false)) await writeFile(marker, `${JSON.stringify({ version: 1, creada: today() }, null, 2)}\n`);
  const created: string[] = [];
  for (const note of starterNotes(formatos)) {
    if (await createNoteIfMissing(root, note.path, { ...note.properties, updated: today() }, note.body)) created.push(note.path);
  }
  return created;
}
