import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { traerCorrecciones } from '../src/memoria/importar';
import { carpetaDeCorrecciones, leerCorrecciones, registrarCorreccion } from '../src/host/plan/correcciones';

const roots: string[] = [];
const temp = async () => { const root = await mkdtemp(join(tmpdir(), 'syka-correcciones-')); roots.push(root); return root; };
afterEach(async () => {
  delete process.env.SYKA_MEMORIA_DIR;
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true });
});

describe('corrections in the memory', () => {
  it('copies the old log into the memory once, leaving the original where it was', async () => {
    const memoria = await temp(), personal = await temp();
    const old = join(personal, '.syka-memoria', 'correcciones.jsonl');
    await mkdir(join(personal, '.syka-memoria'), { recursive: true });
    await writeFile(old, '{"pedido":"subtítulos más cortos","cambio":"dos líneas","at":"2026-11-20T01:00:00Z","proyecto":"A","receta":"clips"}\n');
    expect(await traerCorrecciones(memoria, personal)).toBe(true);
    expect(await readFile(join(memoria, '.syka-memoria', 'correcciones.jsonl'), 'utf8')).toContain('subtítulos más cortos');
    expect(await readFile(old, 'utf8')).toContain('subtítulos más cortos');
    // Never again: the memory's own log is kept as it is.
    await writeFile(old, '{"pedido":"otra cosa","cambio":"","at":"2026-11-21T01:00:00Z","proyecto":"B","receta":"clips"}\n');
    expect(await traerCorrecciones(memoria, personal)).toBe(false);
    expect(await readFile(join(memoria, '.syka-memoria', 'correcciones.jsonl'), 'utf8')).not.toContain('otra cosa');
  });

  it('writes and reads new corrections in the memory when there is one, beside the skills when there is not', async () => {
    const memoria = await temp(), personal = await temp();
    expect(carpetaDeCorrecciones(personal)).toBe(join(personal, '.syka-memoria'));
    process.env.SYKA_MEMORIA_DIR = memoria;
    expect(carpetaDeCorrecciones(personal)).toBe(join(memoria, '.syka-memoria'));
    await registrarCorreccion(personal, { at: '2026-11-22T10:00:00Z', proyecto: 'C', receta: 'vertical', pedido: 'música más baja', cambio: '-20 dB' });
    expect((await leerCorrecciones(personal)).map(row => row.pedido)).toEqual(['música más baja']);
    expect(await readFile(join(memoria, '.syka-memoria', 'correcciones.jsonl'), 'utf8')).toContain('música más baja');
  });
});
