import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aprobar, descartar, destinoDe, pendientes, proponer } from '../src/memoria/bandeja';
import { ensureVault } from '../src/memoria/starter';
import { readNote, rulesOf } from '../src/memoria/vault';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'syka-bandeja-'));
  await ensureVault(root, [{ slug: 'vertical', nombre: 'Video vertical' }]);
});
afterEach(async () => { await rm(root, { recursive: true, force: true }); });
const rules = async (path: string) => rulesOf((await readNote(root, path)).body).map(rule => rule.text);

describe('rules waiting for the person', () => {
  it('sends each scope to its note', async () => {
    expect(await destinoDe(root, 'global')).toBe('Reglas.md');
    expect(await destinoDe(root, 'formato:vertical')).toBe('Formatos/Video vertical.md');
    expect(await destinoDe(root, 'oficio:subtítulos')).toBe('Oficios/Subtítulos.md');
    expect(await destinoDe(root, 'oficio:captions')).toBe('Oficios/Subtítulos.md');
    expect(await destinoDe(root, 'formato:inexistente')).toBe('Reglas.md');
  });

  it('counts a correction asked again instead of piling up copies, and never writes a rule by itself', async () => {
    await proponer(root, { texto: 'Subtítulos de dos líneas como máximo', ambito: 'oficio:subtítulos', por: 'Lo pediste en dos videos', evidencia: { fecha: '2026-11-20', proyecto: 'A' } });
    const again = await proponer(root, { texto: 'Los subtítulos nunca más de dos líneas como máximo', ambito: 'oficio:subtítulos', por: 'otra vez', evidencia: { fecha: '2026-11-21', proyecto: 'B' } });
    expect(again.propuesta).toMatchObject({ veces: 2 });
    expect(await pendientes(root)).toHaveLength(1);
    expect(await rules('Oficios/Subtítulos.md')).toEqual([]);
  });

  it('writes an approved rule in its note, with the history of where it came from', async () => {
    const { propuesta } = await proponer(root, { texto: 'Gancho en el primer segundo', ambito: 'formato:vertical', por: 'Corregido 3 veces' });
    expect(await aprobar(root, propuesta!.id)).toMatchObject({ estado: 'guardada', nota: 'Formatos/Video vertical.md' });
    expect(await rules('Formatos/Video vertical.md')).toEqual(['Gancho en el primer segundo']);
    expect(await pendientes(root)).toEqual([]);
    expect(await readFile(join(root, '.syka-memoria', 'historial.jsonl'), 'utf8')).toContain('"accion":"aprobada"');
    expect((await proponer(root, { texto: 'Gancho en el primer segundo del video', ambito: 'formato:vertical', por: 'x' })).yaEsRegla).toBe('Gancho en el primer segundo');
  });

  it('asks which rule stays when a new one clashes, and keeps only one', async () => {
    const first = await proponer(root, { texto: 'Música a -20 dB debajo de la voz', por: 'x' });
    await aprobar(root, first.propuesta!.id);
    const second = await proponer(root, { texto: 'Música a -15 dB debajo de la voz', por: 'y' });
    expect(await aprobar(root, second.propuesta!.id)).toMatchObject({ estado: 'choque', choque: 'Música a -20 dB debajo de la voz' });
    expect(await aprobar(root, second.propuesta!.id, { decision: 'reemplazar' })).toMatchObject({ estado: 'guardada' });
    expect(await rules('Reglas.md')).toEqual(['Música a -15 dB debajo de la voz']);
    expect(await readFile(join(root, '.syka-memoria', 'historial.jsonl'), 'utf8')).toContain('"reemplaza":"Música a -20 dB debajo de la voz"');
  });

  it('lets the person say it was only for that video', async () => {
    const { propuesta } = await proponer(root, { texto: 'Fondo verde', por: 'x' });
    await descartar(root, propuesta!.id);
    expect(await pendientes(root)).toEqual([]);
    await expect(aprobar(root, propuesta!.id)).rejects.toThrow(/pendiente/);
  });
});

describe('rules approved in the chat', () => {
  it('go into the memory when there is one, and old skill rules are still read without repeats', async () => {
    const { agregarReglaGlobal, reglasGlobales } = await import('../src/host/plan/correcciones');
    const previous = process.env.SYKA_MEMORIA_DIR;
    const personal = await mkdtemp(join(tmpdir(), 'syka-personal-'));
    process.env.SYKA_MEMORIA_DIR = root;
    try {
      const pending = await proponer(root, { texto: 'Nunca publicar sin mi OK', por: 'x' });
      expect(await agregarReglaGlobal(personal, 'Nunca publicar sin mi OK', 'chat')).toMatchObject({ agregada: true, reglas: 1 });
      expect(await rules('Reglas.md')).toEqual(['Nunca publicar sin mi OK']);
      expect(await pendientes(root)).toEqual([]);
      expect(pending.propuesta).toBeDefined();
      expect(await reglasGlobales(personal)).toEqual(['Nunca publicar sin mi OK']);
    } finally {
      if (previous === undefined) delete process.env.SYKA_MEMORIA_DIR; else process.env.SYKA_MEMORIA_DIR = previous;
      await rm(personal, { recursive: true, force: true });
    }
  });
});
