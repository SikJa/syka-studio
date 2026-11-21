import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MemoriaIndex, ftsQuery, sectionsOf } from '../src/memoria/indice';
import { cerrarIndicesDeMemoria, memoria, nucleoDeMemoria, sectionText } from '../src/memoria/herramienta';
import { ensureVault } from '../src/memoria/starter';
import { readNote, withRule, writeNote } from '../src/memoria/vault';

let root: string, index: string;
const formatos = [{ slug: 'vertical', nombre: 'Video vertical', descripcion: 'Video 9:16 para redes.', cuandoUsar: 'Reels, Shorts y TikTok.' }];
const addRule = async (path: string, text: string) => {
  const note = await readNote(root, path);
  await writeNote(root, path, { body: withRule(note.body, text, '2026-11-21', `r-${Math.random().toString(36).slice(2, 8)}`) }, note.hash);
};

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'syka-memoria-'));
  index = await mkdtemp(join(tmpdir(), 'syka-memoria-index-'));
  await ensureVault(root, formatos);
  await addRule('Oficios/Subtítulos.md', 'Dos líneas como máximo, con la palabra clave en el color de acento');
  await addRule('Oficios/Audio.md', 'La música queda entre 18 y 22 dB por debajo de la voz');
  await addRule('Formatos/Video vertical.md', 'Subtítulos grandes al centro, fuera de la zona que tapan los botones');
  await addRule('Reglas.md', 'Nunca publicar sin mi OK');
});
afterAll(async () => { cerrarIndicesDeMemoria(); await rm(root, { recursive: true, force: true }); await rm(index, { recursive: true, force: true }); });

describe('memory search', () => {
  it('cuts notes into sections without the hidden hints', () => {
    const sections = sectionsOf('Oficios/Audio.md', '---\ntype: oficio\ntags: [sonido]\n---\n# Audio\n\nIntro #voz\n\n## Reglas\n\n<!-- hint -->\n- Uno (2026-11-21)\n');
    expect(sections.map(section => [section.heading, section.body])).toEqual([['', 'Intro #voz'], ['Reglas', '- Uno (2026-11-21)']]);
    expect(sections[0]!.tags).toBe('sonido voz');
    expect(sections[1]!.start).toBe(9);
  });

  it('asks FTS for content words as accent-free prefixes', () => {
    expect(ftsQuery('¿Cuántas líneas de subtítulos?')).toBe('"cuantas"* OR "lineas"* OR "subtitulos"*');
    expect(ftsQuery('de la')).toBeNull();
  });

  it('answers with the one section that holds the rule, and the notes that go with it, in a few hundred characters', async () => {
    const result = await memoria(root, index, { action: 'buscar', q: 'cuántas líneas de subtítulos' }) as { hit: { nota: string; seccion: string; texto: string }; otras: unknown[] };
    expect(result.hit).toMatchObject({ nota: 'Subtítulos', seccion: 'Reglas' });
    expect(result.hit.texto).toContain('Dos líneas como máximo');
    expect(JSON.stringify(result).length).toBeLessThan(1400);
    const audio = await memoria(root, index, { action: 'buscar', q: 'música debajo de la voz' }) as { hit: { nota: string } };
    expect(audio.hit.nota).toBe('Audio');
  });

  it('lists every note that matches for the view: by name first, then by text, with the passage marked', async () => {
    const list = new MemoriaIndex(root, join(index, 'lista'));
    try {
      const subtitles = await list.lista('subtítulos');
      expect(subtitles[0]).toMatchObject({ titulo: 'Subtítulos', porNombre: true });
      const vertical = subtitles.find(row => row.titulo === 'Video vertical');
      expect(vertical).toMatchObject({ porNombre: false, seccion: 'Reglas' });
      expect(vertical!.fragmento).toContain('\u0001Subtítulos\u0002');
      expect(new Set(subtitles.map(row => row.ruta)).size).toBe(subtitles.length);
      // Two letters already find a note by its name, as the person types.
      expect((await list.lista('au')).map(row => row.titulo)).toContain('Audio');
      expect(await list.lista('   ')).toEqual([]);
    } finally { list.close(); }
  });

  it('sees a rule written a moment ago, as from Obsidian', async () => {
    await addRule('Oficios/Color.md', 'Piel natural, sin tonos naranjas');
    const result = await memoria(root, index, { action: 'buscar', q: 'tono de la piel' }) as { hit: { nota: string } };
    expect(result.hit.nota).toBe('Color');
  });

  it('reads a note or one section of it', async () => {
    const whole = await memoria(root, index, { action: 'leer', nota: 'Oficios/Subtítulos.md' }) as { secciones: string[]; texto: string };
    expect(whole.secciones).toEqual(['Reglas', 'Notas']);
    expect(whole.texto).not.toContain('<!--');
    const rules = await memoria(root, index, { action: 'leer', nota: 'Oficios/Subtítulos.md', seccion: 'Reglas' }) as { texto: string };
    expect(rules.texto).toMatch(/^## Reglas/);
    expect(sectionText('# A\n## B\nuno\n### C\ndos\n## D\n', 'B')).toBe('## B\nuno\n### C\ndos');
    await expect(memoria(root, index, { action: 'leer', nota: '../fuera.md' })).rejects.toThrow();
  });

  it('gives the agent a small core once: rules for every video and the names of the notes', async () => {
    const core = (await nucleoDeMemoria(root))!;
    expect(core).toContain('- Nunca publicar sin mi OK');
    expect(core).toContain('Subtítulos');
    expect(core).not.toContain('Ficha de la persona');
    expect(core.length).toBeLessThan(2500);
    expect(await nucleoDeMemoria(undefined)).toBeNull();
  });
});
