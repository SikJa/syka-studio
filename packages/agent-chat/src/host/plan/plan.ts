/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// A video's plan is a set of documents in "00 Plan" that the agent writes and
// changes with its own tools, in the order the piece needs: BRIEF, HISTORIAS
// (when the recipe tells stories), SPEC and REVISION. The recipe starts them
// from its templates. Nothing here walks the agent through phases or holds a
// delivery back: that machine cost the agent steps filling forms, and the
// pieces made without it were as good or better (blind tests, 13–14/11/2026).
// What stays in plan.json is what the app needs: the recipe the video came
// from, its format, and the person's corrections that can teach the recipe.

import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAN_DIR } from './gate-receipt';
import type { Receta } from './receta';
import type { Ambito } from './correcciones';

export const PLAN_FILE = 'plan.json';
export type Nota = { pedido: string; cambio: string; at: string; ambito?: Ambito };
export type Plan = {
  version: 2;
  receta: { slug: string; nombre: string; revision: number; hash: string };
  formato: Receta['formato'];
  notas: Nota[];
  /** The notes the app last offered to turn into a recipe, so the same offer is not repeated. */
  ofertaReceta?: string;
};

export function nuevoPlan(receta: Receta, hash: string): Plan {
  return { version: 2, receta: { slug: receta.slug, nombre: receta.nombre, revision: receta.revision, hash }, formato: receta.formato, notas: [] };
}

/** A plan from before the documents (version 1) keeps its recipe, format and notes. */
export async function leerPlan(dir: string): Promise<Plan | null> {
  try {
    const raw = JSON.parse(await readFile(join(dir, PLAN_DIR, PLAN_FILE), 'utf8')) as Omit<Partial<Plan>, 'version'> & { version?: number };
    if ((raw?.version !== 1 && raw?.version !== 2) || !raw.receta || !raw.formato) return null;
    return { version: 2, receta: raw.receta, formato: raw.formato, notas: Array.isArray(raw.notas) ? raw.notas : [], ...(raw.ofertaReceta ? { ofertaReceta: raw.ofertaReceta } : {}) };
  } catch { return null; }
}

export async function guardarPlan(dir: string, plan: Plan): Promise<string> {
  const folder = join(dir, PLAN_DIR);
  await mkdir(folder, { recursive: true });
  const temporary = join(folder, `.${PLAN_FILE}.${process.pid}.tmp`);
  await writeFile(temporary, JSON.stringify(plan, null, 2) + '\n');
  await rename(temporary, join(folder, PLAN_FILE));
  return `${PLAN_DIR}/${PLAN_FILE}`;
}

/** The documents of a video's plan, in the order they are usually written. */
export const DOCUMENTOS = ['BRIEF.md', 'HISTORIAS.md', 'SPEC.md', 'REVISION.md'] as const;

const px = (share: number, size: number) => Math.round(share * size);
const lista = (items: string[], vacio = '(ninguno)') => items.length ? items.map(item => `- ${item}`).join('\n') : vacio;

function brief(receta: Receta): string {
  const { formato } = receta;
  const preguntas = [{ id: 'idea', pregunta: '¿Cuál es la única idea que el que mira tiene que llevarse?' }, ...receta.brief.preguntas]
    .map(q => `- ${q.pregunta}\n  → ${receta.brief.resuelto[q.id] ?? ''}`).join('\n');
  return [
    `# Brief: ${receta.nombre}`,
    '',
    `Receta «${receta.nombre}» (rev. ${receta.revision}). Cuándo usarla: ${receta.cuandoUsar}`,
    '',
    '## Pedido',
    '',
    '(Lo que pidió la persona, con sus palabras. Lo que ya está en el pedido o en el material no se vuelve a preguntar.)',
    '',
    '## Preguntas de la receta',
    '',
    'Respondé con el pedido y el material. Lo que de verdad falte, preguntalo con syka_ask_user (hasta 3 preguntas juntas). Si la persona escribió en este chat que no preguntes, decidilo vos y anotalo en Supuestos.',
    '',
    preguntas,
    ...(receta.fases.desdeTranscripcion ? [
      '',
      '## Material',
      '',
      'Esta receta parte de una grabación: copiá el video a "01 Crudos", transcribilo (syka_task_guidance captions) hacia "03 Assets reutilizables/Transcripciones" y anotá acá las dos rutas. Lo que se ve y se corta sale de la transcripción real, con sus tiempos.',
      '',
      '- Video:',
      '- Transcripción:',
    ] : []),
    '',
    '## Supuestos',
    '',
    `Una línea con lo que decidiste sin preguntar: duración (la receta: ${formato.duracion.min}–${formato.duracion.max} s), formato (${formato.ancho}x${formato.alto}, ${formato.fps} fps), música, voz o silencio, y todo lo demás.`,
    '',
  ].join('\n');
}

