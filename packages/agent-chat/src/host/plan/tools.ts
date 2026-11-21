/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The two tools around a video's plan: syka_receta picks or saves a recipe and
// starts the plan's documents from it; syka_plan says what the plan holds and
// keeps the person's corrections. The documents themselves are written by the
// agent with its own tools, in the order the piece needs.

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PLAN_DIR, gateBlocker } from './gate-receipt';
import { proponer } from '../../memoria/bandeja';
import { RECETA_FILE, guardarReceta, recetaHash, todasLasRecetas, validarReceta, type Receta } from './receta';
import { documentosDelPlan, guardarPlan, iniciarDocumentos, leerPlan, nuevoPlan, type Plan } from './plan';
import { AMBITOS, registrarCorreccion, reglasGlobales, type Ambito } from './correcciones';

export const RECETA_TOOL = {
  type: 'function' as const, name: 'syka_receta',
  description: 'Recipes: how a kind of video is made (launch, YouTube, vertical, clips or the person\'s own). listar shows factory and personal recipes; leer returns one in full; usar starts this project\'s plan from it: 00 Plan/BRIEF.md, HISTORIAS.md (when the recipe tells stories) and SPEC.md, filled with the recipe\'s questions, numbers, rules, banned list and controls, which you then complete and change with your own tools; guardar creates or improves a personal recipe (full recipe JSON, revision = previous + 1, nota saying what changed and from which video) only after the person said yes. Start every NEW video with usar; a recipe the person dragged into the chat wins.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    action: { type: 'string', enum: ['listar', 'leer', 'usar', 'guardar'] },
    slug: { type: 'string' },
    reemplazar: { type: 'boolean', description: 'usar: start this project over from another recipe (documents already written are kept).' },
    receta: { type: 'object', description: 'guardar: the whole recipe (version 1).' }, nota: { type: 'string', maxLength: 1200 },
  }, required: ['action'] },
};

export const PLAN_TOOL = {
  type: 'function' as const, name: 'syka_plan',
  description: 'A video\'s plan. estado: the recipe it came from, which of its documents exist (00 Plan/BRIEF.md, HISTORIAS.md, SPEC.md, REVISION.md), the person\'s rules and the last gate. nota: each correction the person asks for, with ambito (este-video: only this piece; formato: how this kind of video is made; estilo: its look and sound; global: every video; when unsure, este-video); it is remembered across videos and can teach the recipe.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    action: { type: 'string', enum: ['estado', 'nota'] },
    pedido: { type: 'string', maxLength: 600 }, cambio: { type: 'string', maxLength: 600 },
    ambito: { type: 'string', enum: [...AMBITOS] },
  }, required: ['action'] },
};

/** How a recipe's documents are taken forward, returned when a video starts from one. */
export const COMO_SEGUIR = 'Completá los documentos de 00 Plan con tus propias herramientas, en el orden que la pieza pida, y cambialos cuando cambie la pieza. BRIEF.md: lo que falte de verdad, preguntalo con syka_ask_user (si la persona escribió en este chat que no preguntes, decidí y anotalo en Supuestos). HISTORIAS.md, cuando está: mostralas con syka_ask_user, la recomendada primero; si te delegaron, construí la recomendada. SPEC.md antes de la primera escena, con syka-oficio (syka_skills, secciones brief y build). Después de cada render, la revisión de syka-oficio (sección review) en REVISION.md, con los controles de la receta comprobados. Cada corrección que pida la persona va a syka_plan nota con su ámbito.';

async function recetaDelPlan(dir: string): Promise<Receta> {
  return validarReceta(JSON.parse(await readFile(join(dir, PLAN_DIR, RECETA_FILE), 'utf8')));
}

export async function recetaTool(cwd: string, docsDir: string | undefined, personalDir: string | undefined, raw: unknown) {
  const args = (raw ?? {}) as { action?: string; slug?: string; reemplazar?: boolean; receta?: unknown; nota?: string };
  const recetas = await todasLasRecetas(docsDir, personalDir);
  const find = () => recetas.find(item => item.slug === args.slug) ?? (() => { throw Error(`No hay receta «${args.slug}». Disponibles: ${recetas.map(item => item.slug).join(', ') || 'ninguna'}.`); })();
  switch (args.action) {
    case 'listar': return { recetas: recetas.map(({ slug, nombre, tipo, descripcion, fabrica, revision }) => ({ slug, nombre, tipo, descripcion, origen: fabrica ? 'fábrica' : 'personal', revision })) };
    case 'leer': { const item = find(); return { receta: item.receta, origen: item.fabrica ? 'fábrica' : 'personal' }; }
    case 'usar': {
      const item = find();
      if (await leerPlan(cwd) && !args.reemplazar) throw Error('Este proyecto ya tiene un plan: seguí con sus documentos (syka_plan estado), o pasá reemplazar:true si la persona pidió empezar otro video.');
      const plan = nuevoPlan(item.receta, recetaHash(item.receta));
      await guardarPlan(cwd, plan);
      // The plan keeps the recipe it started from, so a later improvement never changes a video mid-way.
      await writeFile(join(cwd, PLAN_DIR, RECETA_FILE), JSON.stringify(item.receta, null, 2) + '\n');
      const globales = await reglasGlobales(personalDir);
      const documentos = await iniciarDocumentos(cwd, item.receta, globales);
      return {
        receta: `${item.receta.nombre} (rev. ${item.receta.revision})`,
        documentos: documentos.creados, ...(documentos.existentes.length ? { yaEstaban: documentos.existentes } : {}),
        reglas: { estilo: item.receta.estilo.map(r => r.texto), sonido: item.receta.sonido.map(r => r.texto), ritmo: item.receta.ritmo.map(r => r.texto), prohibidos: item.receta.prohibidos ?? [], fijo: item.receta.fijo },
        controles: item.receta.controles.map(c => c.regla),
        ...(globales.length ? { reglasDeLaPersona: globales } : {}),
        siguiente: COMO_SEGUIR,
      };
    }
    case 'guardar': {
      if (!personalDir) throw Error('No hay carpeta de skills personales configurada.');
      const receta = validarReceta(args.receta);
      if (recetas.some(item => item.slug === receta.slug && item.fabrica) && !recetas.some(item => item.slug === receta.slug && !item.fabrica)) throw Error(`«${receta.slug}» es una receta de fábrica; guardá tu versión con otro slug (por ejemplo ${receta.slug}-mia).`);
      if (!args.nota?.trim()) throw Error('Contá en nota qué cambió y de qué video salió.');
      return { guardada: await guardarReceta(personalDir, receta, args.nota) };
    }
    default: throw Error('Acción de receta desconocida.');
  }
}

