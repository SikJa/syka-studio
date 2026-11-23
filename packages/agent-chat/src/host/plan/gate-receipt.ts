/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The gate's receipt: what it judged, and the exact source it judged. A
// delivery is "ready" only while the receipt passed and the source has not
// changed since; any edit after the gate needs the gate again.

import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

/** The visible folder a video's plan and receipts live in, beside "01 Crudos". */
export const PLAN_DIR = '00 Plan';
export const RECEIPT_FILE = 'gate.json';
const SOURCE = /\.(tsx?|jsx?|css|json)$/i;
const SKIP = new Set(['node_modules', 'cache', '.syka', PLAN_DIR, '01 Crudos', '02 Finales', '03 Assets reutilizables', '90 Descartable', 'assets']);

export type GateReceipt = { version: 1; passed: boolean; at: string; scene: string; errors: number; warnings: number; codes: string[]; source: string };

/** One hash over the composition's code: the entry plus any components it imports. */
export async function sourceHash(dir: string): Promise<string> {
  const files: string[] = [];
  const walk = async (folder: string, depth: number) => {
    for (const entry of await readdir(folder, { withFileTypes: true }).catch(() => [])) {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) { if (depth < 4 && !SKIP.has(entry.name) && !entry.name.startsWith('.')) await walk(path, depth + 1); }
      else if (SOURCE.test(entry.name) && !/^(package(-lock)?|tsconfig)\.json$/i.test(entry.name)) files.push(path);
    }
  };
  await walk(dir, 0);
  const hash = createHash('sha256');
  for (const file of files.sort()) hash.update(relative(dir, file).replaceAll('\\', '/')).update('\0').update(await readFile(file)).update('\0');
  return hash.digest('hex');
}

type GateResult = { passed?: unknown; issues?: unknown };
export async function writeGateReceipt(dir: string, scene: string, result: unknown): Promise<GateReceipt | null> {
  const value = result as GateResult;
  if (!value || typeof value.passed !== 'boolean' || !Array.isArray(value.issues)) return null;
  const issues = value.issues as { code?: string; severity?: string }[];
  const receipt: GateReceipt = { version: 1, passed: value.passed, at: new Date().toISOString(), scene,
    errors: issues.filter(issue => issue.severity === 'error').length, warnings: issues.filter(issue => issue.severity === 'warning').length,
    codes: [...new Set(issues.map(issue => String(issue.code)))], source: await sourceHash(dir) };
  const folder = join(dir, PLAN_DIR);
  await mkdir(folder, { recursive: true });
  const temporary = join(folder, `.${RECEIPT_FILE}.${process.pid}.tmp`);
  await writeFile(temporary, JSON.stringify(receipt, null, 2) + '\n');
  await rename(temporary, join(folder, RECEIPT_FILE));
  return receipt;
}

export async function readGateReceipt(dir: string): Promise<GateReceipt | null> {
  try { const value = JSON.parse(await readFile(join(dir, PLAN_DIR, RECEIPT_FILE), 'utf8')) as GateReceipt; return value?.version === 1 ? value : null; }
  catch { return null; }
}

/** Share of the frame each side keeps clear for every text, from the plan's recipe; none without a plan. */
export type Margins = { top: number; bottom: number; left: number; right: number };
export async function planZone(dir: string): Promise<Margins | undefined> {
  try {
    const plan = JSON.parse(await readFile(join(dir, PLAN_DIR, 'plan.json'), 'utf8')) as { formato?: { zonaSegura?: { arriba: number; abajo: number; izquierda: number; derecha: number } } };
    const zone = plan.formato?.zonaSegura;
    return zone ? { top: zone.arriba, bottom: zone.abajo, left: zone.izquierda, right: zone.derecha } : undefined;
  } catch { return undefined; }
}

/** How long the plan's recipe lets the whole frame stand still; undefined keeps the gate's default. */
export async function planStillMax(dir: string): Promise<number | undefined> {
  try {
    const plan = JSON.parse(await readFile(join(dir, PLAN_DIR, 'plan.json'), 'utf8')) as { formato?: { quietoMaximo?: number } };
    const value = plan.formato?.quietoMaximo;
    return typeof value === 'number' && value >= 1 && value <= 30 ? value : undefined;
  } catch { return undefined; }
}

/**
 * A piece built without its plan. In the production of 14/11/2026 the assistant went straight to the scene: no
 * recipe, no BRIEF or SPEC, so none of the craft rules reached the video. The gate is the one step every new
 * piece goes through, so it is where the missing plan is caught: an error, fixed by starting the documents.
 * In the blind tests of 17/11/2026 the assistant answered the bare check by writing a SPEC after the scene, so
 * the plan has to come from a recipe (plan.json is written only by syka_receta usar) and SPEC has to say in
 * PIEZAS which tested blocks the piece took from, or why none fit.
 */
