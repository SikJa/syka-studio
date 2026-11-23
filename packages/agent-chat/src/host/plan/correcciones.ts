/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The person's corrections outlive the project they were asked in. Every
// note a plan takes is also appended to one log, kept inside the memory (it
// travels with it; before the memory, beside the personal skills), so a
// correction asked again in another video is noticed and can be offered as a
// rule. Rules for every video live in the syka-reglas skill;
// rules for one kind of video or one look go into its recipe. Nothing here
// turns a correction into a rule by itself: that waits for the person's yes.

import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { guardarReglaAprobada, reglasDeLaMemoria } from '../../memoria/bandeja';

/** este-video: a one-off for this piece; formato: how this kind of video is made; estilo: its look and sound; global: every video. */
export const AMBITOS = ['este-video', 'formato', 'estilo', 'global'] as const;
export type Ambito = typeof AMBITOS[number];
export type Correccion = {
  at: string; proyecto: string; receta: string; pedido: string; cambio: string;
  ambito?: Ambito;
};

const MEMORIA_DIR = '.syka-memoria';
export const LOG_FILE = 'correcciones.jsonl';

/** The folder of the log: the memory's machine folder when there is a memory, else the one beside the personal skills. */
export function carpetaDeCorrecciones(personalDir: string): string {
  return process.env.SYKA_MEMORIA_DIR ? join(process.env.SYKA_MEMORIA_DIR, MEMORIA_DIR) : join(personalDir, MEMORIA_DIR);
}
export const REGLAS_SKILL = 'syka-reglas';

const STOP = new Set(['que', 'los', 'las', 'del', 'una', 'uno', 'unos', 'unas', 'con', 'por', 'para', 'como', 'mas', 'muy', 'esto', 'esta', 'este', 'eso', 'ese', 'esa', 'acá', 'aca', 'ahi', 'sea', 'sin', 'pero', 'cuando', 'todo', 'toda', 'todos', 'tiene', 'quiero', 'hace', 'hacer', 'poner', 'cada', 'algo', 'the', 'and']);
const palabras = (text: string) => new Set(Array.from(text.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? []).filter(word => word.length > 2 && !STOP.has(word)));

/** Share of distinct content words two requests have in common (Jaccard). */
export function parecido(a: string, b: string): number {
  const x = palabras(a), y = palabras(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const word of x) if (y.has(word)) shared++;
  return shared / (x.size + y.size - shared);
}

export async function leerCorrecciones(personalDir: string): Promise<Correccion[]> {
  const text = await readFile(join(carpetaDeCorrecciones(personalDir), LOG_FILE), 'utf8').catch(() => '');
  const rows: Correccion[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try { const row = JSON.parse(line) as Correccion; if (typeof row.pedido === 'string') rows.push(row); } catch { /* A torn last line from a crash: skip it. */ }
  }
  return rows;
}

/** Appends one correction; returns the earlier similar ones asked in other projects. */
export async function registrarCorreccion(personalDir: string, correccion: Correccion): Promise<Correccion[]> {
  const previas = await leerCorrecciones(personalDir);
  const texto = `${correccion.pedido} ${correccion.cambio}`;
  const repetidas = previas.filter(row => row.proyecto !== correccion.proyecto && row.ambito !== 'este-video' && parecido(`${row.pedido} ${row.cambio}`, texto) >= 0.5);
  await mkdir(carpetaDeCorrecciones(personalDir), { recursive: true });
  await appendFile(join(carpetaDeCorrecciones(personalDir), LOG_FILE), JSON.stringify(correccion) + '\n');
  return repetidas;
}

export const REGLAS_TOOL = {
  type: 'function' as const, name: 'syka_reglas',
  description: 'The person\'s rules for EVERY video (syka_receta usar already returns them). listar shows them; agregar adds one (texto as an instruction, nota with the video it came from) only after the person said yes; a near-duplicate is reported, not added.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    action: { type: 'string', enum: ['listar', 'agregar'] }, texto: { type: 'string', maxLength: 400 }, nota: { type: 'string', maxLength: 600 },
  }, required: ['action'] },
};