export async function planTool(cwd: string, raw: unknown, personalDir?: string) {
  const args = (raw ?? {}) as Record<string, unknown>;
  const plan = await leerPlan(cwd);
  if (!plan) throw Error('Este proyecto todavía no tiene plan. Elegí una receta con syka_receta listar y empezá con syka_receta usar.');
  const receta = await recetaDelPlan(cwd);
  switch (args.action) {
    case 'estado': {
      const globales = await reglasGlobales(personalDir);
      const documentos = await documentosDelPlan(cwd);
      const gate = await gateBlocker(cwd);
      return { receta: `${receta.nombre} (rev. ${receta.revision})`, documentos, notas: plan.notas.length,
        ...(globales.length ? { reglasDeLaPersona: globales } : {}), gate: gate ?? 'pasó sobre la versión actual', siguiente: COMO_SEGUIR };
    }
    case 'nota': {
      if (typeof args.pedido !== 'string' || !args.pedido.trim()) throw Error('Anotá qué pidió la persona.');
      const ambito = AMBITOS.includes(args.ambito as Ambito) ? args.ambito as Ambito : undefined;
      const nota = { pedido: args.pedido.trim(), cambio: typeof args.cambio === 'string' ? args.cambio.trim() : '', at: new Date().toISOString(), ...(ambito ? { ambito } : {}) };
      plan.notas.push(nota);
      await guardarPlan(cwd, plan);
      // The log is memory, not the plan: a failure to write it never loses the note.
      const repetidas = personalDir ? await registrarCorreccion(personalDir, { ...nota, proyecto: cwd, receta: receta.slug }).catch(() => []) : [];
      const videos = new Set(repetidas.map(row => row.proyecto)).size;
      // A correction asked in other videos is a rule candidate: it also waits in the memory's inbox for the person's yes.
      if (videos && process.env.SYKA_MEMORIA_DIR) await proponer(process.env.SYKA_MEMORIA_DIR, { texto: nota.cambio || nota.pedido,
        ambito: ambito === 'formato' ? `formato:${receta.slug}` : 'global', por: `Lo pediste en ${videos + 1} videos`,
        evidencia: { fecha: nota.at.slice(0, 10), proyecto: cwd, pedido: nota.pedido } }).catch(() => undefined);
      return { notas: plan.notas.length, ...(videos ? { repetida: { videosAnteriores: videos, ejemplo: repetidas.at(-1)!.pedido },
        siguiente: `La persona ya pidió esto en ${videos === 1 ? 'otro video' : `${videos} videos anteriores`}. Aplicalo y, al terminar, preguntale con syka_ask_user si lo guardás para siempre: como regla de la receta (formato o estilo) o para todos los videos (syka_reglas agregar).` } : {}) };
    }
    default: throw Error('Acción de plan desconocida: estado o nota. Los documentos de 00 Plan se escriben con tus propias herramientas.');
  }
}

/**
 * After a delivered video, what the app offers: a video made from a factory
 * recipe can become the person's own recipe; one made from their recipe can
 * feed the corrections they asked for back into it. Offered once per state
 * of the notes, so a re-delivery without new corrections stays quiet.
 */
export async function ofertaDeReceta(cwd: string): Promise<{ mode: 'crear' | 'mejorar'; receta: { slug: string; nombre: string }; mejoras: string[]; ambitos: (Exclude<Ambito, 'este-video'> | null)[] } | null> {
  const plan = await leerPlan(cwd);
  if (!plan) return null;
  const receta = await recetaDelPlan(cwd).catch(() => null);
  if (!receta) return null;
  // One-offs for this piece stay in its plan; everything else can teach the recipe or the person's rules.
  const notas = plan.notas.filter(nota => nota.ambito !== 'este-video');
  const mejoras = notas.map(nota => nota.cambio ? `${nota.pedido} → ${nota.cambio}` : nota.pedido);
  const ambitos = notas.map(nota => nota.ambito === 'formato' || nota.ambito === 'estilo' || nota.ambito === 'global' ? nota.ambito : null);
  const mode = receta.origen.tipo === 'fabrica' ? 'crear' as const : 'mejorar' as const;
  if (mode === 'mejorar' && !mejoras.length) return null;
  const firma = JSON.stringify([mode, mejoras]);
  if (plan.ofertaReceta === firma) return null;
  const actualizado: Plan = { ...plan, ofertaReceta: firma };
  await guardarPlan(cwd, actualizado);
  return { mode, receta: { slug: receta.slug, nombre: receta.nombre }, mejoras, ambitos };
}