export const PLAN_FILES = ['SPEC.md', 'BRIEF.md'] as const;
const RECIPE_PLAN = 'plan.json';
const exists = (path: string) => readFile(path).then(() => true, () => false);

/** True when SPEC fills PIEZAS: a "PIEZAS:" line or a "PIEZAS" heading followed by text that is not a placeholder. */
export function piezasFilled(spec: string): boolean {
  const lines = spec.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const inline = /^\s*(?:[-*]\s*)?\**PIEZAS\**\s*:\s*(.*)$/i.exec(line);
    const heading = /^\s*#{1,6}\s*PIEZAS\b/i.test(line);
    if (!inline && !heading) continue;
    // The section's own text: the rest of the line, then the lines up to the next heading or "FIELD:" line.
    const text = [inline?.[1] ?? ''];
    for (const next of lines.slice(i + 1, i + 8)) {
      if (/^\s*#{1,6}\s/.test(next) || /^\s*[A-ZÁÉÍÓÚ]{4,}\s*:/.test(next)) break;
      text.push(next);
    }
    const first = text.map(l => l.trim()).find(Boolean);
    if (first && !first.startsWith('[')) return true;
  }
  return false;
}

export async function planIssue(dir: string): Promise<{ code: 'plan-missing'; severity: 'error'; message: string; ranges: [] } | null> {
  const folder = join(dir, PLAN_DIR);
  const issue = (message: string) => ({ code: 'plan-missing' as const, severity: 'error' as const, message, ranges: [] as [] });
  const found = await Promise.all(PLAN_FILES.map(name => exists(join(folder, name))));
  if (!found.some(Boolean)) return issue(`This piece has no plan: there is no ${PLAN_DIR}/SPEC.md or BRIEF.md. Call syka_receta usar (it starts BRIEF, HISTORIAS and SPEC from the recipe that fits), read syka-oficio, complete SPEC with its numbers, PIEZAS and PROHIBIDOS, check the scene against it and run gate again.`);
  if (!await exists(join(folder, RECIPE_PLAN))) return issue(`This plan did not start from a recipe: ${PLAN_DIR}/${RECIPE_PLAN} is missing. Call syka_receta usar with the recipe that fits (it keeps the documents you already wrote), read its rules and controls, check the scene against them and run gate again.`);
  const spec = await readFile(join(folder, 'SPEC.md'), 'utf8').catch(() => '');
  if (!piezasFilled(spec)) return issue(`${PLAN_DIR}/SPEC.md has no PIEZAS. Read syka_skills syka-html-motion file blocks/isla-<category>.md for this kind of scene, open the code of two or three blocks (blocks/remocn/<id>.remocn.js), take what serves the piece, write in SPEC "PIEZAS: de <id>: <what you took>" for each, and run gate again. If none fits after reading the index, write "PIEZAS: ninguna: <why>".`);
  return null;
}

/** The gate's result with the plan check added: a missing plan fails it like any other error. */
export async function withPlanIssue(dir: string, result: unknown): Promise<unknown> {
  const value = result as GateResult;
  if (!value || typeof value.passed !== 'boolean' || !Array.isArray(value.issues)) return result;
  const issue = await planIssue(dir);
  return issue ? { ...value, passed: false, issues: [issue, ...value.issues] } : result;
}

/**
 * What keeps a composition from being delivered as ready: a gate that failed, or code changed after the gate. A
 * piece never gated is not held (the gate cannot judge every edit); a small correction is not held only for lacking
 * a plan, when that was the gate's one error.
 */
export async function deliveryBlocker(dir: string, correccion: boolean): Promise<string | null> {
  const receipt = await readGateReceipt(dir);
  if (!receipt) return null;
  const onlyPlan = receipt.errors === 1 && receipt.codes.includes('plan-missing');
  if (!receipt.passed && !(correccion && onlyPlan)) return `el último gate falló (${receipt.errors} error${receipt.errors === 1 ? '' : 'es'}: ${receipt.codes.join(', ')}). Corregí y volvé a correr gate.`;
  if (receipt.source !== await sourceHash(dir)) return 'el código cambió después del último gate. Volvé a correr gate sobre la versión final.';
  return null;
}

/** Why the current source has no passing gate, or null when it has one. */
export async function gateBlocker(dir: string): Promise<string | null> {
  const receipt = await readGateReceipt(dir);
  if (!receipt) return 'Falta correr gate sobre la escena terminada.';
  if (!receipt.passed) return `El último gate falló (${receipt.errors} error${receipt.errors === 1 ? '' : 'es'}: ${receipt.codes.join(', ')}). Corregí y volvé a correrlo.`;
  if (receipt.source !== await sourceHash(dir)) return 'El código cambió después del último gate. Volvé a correr gate sobre la versión final.';
  return null;
}