function historias(receta: Receta): string | null {
  if (!receta.fases.historias) return null;
  if (receta.tipo === 'clips') return [
    '# Momentos candidatos',
    '',
    'Salen de la transcripción real, no de un resumen. Tres o más momentos que se sostengan solos, el más fuerte primero. Los clips se eligen sobre lo que dice la persona: nunca se reordenan frases si cambia el sentido.',
    '',
    ...[1, 2, 3].flatMap(n => [
      `## ${n}.${n === 1 ? ' (el más fuerte)' : ''}`,
      '',
      '- Inicio y fin en el original:',
      '- Frase de gancho (puede venir después en el original; el clip puede empezar por ella):',
      '- Por qué se entiende sin el resto del video:',
      '- Cómo cierra (una frase completa):',
      '',
    ]),
    '## Elegidos',
    '',
    '(Cuáles se arman y quién los eligió: la persona, con sus palabras, o vos si te delegaron la elección.)',
    '',
  ].join('\n');
  return [
    '# Historias',
    '',
    'Tres películas distintas, no tres títulos para la misma: cada una con su mundo (dónde pasa y cómo se ve), su recurso (qué la cuenta) y su forma (cómo la llevan la cámara y los cortes). Antes, bocetá cinco o más ideas en una línea cada una; quedate con las tres que más se diferencian, y que una sea la arriesgada que no habrías elegido primero. Elegí por la historia que un desconocido seguiría y recordaría, no por el cuadro más llamativo.',
    '',
    'Mostralas con syka_ask_user, la recomendada primero y con su motivo. Si la persona escribió en este chat que no preguntes, o te delegó la elección, construí la recomendada y nombrá las otras dos en una línea cada una al entregar.',
    '',
    `Recorrido de la receta: ${receta.estructura.map(s => s.nombre).join(' → ')}.`,
    '',
    ...[1, 2, 3].flatMap(n => [
      `## ${n}.${n === 1 ? ' (recomendada)' : ''} Nombre`,
      '',
      '- Recurso y forma:',
      '- Qué ve y siente el que mira (dos frases):',
      '- Los primeros 2 segundos, exactos:',
      '- Recorrido: gancho → … → cierre',
      '- Look en una línea:',
      '- Sonido en una línea:',
      '',
    ]),
    '## Elegida',
    '',
    '(Cuál, y quién la eligió: la persona, con sus palabras, o vos si te la delegaron.)',
    '',
  ].join('\n');
}

