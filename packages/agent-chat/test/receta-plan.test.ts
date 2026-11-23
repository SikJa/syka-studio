import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { planTool, recetaTool, ofertaDeReceta } from '../src/host/plan/tools';
import { validarReceta } from '../src/host/plan/receta';
import { reglasTool } from '../src/host/plan/correcciones';
import { leerPlan } from '../src/host/plan/plan';
import { writeGateReceipt, planZone, withPlanIssue, piezasFilled } from '../src/host/plan/gate-receipt';
import { projectDelivery } from '../src/host/project-delivery';
import { tools as catalog } from '@diffusionstudio/dapi';

const docs = resolve(__dirname, '../../../docs');
let project: string, personal: string;
beforeEach(async () => {
  project = await mkdtemp(join(tmpdir(), 'syka-plan-'));
  personal = await mkdtemp(join(tmpdir(), 'syka-recetas-'));
  await writeFile(join(project, 'index.tsx'), 'export default () => null;\n');
});
afterEach(async () => { await rm(project, { recursive: true, force: true }); await rm(personal, { recursive: true, force: true }); });

const doc = (name: string) => readFile(join(project, '00 Plan', name), 'utf8');

describe('recetas y planes', () => {
  it('ships valid factory recipes that list with personal ones', async () => {
    const receta = validarReceta(JSON.parse(await readFile(join(docs, 'recetas/lanzamiento/receta.json'), 'utf8')));
    expect(receta.fases.historias).toBe(true);
    for (const slug of ['youtube', 'vertical', 'clips']) expect(validarReceta(JSON.parse(await readFile(join(docs, `recetas/${slug}/receta.json`), 'utf8'))).slug).toBe(slug);
    const listed = await recetaTool(project, docs, personal, { action: 'listar' }) as { recetas: { slug: string; origen: string }[] };
    expect(listed.recetas).toContainEqual(expect.objectContaining({ slug: 'lanzamiento', origen: 'fábrica' }));
  });

  it('starts a video with documents filled from the recipe, never a phase to walk', async () => {
    const start = await recetaTool(project, docs, personal, { action: 'usar', slug: 'lanzamiento' }) as { documentos: string[]; controles: string[]; reglas: { prohibidos: string[] }; siguiente: string };
    expect(start.documentos).toEqual(['00 Plan/BRIEF.md', '00 Plan/HISTORIAS.md', '00 Plan/SPEC.md']);
    expect(start.reglas.prohibidos.length).toBeGreaterThan(0);
    expect(start.siguiente).toMatch(/tus propias herramientas/);
    expect(await doc('BRIEF.md')).toMatch(/¿Cuál es la única idea/);
    expect(await doc('HISTORIAS.md')).toMatch(/Tres películas distintas[\s\S]*\(recomendada\)[\s\S]*Los primeros 2 segundos/);
    const spec = await doc('SPEC.md');
    expect(spec).toMatch(/FORMATO:\s+1920x1080, 30 fps/);
    expect(spec).toMatch(/## Prohibidos de la receta[\s\S]*Pantallas, clientes o métricas inventadas/);
    expect(spec).toMatch(/## Controles[\s\S]*La escena marca es la última o la anteúltima/);
    await expect(recetaTool(project, docs, personal, { action: 'usar', slug: 'lanzamiento' })).rejects.toThrow(/ya tiene un plan/);
    // Starting over never overwrites what was already written.
    await writeFile(join(project, '00 Plan', 'SPEC.md'), 'mi spec');
    const again = await recetaTool(project, docs, personal, { action: 'usar', slug: 'vertical', reemplazar: true }) as { documentos: string[]; yaEstaban: string[] };
    expect(again.yaEstaban).toEqual(expect.arrayContaining(['00 Plan/BRIEF.md', '00 Plan/SPEC.md']));
    expect(await doc('SPEC.md')).toBe('mi spec');
    await expect(planTool(project, { action: 'escenas' })).rejects.toThrow(/estado o nota/);
  });

  it('writes the vertical safe zone in pixels and gives the gate the same zone for every text', async () => {
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'vertical' });
    expect(await doc('SPEC.md')).toMatch(/y 168–1330 px/);
    await expect(doc('HISTORIAS.md')).rejects.toThrow();
    expect(await planZone(project)).toEqual({ top: 0.0875, bottom: 0.3073, left: 0.06, right: 0.15 });
  });

  it('starts a clip from candidate moments and a recording from its transcript', async () => {
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'clips' });
    expect(await doc('HISTORIAS.md')).toMatch(/# Momentos candidatos[\s\S]*Inicio y fin en el original/);
    expect(await doc('BRIEF.md')).toMatch(/## Material[\s\S]*01 Crudos/);
  });

  it('says which documents exist and how the last gate went', async () => {
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'vertical' });
    expect(await planTool(project, { action: 'estado' })).toMatchObject({ documentos: { 'BRIEF.md': true, 'HISTORIAS.md': false, 'SPEC.md': true, 'REVISION.md': false }, gate: expect.stringMatching(/Falta correr gate/) });
    await writeGateReceipt(project, 'main', { passed: true, issues: [] });
    expect(await planTool(project, { action: 'estado' })).toMatchObject({ gate: 'pasó sobre la versión actual' });
  });

  it('never holds a delivery back for a plan, only for a gate that failed or code changed after it', async () => {
    const ready = (message: string, extra: Record<string, unknown> = {}) => projectDelivery(project, { status: 'ready', message, artifact: 'index.tsx', evidence: ['index.tsx'], ...extra });
    await expect(ready('Listo')).resolves.toMatchObject({ kind: 'complete' });
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'lanzamiento' });
    await expect(ready('Listo otra vez')).resolves.toMatchObject({ kind: 'complete' });

    await writeGateReceipt(project, 'main', { passed: false, issues: [{ code: 'text-overflow', severity: 'error' }] });
    await expect(ready('Listo con el gate en rojo')).rejects.toThrow(/último gate falló.*text-overflow.*status review/s);
    await expect(projectDelivery(project, { status: 'review', message: 'Avance', artifact: 'index.tsx' })).resolves.toMatchObject({ kind: 'review' });

    // A small correction is not held only for the missing plan.
    await writeGateReceipt(project, 'main', { passed: false, issues: [{ code: 'plan-missing', severity: 'error' }] });
    await expect(ready('Retoque')).rejects.toThrow(/plan-missing/);
    await expect(ready('Retoque', { correccion: true })).resolves.toMatchObject({ kind: 'complete' });

    await writeGateReceipt(project, 'main', { passed: true, issues: [] });
    await expect(ready('Listo con gate')).resolves.toMatchObject({ kind: 'complete' });
    const entry = join(project, 'index.tsx');
    const code = await readFile(entry, 'utf8');
    await writeFile(entry, `${code}\n// cambio después del gate\n`);
    try { await expect(ready('Listo sin volver a correrlo')).rejects.toThrow(/cambió después del último gate/); }
    finally { await writeFile(entry, code); }
    await expect(ready('Listo de nuevo')).resolves.toMatchObject({ kind: 'complete' });
  });

  it('reads a plan from before the documents, keeping its recipe and notes', async () => {
    await mkdir(join(project, '00 Plan'));
    await writeFile(join(project, '00 Plan', 'plan.json'), JSON.stringify({ version: 1, receta: { slug: 'lanzamiento', nombre: 'Lanzamiento de producto', revision: 1, hash: 'x' }, formato: { ancho: 1920, alto: 1080, fps: 30, duracion: { min: 15, max: 40 } }, storyboard: false, brief: {}, historias: [], elegida: null, duracion: 24, escenas: [{ id: 'a' }], sonido: null, marca: null, aprobacion: null, notas: [{ pedido: 'música más baja', cambio: '-3 dB', at: 'x' }] }));
    expect(await leerPlan(project)).toEqual({ version: 2, receta: { slug: 'lanzamiento', nombre: 'Lanzamiento de producto', revision: 1, hash: 'x' }, formato: { ancho: 1920, alto: 1080, fps: 30, duracion: { min: 15, max: 40 } }, notas: [{ pedido: 'música más baja', cambio: '-3 dB', at: 'x' }] });
  });

  it('saves a personal recipe as a draggable skill, keeping every revision', async () => {
    const base = JSON.parse(await readFile(join(docs, 'recetas/lanzamiento/receta.json'), 'utf8'));
    await expect(recetaTool(project, docs, personal, { action: 'guardar', receta: base, nota: 'x' })).rejects.toThrow(/de fábrica/);
    const mine = { ...base, revision: 1, slug: 'mi-lanzamiento', nombre: 'Mi lanzamiento', origen: { tipo: 'video-aprobado', detalle: 'golden-mountain' } };
    await recetaTool(project, docs, personal, { action: 'guardar', receta: mine, nota: 'Desde el video aprobado.' });
    const skill = await readFile(join(personal, 'mi-lanzamiento', 'SKILL.md'), 'utf8');
    expect(skill).toMatch(/^---\nname: mi-lanzamiento/);
    expect(skill).toMatch(/documentos de 00 Plan/);
    await expect(recetaTool(project, docs, personal, { action: 'guardar', receta: mine, nota: 'otra vez' })).rejects.toThrow(/revisión 1; guardá la 2/);
    await recetaTool(project, docs, personal, { action: 'guardar', receta: { ...mine, revision: 2 }, nota: 'Subtítulos 10 % más chicos.' });
    expect(await readFile(join(personal, 'mi-lanzamiento', 'historial', 'revision-1.json'), 'utf8')).toMatch(/"revision": 1/);
    expect(await readFile(join(personal, 'mi-lanzamiento', 'historial.md'), 'utf8')).toMatch(/Revisión 2[\s\S]*más chicos/);
  });

  it('offers once to keep a delivered video as a recipe, and again when new corrections arrive', async () => {
    expect(await ofertaDeReceta(project)).toBeNull();
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'lanzamiento' });
    expect(await ofertaDeReceta(project)).toEqual({ mode: 'crear', receta: { slug: 'lanzamiento', nombre: 'Lanzamiento de producto' }, mejoras: [], ambitos: [] });
    expect(await ofertaDeReceta(project)).toBeNull();
    await planTool(project, { action: 'nota', pedido: 'música más baja', cambio: '-3 dB' });
    expect(await ofertaDeReceta(project)).toMatchObject({ mode: 'crear', mejoras: ['música más baja → -3 dB'] });
  });

  it('offers to improve a personal recipe only with corrections to add', async () => {
    const base = JSON.parse(await readFile(join(docs, 'recetas/lanzamiento/receta.json'), 'utf8'));
    await recetaTool(project, docs, personal, { action: 'guardar', receta: { ...base, revision: 1, slug: 'mia', nombre: 'Mía', origen: { tipo: 'video-aprobado', detalle: 'x' } }, nota: 'primera' });
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'mia' });
    expect(await ofertaDeReceta(project)).toBeNull();
    await planTool(project, { action: 'nota', pedido: 'subtítulos más chicos' });
    expect(await ofertaDeReceta(project)).toEqual({ mode: 'mejorar', receta: { slug: 'mia', nombre: 'Mía' }, mejoras: ['subtítulos más chicos'], ambitos: [null] });
  });

  it('ignores folders in the skills directory that are not recipes', async () => {
    await mkdir(join(personal, 'otra-skill'));
    await writeFile(join(personal, 'otra-skill', 'SKILL.md'), '# skill');
    const listed = await recetaTool(project, docs, personal, { action: 'listar' }) as { recetas: { slug: string }[] };
    expect(listed.recetas.map(r => r.slug).sort()).toEqual(['clips', 'lanzamiento', 'vertical', 'youtube']);
  });

  it('keeps one-off corrections out of the recipe offer and tags the rest by scope', async () => {
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'lanzamiento' });
    await planTool(project, { action: 'nota', pedido: 'el logo más arriba en este', ambito: 'este-video' }, personal);
    await planTool(project, { action: 'nota', pedido: 'cortar los carraspeos', ambito: 'formato' }, personal);
    await planTool(project, { action: 'nota', pedido: 'nunca música con voz', ambito: 'global' }, personal);
    expect(await ofertaDeReceta(project)).toMatchObject({ mejoras: ['cortar los carraspeos', 'nunca música con voz'], ambitos: ['formato', 'global'] });
    const plan = JSON.parse(await readFile(join(project, '00 Plan', 'plan.json'), 'utf8'));
    expect(plan.notas[1]).toMatchObject({ ambito: 'formato' });
  });

  it('remembers corrections across projects and flags one asked again', async () => {
    await recetaTool(project, docs, personal, { action: 'usar', slug: 'youtube' });
    expect(await planTool(project, { action: 'nota', pedido: 'Cortá los carraspeos entre frases', ambito: 'formato' }, personal)).not.toHaveProperty('repetida');
    const other = await mkdtemp(join(tmpdir(), 'syka-plan-'));
    try {
      await writeFile(join(other, 'index.tsx'), 'export default () => null;\n');
      await recetaTool(other, docs, personal, { action: 'usar', slug: 'youtube' });
      const again = await planTool(other, { action: 'nota', pedido: 'cortá también los carraspeos entre las frases', ambito: 'formato' }, personal) as { repetida?: { videosAnteriores: number }; siguiente: string };
      expect(again.repetida).toMatchObject({ videosAnteriores: 1 });
      expect(again.siguiente).toMatch(/syka_reglas agregar/);
      expect(await planTool(other, { action: 'nota', pedido: 'subtítulos en amarillo' }, personal)).not.toHaveProperty('repetida');
      const log = (await readFile(join(personal, '.syka-memoria', 'correcciones.jsonl'), 'utf8')).trim().split('\n').map(line => JSON.parse(line));
      expect(log).toHaveLength(3);
      expect(log[0]).toMatchObject({ proyecto: project, receta: 'youtube', ambito: 'formato' });
    } finally { await rm(other, { recursive: true, force: true }); }
  });

  it('keeps rules for every video, writes them into the SPEC and returns them when a video starts', async () => {
    await expect(reglasTool(personal, { action: 'agregar', texto: 'Cortar carraspeos' })).rejects.toThrow(/nota/);
    expect(await reglasTool(personal, { action: 'agregar', texto: 'Cortar carraspeos y respiraciones fuertes (siempre)', nota: 'reel-ia-01' })).toMatchObject({ agregada: true, reglas: 1 });
    expect(await reglasTool(personal, { action: 'agregar', texto: 'cortar los carraspeos y las respiraciones fuertes', nota: 'otro' })).toMatchObject({ agregada: false, parecida: 'Cortar carraspeos y respiraciones fuertes siempre' });
    expect(await reglasTool(personal, { action: 'listar' })).toEqual({ reglas: ['Cortar carraspeos y respiraciones fuertes siempre'] });
    expect(await readFile(join(personal, 'syka-reglas', 'SKILL.md'), 'utf8')).toMatch(/^---\nname: syka-reglas/);
    const started = await recetaTool(project, docs, personal, { action: 'usar', slug: 'youtube' }) as { reglasDeLaPersona?: string[] };
    expect(started.reglasDeLaPersona).toEqual(['Cortar carraspeos y respiraciones fuertes siempre']);
    expect(await doc('SPEC.md')).toMatch(/## Reglas de la persona[\s\S]*Cortar carraspeos y respiraciones fuertes siempre/);
    expect(await planTool(project, { action: 'estado' }, personal)).toMatchObject({ reglasDeLaPersona: ['Cortar carraspeos y respiraciones fuertes siempre'] });
    const listed = await recetaTool(project, docs, personal, { action: 'listar' }) as { recetas: { slug: string }[] };
    expect(listed.recetas.map(r => r.slug)).not.toContain('syka-reglas');
  });
});

