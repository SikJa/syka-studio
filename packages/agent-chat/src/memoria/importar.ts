/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// What Syka already remembered before the memory existed, copied into it once: the rules the person approved for
// every video (the syka-reglas skill), their brand kits and the log of what they corrected in each video. The originals stay where they are and keep working;
// a later run never copies again, so a rule the person deletes from the memory does not come back.

import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MACHINE_DIR, cleanTitle, createNoteIfMissing, newRuleId, readNote, rulesOf, today, withRule, writeNote } from './vault';
import { ensureVault, recipesIn, type Formato } from './starter';

const IMPORT_MARKER = 'importado.json';
const CORRECTIONS = 'correcciones.jsonl';

/**
 * The log of what the person corrected in each video moves into the memory, so it travels with it. Copied once,
 * when the memory has none yet; the old log stays where it was.
 */
export async function traerCorrecciones(root: string, personalDir: string | undefined): Promise<boolean> {
  if (!personalDir) return false;
  const target = join(root, MACHINE_DIR, CORRECTIONS), source = join(personalDir, MACHINE_DIR, CORRECTIONS);
  if (await stat(target).then(() => true, () => false)) return false;
  if (!(await stat(source).then(info => info.isFile() && info.size > 0, () => false))) return false;
  await mkdir(join(root, MACHINE_DIR), { recursive: true });
  await copyFile(source, target);
  return true;
}

/** The rules of the syka-skill file: `- texto (aprobada · fecha · fuente)`. */
export function reglasDeLaSkill(text: string): { texto: string; fecha: string; fuente: string }[] {
  return text.split(/\r?\n/).flatMap(line => {
    const match = /^- (.+?) \(aprobada · ([^·)]+) · ([^)]+)\)$/.exec(line.trim());
    return match ? [{ texto: match[1]!, fecha: match[2]!.trim(), fuente: match[3]!.trim() }] : [];
  });
}

type Kit = { name?: unknown; colors?: unknown; fonts?: unknown; references?: unknown; tone?: unknown; notes?: unknown };
const strings = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && !!item.trim()) : [];

/**
 * A brand kit as a note in Marcas/, so the agent finds it like any other memory; an existing note is never
 * overwritten (the person may have written rules in it). True when the note was created.
 */
export async function notaDeMarca(root: string, kit: Kit, origen = 'Copiada del brand kit de Syka'): Promise<boolean> {
  if (typeof kit.name !== 'string' || !kit.name.trim()) return false;
  const title = (() => { try { return cleanTitle(kit.name as string); } catch { return null; } })();
  if (!title) return false;
  const tone = typeof kit.tone === 'string' ? kit.tone.trim() : '', notes = typeof kit.notes === 'string' ? kit.notes.trim() : '';
  const body = [`# ${title}`, '', `Parte de [[Marcas]]. ${origen}; el logo y los archivos siguen en Configuración › Brand kit.`, '',
    ...(tone ? ['## Tono', '', tone, ''] : []), ...(notes ? ['## Notas', '', notes, ''] : []), '## Reglas', ''].join('\n');
  return createNoteIfMissing(root, `Marcas/${title}.md`, {
    type: 'marca', scope: `marca:${title.toLocaleLowerCase('es').replace(/\s+/g, '-')}`, summary: `Marca ${title}: colores, tipografías y tono.`,
    colores: strings(kit.colors), tipografias: strings(kit.fonts), referencias: strings(kit.references), updated: today(),
  }, body);
}

/** Copies what Syka remembered before into the memory, once. */
export async function importarMemoriaPrevia(root: string, sources: { personalDir?: string; onboardingDir?: string }): Promise<{ reglas: number; marcas: number } | null> {
  const marker = join(root, MACHINE_DIR, IMPORT_MARKER);
  if (await readFile(marker).then(() => true, () => false)) return null;
  let reglas = 0, marcas = 0;

  if (sources.personalDir) {
    const skill = await readFile(join(sources.personalDir, 'syka-reglas', 'SKILL.md'), 'utf8').catch(() => '');
    const found = reglasDeLaSkill(skill);
    if (found.length) {
      const note = await readNote(root, 'Reglas.md');
      const known = new Set(rulesOf(note.body).map(rule => rule.text.toLocaleLowerCase('es')));
      let body = note.body;
      const provenance: Record<string, { fuente: string; importada: string }> = {};
      for (const rule of found) {
        if (known.has(rule.texto.toLocaleLowerCase('es'))) continue;
        const id = newRuleId();
        body = withRule(body, rule.texto, /^\d{4}-\d{2}-\d{2}$/.test(rule.fecha) ? rule.fecha : today(), id);
        provenance[id] = { fuente: rule.fuente, importada: 'syka-reglas' };
        reglas++;
      }
      if (reglas) {
        await writeNote(root, 'Reglas.md', { body }, note.hash);
        await writeFile(join(root, MACHINE_DIR, 'reglas-importadas.json'), `${JSON.stringify(provenance, null, 2)}\n`);
      }
    }
  }

  if (sources.onboardingDir) {
    const state = await readFile(join(sources.onboardingDir, 'onboarding.json'), 'utf8').then(text => JSON.parse(text) as { kits?: Kit[] }, () => null);
    for (const kit of Array.isArray(state?.kits) ? state!.kits : []) if (await notaDeMarca(root, kit)) marcas++;
  }

  await writeFile(marker, `${JSON.stringify({ version: 1, fecha: today(), reglas, marcas }, null, 2)}\n`);
  return { reglas, marcas };
}

/** The memory ready to use: created where missing, with a note per recipe and what Syka remembered before copied in. */
export async function prepararMemoria(root: string, sources: { recetasDir?: string; personalDir?: string; onboardingDir?: string }): Promise<{ creadas: string[]; importado: { reglas: number; marcas: number } | null }> {
  const fabrica = await recipesIn(sources.recetasDir);
  const personales = await recipesIn(sources.personalDir, true);
  // A personal recipe with a factory slug replaces it, as it does when a video starts.
  const formatos: Formato[] = [...fabrica.filter(recipe => !personales.some(own => own.slug === recipe.slug)), ...personales];
  const creadas = await ensureVault(root, formatos);
  const importado = await importarMemoriaPrevia(root, sources);
  await traerCorrecciones(root, sources.personalDir).catch(() => false);
  return { creadas, importado };
}