function spec(receta: Receta, reglasDeLaPersona: string[]): string {
  const { formato } = receta, zona = formato.zonaSegura;
  const util = zona
    ? `zona útil x ${px(zona.izquierda, formato.ancho)}–${formato.ancho - px(zona.derecha, formato.ancho)} px, y ${px(zona.arriba, formato.alto)}–${formato.alto - px(zona.abajo, formato.alto)} px (fuera de ahí, ni texto ni producto)`
    : `márgenes del 5 % (${px(0.05, formato.ancho)} px a los lados, ${px(0.05, formato.alto)} px arriba y abajo)`;
  const reglas = (titulo: string, items: { texto: string }[]) => items.length ? [`${titulo}:`, ...items.map(r => `- ${r.texto}`), ''] : [];
  return [
    `# SPEC: ${receta.nombre}`,
    '',
    'La pieza escrita con números (syka-oficio, secciones brief y build). Completá lo que está entre corchetes antes de la primera escena, y cambialo cuando una revisión cambie la pieza.',
    '',
    '```text',
    'OBJETIVO:   [qué siente o hace el que mira al final, en una frase]',
    `FORMATO:    ${formato.ancho}x${formato.alto}, ${formato.fps} fps; ${util}`,
    `TIEMPO:     [segundos, la receta pide ${formato.duracion.min}–${formato.duracion.max}] x ${formato.fps} = [cuadros]; con música, BPM [ ] y cuadros por beat [ ]`,
    'LOOK:       [fondo en hex y su textura, tinta, UN acento y dónde aparece; tipografías con peso, tamaño en px y espaciado; el medio; luz y profundidad]',
    'OBJETOS:    [cada cosa que se tiene que reconocer; cada marca, app o herramienta con su logo real de la biblioteca (ruta del SVG)]',
    'MOVIMIENTO: [curvas por rol con nombre; duraciones y escalonados en cuadros]',
    'PLANOS:     [un renglón por plano: cuadros desde-hasta, el movimiento principal, qué se lee y cuánto, el sonido, el pase al siguiente]',
    'PIEZAS:     [por plano de IA, interfaz, cifras, logo, subtítulos, fondo, transición o motion abstracto: "de <id>: <qué tomaste>" de dos o tres bloques de blocks/isla-<categoría>.md (syka-html-motion), o "ninguna: <por qué>"; gate lo pide]',
    'SONIDO:     [música (con sus momentos), efectos y voz; dónde van los 2 a 4 golpes fuertes]',
    `PROHIBIDOS: los de fábrica (syka-oficio) + los de esta receta y de la persona (abajo) + [los que aparezcan en cada revisión]`,
    '```',
    '',
    '## Estructura de la receta',
    '',
    ...receta.estructura.map(s => `- ${s.nombre} (${s.duracion.min}–${s.duracion.max} s${s.frase ? ', con frase' : ''}): ${s.proposito}`),
    '',
    '## Reglas de la receta',
    '',
    ...reglas('Estilo', receta.estilo), ...reglas('Ritmo', receta.ritmo), ...reglas('Sonido', receta.sonido),
    ...(receta.fijo.length ? ['Fijo (no cambia sin que lo pida la persona):', ...receta.fijo.map(f => `- ${f}`), ''] : []),
    '## Prohibidos de la receta',
    '',
    lista(receta.prohibidos ?? []),
    '',
    '## Reglas de la persona (para todos sus videos)',
    '',
    lista(reglasDeLaPersona),
    '',
    '## Controles (comprobalos en la revisión y anotá el resultado en REVISION.md)',
    '',
    lista(receta.controles.map(c => c.regla)),
    '',
  ].join('\n');
}

/**
 * The documents the recipe starts a video with. A document that already exists is never overwritten: it may
 * hold the person's or the agent's work. REVISION.md is not started here; it is written after a render.
 */
export async function iniciarDocumentos(dir: string, receta: Receta, reglasDeLaPersona: string[]): Promise<{ creados: string[]; existentes: string[] }> {
  const folder = join(dir, PLAN_DIR);
  await mkdir(folder, { recursive: true });
  const contenidos: [string, string | null][] = [['BRIEF.md', brief(receta)], ['HISTORIAS.md', historias(receta)], ['SPEC.md', spec(receta, reglasDeLaPersona)]];
  const creados: string[] = [], existentes: string[] = [];
  for (const [nombre, texto] of contenidos) {
    if (texto === null) continue;
    const path = join(folder, nombre);
    if (await access(path).then(() => true, () => false)) { existentes.push(`${PLAN_DIR}/${nombre}`); continue; }
    await writeFile(path, texto.replace(/\n/g, '\r\n'), { flag: 'wx' }).then(() => creados.push(`${PLAN_DIR}/${nombre}`), () => existentes.push(`${PLAN_DIR}/${nombre}`));
  }
  return { creados, existentes };
}

/** Which plan documents this project holds. */
export async function documentosDelPlan(dir: string): Promise<Record<string, boolean>> {
  const entries = await Promise.all(DOCUMENTOS.map(async name => [name, await access(join(dir, PLAN_DIR, name)).then(() => true, () => false)] as const));
  return Object.fromEntries(entries);
}