describe('gate y plan', () => {
  it('a piece without BRIEF or SPEC fails the gate with plan-missing', async () => {
    const result = await withPlanIssue(project, { passed: true, issues: [] }) as { passed: boolean; issues: { code: string; severity: string }[] };
    expect(result.passed).toBe(false);
    expect(result.issues[0]).toMatchObject({ code: 'plan-missing', severity: 'error' });
  });
  it('the plan-missing result still matches the gate output schema', async () => {
    const gate = Object.values(catalog).find(tool => (tool as { name?: string }).name === 'gate') as { output: { safeParse: (v: unknown) => { success: boolean } } };
    const result = await withPlanIssue(project, { passed: true, duration: 5, framesChecked: 25, issues: [] });
    expect(gate.output.safeParse(result).success).toBe(true);
  });
  it('a piece with its recipe plan and PIEZAS keeps the gate result as it was', async () => {
    await mkdir(join(project, '00 Plan'), { recursive: true });
    await writeFile(join(project, '00 Plan', 'plan.json'), '{}\n');
    await writeFile(join(project, '00 Plan', 'SPEC.md'), '# SPEC\n\nPIEZAS: de remocn/lumen-count: el conteo con frenado\n');
    const original = { passed: true, issues: [{ code: 'frozen', severity: 'warning' }] };
    expect(await withPlanIssue(project, original)).toBe(original);
  });
  it('a SPEC written by hand, without the recipe, still fails with plan-missing', async () => {
    await mkdir(join(project, '00 Plan'), { recursive: true });
    await writeFile(join(project, '00 Plan', 'SPEC.md'), '# SPEC\n\nPIEZAS: ninguna: es una placa simple\n');
    const result = await withPlanIssue(project, { passed: true, issues: [] }) as { passed: boolean; issues: { code: string; message: string }[] };
    expect(result.passed).toBe(false);
    expect(result.issues[0]!.message).toMatch(/syka_receta usar/);
  });
  it('a recipe plan whose SPEC leaves PIEZAS empty fails and points to the block indexes', async () => {
    await mkdir(join(project, '00 Plan'), { recursive: true });
    await writeFile(join(project, '00 Plan', 'plan.json'), '{}\n');
    await writeFile(join(project, '00 Plan', 'SPEC.md'), '# SPEC\n\nPIEZAS:     [por plano: de <id>: <qué tomaste>]\nPROHIBIDOS: los de fábrica\n');
    const result = await withPlanIssue(project, { passed: true, issues: [] }) as { passed: boolean; issues: { code: string; message: string }[] };
    expect(result.passed).toBe(false);
    expect(result.issues[0]!.message).toMatch(/isla-<category>\.md/);
  });
  it('PIEZAS counts as a line or as a heading with text, never as a placeholder', () => {
    expect(piezasFilled('PIEZAS: de remocn/caption-stack: las páginas apiladas')).toBe(true);
    expect(piezasFilled('## PIEZAS\n\n- de remocn/chord-ring: el anillo\n')).toBe(true);
    expect(piezasFilled('- **PIEZAS**: ninguna: solo crudos')).toBe(true);
    expect(piezasFilled('PIEZAS:     [por plano]')).toBe(false);
    expect(piezasFilled('PIEZAS:\nPROHIBIDOS: los de fábrica')).toBe(false);
    expect(piezasFilled('## PIEZAS\n\n## PROHIBIDOS\n- texto')).toBe(false);
    expect(piezasFilled('# SPEC\n')).toBe(false);
  });
  it('a result that is not a gate result passes through', async () => {
    expect(await withPlanIssue(project, { error: 'no scene' })).toEqual({ error: 'no scene' });
  });
});
