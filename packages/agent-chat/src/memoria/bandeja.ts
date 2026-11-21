/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Rules waiting for the person's yes. Corrections asked again in another video, and anything the agent noticed,
// arrive here as proposals with the evidence behind them; none of them is a rule until the person approves it.
// Approving writes one line into the right note; a rule that clashes with an existing one is never saved beside
// it: the person chooses which stays, and the one replaced is kept in the history.

import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { MACHINE_DIR, listNotes, newRuleId, readNote, rulesOf, today, withRule, writeNote, type Rule } from './vault';

export type Evidencia = { fecha: string; proyecto?: string; pedido?: string };
export type Propuesta = {
  id: string; texto: string; ambito: string; por: string; veces: number; evidencia: Evidencia[];
  creada: string; estado: 'pendiente' | 'aprobada' | 'descartada'; destino?: string;
};

const FILE = 'bandeja.json';
const HISTORY = 'historial.jsonl';
const STOP = new Set(['que', 'los', 'las', 'del', 'una', 'uno', 'con', 'por', 'para', 'como', 'mas', 'muy', 'esto', 'esta', 'este', 'sin', 'pero', 'cuando', 'todo', 'cada', 'siempre', 'nunca']);
// A number is never filler: "-15 dB" and "-20 dB" are different rules.
const words = (text: string) => new Set((text.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? []).filter(word => /\d/.test(word) || (word.length > 2 && !STOP.has(word))));
/** Share of content words two rules have in common (Jaccard), as the corrections log measures it. */
export function parecido(a: string, b: string): number {
  const x = words(a), y = words(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const word of x) if (y.has(word)) shared++;
  return shared / (x.size + y.size - shared);
}

async function load(root: string): Promise<Propuesta[]> {
  const text = await readFile(join(root, MACHINE_DIR, FILE), 'utf8').catch(() => '[]');
  try { const value = JSON.parse(text) as unknown; return Array.isArray(value) ? value as Propuesta[] : []; } catch { return []; }
}
async function save(root: string, list: Propuesta[]): Promise<void> {
  await mkdir(join(root, MACHINE_DIR), { recursive: true });
  const temporary = join(root, MACHINE_DIR, `.${FILE}.${randomUUID()}.tmp`);
  // Settled proposals are kept a while for the history view, not forever.
  const kept = list.filter(item => item.estado === 'pendiente').concat(list.filter(item => item.estado !== 'pendiente').slice(-200));
  await writeFile(temporary, `${JSON.stringify(kept, null, 2)}\n`);
  await rename(temporary, join(root, MACHINE_DIR, FILE));
}
const remember = (root: string, entry: Record<string, unknown>) =>
  appendFile(join(root, MACHINE_DIR, HISTORY), `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`).catch(() => {});

/** The note a rule of this scope goes into: global → Reglas, formato:<slug> → that format's note, oficio:<name> → that craft. */
export async function destinoDe(root: string, ambito: string): Promise<string> {
  const notes = await listNotes(root);
  const byType = (type: string) => notes.find(note => note.type === type)?.path;
  if (ambito.startsWith('formato:')) {
    const slug = ambito.slice('formato:'.length);
    for (const note of notes.filter(entry => entry.type === 'formato')) {
      const read = await readNote(root, note.path).catch(() => null);
      if (read && (read.frontmatter.receta === slug || note.scope === ambito)) return note.path;
    }
  }
  if (ambito.startsWith('oficio:') || ambito.startsWith('marca:') || ambito.startsWith('estilo:')) {
    const [type, name] = [ambito.slice(0, ambito.indexOf(':')), ambito.slice(ambito.indexOf(':') + 1).toLocaleLowerCase('es')];
    const found = notes.find(note => note.type === type && (note.title.toLocaleLowerCase('es') === name || note.scope === ambito || note.aliases.some(alias => alias.toLocaleLowerCase('es') === name)));
    if (found) return found.path;
  }
  return byType('reglas') ?? 'Reglas.md';
}

/** The pending proposals, most repeated first. */
export async function pendientes(root: string): Promise<Propuesta[]> {
  return (await load(root)).filter(item => item.estado === 'pendiente').sort((a, b) => b.veces - a.veces || b.creada.localeCompare(a.creada));
}

/**
 * Adds a proposal, or counts one more time a pending one that says the same; a rule already in its note is not
 * proposed again. Never writes a rule.
 */
export async function proponer(root: string, input: { texto: string; ambito?: string; por: string; evidencia?: Evidencia }): Promise<{ propuesta?: Propuesta; yaEsRegla?: string }> {
  const texto = input.texto.replace(/\s+/g, ' ').replace(/[()]/g, '').trim().slice(0, 300);
  if (!texto) throw Error('Escribí la regla que proponés.');
  const ambito = input.ambito?.trim() || 'global';
  const destino = await destinoDe(root, ambito);
  const existing = await readNote(root, destino).then(note => rulesOf(note.body), () => [] as Rule[]);
  const same = existing.find(rule => parecido(rule.text, texto) >= 0.7);
  if (same) return { yaEsRegla: same.text };
  const list = await load(root);
  const evidencia = input.evidencia ?? { fecha: today() };
  const repeated = list.find(item => item.estado === 'pendiente' && item.ambito === ambito && parecido(item.texto, texto) >= 0.7);
  if (repeated) {
    repeated.veces++;
    repeated.evidencia = [...repeated.evidencia, evidencia].slice(-10);
    await save(root, list);
    return { propuesta: repeated };
  }
  const propuesta: Propuesta = { id: `p-${randomUUID().slice(0, 8)}`, texto, ambito, por: input.por.slice(0, 200), veces: 1, evidencia: [evidencia], creada: new Date().toISOString(), estado: 'pendiente' };
  list.push(propuesta);
  await save(root, list);
  return { propuesta };
}