export async function reglasTool(personalDir: string | undefined, raw: unknown) {
  const args = (raw ?? {}) as { action?: string; texto?: string; nota?: string };
  if (args.action === 'listar') return { reglas: await reglasGlobales(personalDir) };
  if (args.action !== 'agregar') throw Error('Acción de reglas desconocida.');
  if (!personalDir) throw Error('No hay carpeta de skills personales configurada.');
  if (typeof args.texto !== 'string' || !args.texto.trim()) throw Error('Escribí la regla en texto.');
  if (!args.nota?.trim()) throw Error('Contá en nota de qué video salió la regla.');
  const result = await agregarReglaGlobal(personalDir, args.texto, args.nota);
  return result.agregada ? result : { ...result, aviso: `Ya hay una regla parecida: «${result.parecida}». Si la nueva la reemplaza, preguntale a la persona cuál queda.` };
}

const REGLA_LINE = /^- (.+?) \((?:aprobada)[^)]*\)$/;

/** The rules every video follows, from the syka-reglas skill. */
export async function reglasGlobales(personalDir: string | undefined): Promise<string[]> {
  // The memory is where rules live now; the skill keeps the ones approved before it existed, read without repeats.
  const memoria = await reglasDeLaMemoria(process.env.SYKA_MEMORIA_DIR).catch(() => [] as string[]);
  if (!personalDir) return memoria;
  const text = await readFile(join(personalDir, REGLAS_SKILL, 'SKILL.md'), 'utf8').catch(() => '');
  const skill = text.split('\n').map(line => REGLA_LINE.exec(line.trim())?.[1]).filter((rule): rule is string => !!rule);
  const known = new Set(memoria.map(rule => rule.toLocaleLowerCase('es')));
  return [...memoria, ...skill.filter(rule => !known.has(rule.toLocaleLowerCase('es')))];
}

const reglasSkill = (rules: { texto: string; fecha: string; fuente: string }[]) =>
  `---\nname: ${REGLAS_SKILL}\ndescription: "Reglas que la persona aprobó para todos sus videos. Se cargan solas al empezar cada video con syka_receta usar."\n---\n\n` +
  `# Mis reglas para todos los videos\n\nCada regla salió de una corrección que la persona aprobó como regla para siempre. Se aplican en cualquier receta y estilo; si una receta dice lo contrario, gana esta regla salvo que la persona pida otra cosa en el chat.\n\n` +
  `## Reglas\n${rules.map(rule => `- ${rule.texto} (aprobada · ${rule.fecha} · ${rule.fuente})`).join('\n')}\n`;

/** Adds a rule for every video once the person said yes; an equal or near-equal rule is not duplicated. */
export async function agregarReglaGlobal(personalDir: string, texto: string, fuente: string): Promise<{ agregada: boolean; reglas: number; parecida?: string }> {
  const memoria = process.env.SYKA_MEMORIA_DIR;
  if (memoria && await readFile(join(memoria, 'Reglas.md')).then(() => true, () => false)) {
    const saved = await guardarReglaAprobada(memoria, texto, 'global', fuente);
    return { agregada: saved.agregada, reglas: (await reglasDeLaMemoria(memoria)).length, ...(saved.parecida ? { parecida: saved.parecida } : {}) };
  }
  const clean = texto.trim().replace(/\s+/g, ' ').replace(/[()]/g, '');
  if (!clean) throw Error('Escribí la regla.');
  const dir = join(personalDir, REGLAS_SKILL), file = join(dir, 'SKILL.md');
  const text = await readFile(file, 'utf8').catch(() => '');
  const rules = text.split('\n').flatMap(line => {
    const match = /^- (.+?) \(aprobada · ([^·)]+) · ([^)]+)\)$/.exec(line.trim());
    return match ? [{ texto: match[1]!, fecha: match[2]!.trim(), fuente: match[3]!.trim() }] : [];
  });
  const parecida = rules.find(rule => parecido(rule.texto, clean) >= 0.7);
  if (parecida) return { agregada: false, reglas: rules.length, parecida: parecida.texto };
  rules.push({ texto: clean, fecha: new Date().toISOString().slice(0, 10), fuente: fuente.trim().replace(/[()·]/g, '').slice(0, 120) || 'chat' });
  await mkdir(dir, { recursive: true });
  const tmp = join(dir, `.SKILL.md.${randomUUID()}.tmp`);
  await writeFile(tmp, reglasSkill(rules));
  await rename(tmp, file);
  return { agregada: true, reglas: rules.length };
}