/** A rule of the note that says nearly the same or the opposite of `texto`, which the person has to choose between. */
export async function choque(root: string, destino: string, texto: string): Promise<Rule | null> {
  const rules = await readNote(root, destino).then(note => rulesOf(note.body), () => [] as Rule[]);
  return rules.find(rule => parecido(rule.text, texto) >= 0.4) ?? null;
}

/**
 * Saves an approved proposal as a rule in its note. When it clashes with an existing rule, `decision` says which
 * stays: 'reemplazar' takes out the old one (kept in the history), 'quedarme' keeps the old one and closes the
 * proposal, 'ambas' keeps both because they do not really contradict each other.
 */
export async function aprobar(root: string, id: string, options: { texto?: string; ambito?: string; decision?: 'reemplazar' | 'quedarme' | 'ambas' } = {}): Promise<{ estado: 'guardada' | 'conservada' | 'choque'; nota?: string; regla?: string; choque?: string }> {
  const list = await load(root);
  const item = list.find(entry => entry.id === id && entry.estado === 'pendiente');
  if (!item) throw Error('Esa propuesta ya no está pendiente.');
  const texto = (options.texto ?? item.texto).replace(/\s+/g, ' ').replace(/[()]/g, '').trim();
  const ambito = options.ambito ?? item.ambito;
  const destino = await destinoDe(root, ambito);
  const other = await choque(root, destino, texto);
  if (other && !options.decision) return { estado: 'choque', nota: destino, choque: other.text };
  if (other && options.decision === 'quedarme') {
    item.estado = 'descartada';
    await save(root, list);
    await remember(root, { accion: 'conservada', propuesta: item.id, nota: destino, regla: other.text, descartada: texto });
    return { estado: 'conservada', nota: destino, regla: other.text };
  }
  const note = await readNote(root, destino);
  let body = note.body;
  if (other && options.decision === 'reemplazar') body = body.split(/\r?\n/).filter((_, index) => index !== other.line).join('\n');
  const ruleId = newRuleId();
  body = withRule(body, texto, today(), ruleId);
  await writeNote(root, destino, { body }, note.hash);
  item.estado = 'aprobada'; item.destino = destino; item.texto = texto; item.ambito = ambito;
  await save(root, list);
  await remember(root, { accion: 'aprobada', propuesta: item.id, regla: ruleId, nota: destino, texto, por: item.por, evidencia: item.evidencia,
    ...(other && options.decision === 'reemplazar' ? { reemplaza: other.text } : {}) });
  return { estado: 'guardada', nota: destino, regla: texto };
}

export async function descartar(root: string, id: string): Promise<void> {
  const list = await load(root);
  const item = list.find(entry => entry.id === id && entry.estado === 'pendiente');
  if (!item) return;
  item.estado = 'descartada';
  await save(root, list);
  await remember(root, { accion: 'descartada', propuesta: item.id, texto: item.texto });
}

/** The rules of the memory's note for every video; empty without a memory. */
export async function reglasDeLaMemoria(root: string | undefined): Promise<string[]> {
  if (!root) return [];
  const destino = await destinoDe(root, 'global').catch(() => null);
  return destino ? readNote(root, destino).then(note => rulesOf(note.body).map(rule => rule.text), () => []) : [];
}

/**
 * Saves a rule the person approved in the chat, in the note of its scope. A near-equal rule is reported, not
 * duplicated; the person then says which stays.
 */
export async function guardarReglaAprobada(root: string, texto: string, ambito: string, por: string): Promise<{ agregada: boolean; nota: string; parecida?: string }> {
  const clean = texto.replace(/\s+/g, ' ').replace(/[()]/g, '').trim();
  if (!clean) throw Error('Escribí la regla.');
  const destino = await destinoDe(root, ambito);
  const note = await readNote(root, destino);
  const parecida = rulesOf(note.body).find(rule => parecido(rule.text, clean) >= 0.7);
  if (parecida) return { agregada: false, nota: destino, parecida: parecida.text };
  const ruleId = newRuleId();
  await writeNote(root, destino, { body: withRule(note.body, clean, today(), ruleId) }, note.hash);
  await remember(root, { accion: 'aprobada', regla: ruleId, nota: destino, texto: clean, por: por.slice(0, 200), desde: 'chat' });
  // The same rule waiting in the inbox is settled by this yes.
  const list = await load(root);
  for (const item of list) if (item.estado === 'pendiente' && parecido(item.texto, clean) >= 0.7) { item.estado = 'aprobada'; item.destino = destino; }
  await save(root, list);
  return { agregada: true, nota: destino };
}
