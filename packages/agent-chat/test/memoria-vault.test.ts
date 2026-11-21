import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanTitle, listNotes, mergeFrontmatter, notePath, readNote, rulesOf, splitFrontmatter, withRule, writeNote } from '../src/memoria/vault';
import { ensureVault, firstSentence, starterNotes } from '../src/memoria/starter';
import { prepararMemoria, reglasDeLaSkill } from '../src/memoria/importar';

let root: string;
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'syka-memoria-')); });
afterEach(async () => { await rm(root, { recursive: true, force: true }); });

describe('memory vault notes', () => {
  it('makes titles safe file names on Windows and in Obsidian links', () => {
    expect(cleanTitle('YouTube largo 16:9')).toBe('YouTube largo 16 9');
    expect(cleanTitle('Reels [cliente] #2 | final.')).toBe('Reels cliente 2 final');
    expect(() => cleanTitle(' :: ')).toThrow();
  });

  it('keeps properties the person or Obsidian wrote when Syka changes one', () => {
    const raw = 'type: oficio\n# a comment\naliases:\n  - captions\ncssclasses:\n  - ancho';
    const merged = mergeFrontmatter(raw, { updated: '2026-11-21' });
    expect(merged).toContain('# a comment');
    expect(splitFrontmatter(`---\n${merged}\n---\nbody`).data).toEqual({ type: 'oficio', aliases: ['captions'], cssclasses: ['ancho'], updated: '2026-11-21' });
  });

  it('writes new properties one per line, as Obsidian does', () => {
    expect(mergeFrontmatter(null, { type: 'oficio', aliases: ['captions'] })).toBe('type: oficio\naliases:\n  - captions');
  });

  it('refuses paths that leave the vault or enter hidden folders', async () => {
    await expect(notePath(root, '../afuera.md')).rejects.toThrow();
    await expect(notePath(root, '.syka-memoria/x.md')).rejects.toThrow();
    await expect(notePath(root, 'nota.txt')).rejects.toThrow();
    await expect(notePath(root, 'Oficios/Audio.md')).resolves.toBe(join(root, 'Oficios', 'Audio.md'));
  });

  it('never overwrites a note changed since it was read, as when edited in Obsidian', async () => {
    await writeNote(root, 'Reglas.md', { properties: { type: 'reglas' }, body: '# Reglas\n' });
    const read = await readNote(root, 'Reglas.md');
    await writeFile(join(root, 'Reglas.md'), (await readFile(join(root, 'Reglas.md'), 'utf8')) + 'editado afuera\n');
    await expect(writeNote(root, 'Reglas.md', { body: 'pisado' }, read.hash)).rejects.toThrow(/cambió/);
    expect(await readFile(join(root, 'Reglas.md'), 'utf8')).toContain('editado afuera');
  });

  it('reads and adds rules under the Reglas heading, with their date and id', () => {
    const body = '# Subtítulos\n\n## Reglas\n\n<!-- hint -->\n- Dos líneas como máximo (2026-11-02) ^r-abc123\n\n## Notas\n\n- esto no es regla\n';
    expect(rulesOf(body)).toEqual([{ text: 'Dos líneas como máximo', date: '2026-11-02', id: 'r-abc123', line: 5 }]);
    const added = withRule(body, 'Palabra clave en el color de acento', '2026-11-21', 'r-zzz999');
    expect(rulesOf(added).map(rule => rule.text)).toEqual(['Dos líneas como máximo', 'Palabra clave en el color de acento']);
    expect(added).toContain('## Notas\n\n- esto no es regla');
    expect(rulesOf(withRule('# Nueva\n', 'Primera', '2026-11-21', 'r-000001'))).toEqual([expect.objectContaining({ text: 'Primera', id: 'r-000001' })]);
  });
});

describe('a new person\'s memory', () => {
  const formatos = [{ slug: 'vertical', nombre: 'Vertical para redes', descripcion: 'Video 9:16.', cuandoUsar: 'Reels, Shorts y TikTok.' }];

  it('puts whole first sentences in the map, never a word cut in half', () => {
    expect(firstSentence('Para un video de 15 a 90 s. Para un video largo usá YouTube.')).toBe('Para un video de 15 a 90 s.');
    expect(firstSentence('palabra '.repeat(40))).toMatch(/palabra…$/);
  });

  it('starts with structure and no rules at all', () => {
    const notes = starterNotes(formatos);
    expect(notes.map(note => note.path)).toEqual(expect.arrayContaining(['Mapa.md', 'Persona/Ficha.md', 'Reglas.md', 'Oficios/Subtítulos.md', 'Formatos/Vertical para redes.md', 'Biblioteca/Referencias.md']));
    expect(notes.flatMap(note => rulesOf(note.body))).toEqual([]);
    expect(notes.find(note => note.path === 'Mapa.md')!.body).toContain('[[Vertical para redes]]');
  });

  it('creates only what is missing and never replaces the person\'s notes', async () => {
    await mkdir(join(root, 'Oficios'), { recursive: true });
    await writeFile(join(root, 'Oficios', 'Audio.md'), 'mi nota propia\n');
    const created = await ensureVault(root, formatos);
    expect(created).not.toContain('Oficios/Audio.md');
    expect(await readFile(join(root, 'Oficios', 'Audio.md'), 'utf8')).toBe('mi nota propia\n');
    expect(await ensureVault(root, formatos)).toEqual([]);
    const types = new Map((await listNotes(root)).map(note => [note.path, note.type]));
    expect(types.get('Mapa.md')).toBe('mapa');
    expect(types.get('Formatos/Vertical para redes.md')).toBe('formato');
  });

  it('copies the rules and brand kits Syka already had, once, and keeps the originals', async () => {
    const personal = join(root, '..', `personal-${Date.now()}`), onboarding = join(root, '..', `onboarding-${Date.now()}`);
    await mkdir(join(personal, 'syka-reglas'), { recursive: true });
    await mkdir(onboarding, { recursive: true });
    const skill = '---\nname: syka-reglas\n---\n\n## Reglas\n- Nunca más de dos líneas de subtítulo (aprobada · 2026-11-02 · reel 1)\n';
    await writeFile(join(personal, 'syka-reglas', 'SKILL.md'), skill);
    await writeFile(join(onboarding, 'onboarding.json'), JSON.stringify({ kits: [{ name: 'Mi: marca', colors: ['#FF5A1F'], fonts: ['Inter'], references: [], tone: 'Directo', notes: '' }] }));
    try {
      expect(reglasDeLaSkill(skill)).toEqual([{ texto: 'Nunca más de dos líneas de subtítulo', fecha: '2026-11-02', fuente: 'reel 1' }]);
      const first = await prepararMemoria(root, { personalDir: personal, onboardingDir: onboarding });
      expect(first.importado).toEqual({ reglas: 1, marcas: 1 });
      expect(rulesOf((await readNote(root, 'Reglas.md')).body)).toEqual([expect.objectContaining({ text: 'Nunca más de dos líneas de subtítulo', date: '2026-11-02' })]);
      expect((await readNote(root, 'Marcas/Mi marca.md')).frontmatter).toMatchObject({ type: 'marca', colores: ['#FF5A1F'], tipografias: ['Inter'] });
      expect(await readFile(join(personal, 'syka-reglas', 'SKILL.md'), 'utf8')).toBe(skill);
      expect((await prepararMemoria(root, { personalDir: personal, onboardingDir: onboarding })).importado).toBeNull();
    } finally {
      await rm(personal, { recursive: true, force: true });
      await rm(onboarding, { recursive: true, force: true });
    }
  });
});

describe('the vault as a file tree', () => {
  it('lists folders, creates one safely and renames a note rewriting the links to it', async () => {
    const { createFolder, listFolders, renameNote } = await import('../src/memoria/vault');
    await ensureVault(root, [{ slug: 'vertical', nombre: 'Video vertical' }]);
    expect(await listFolders(root)).toEqual(expect.arrayContaining(['Oficios', 'Formatos', 'Biblioteca']));
    expect(await listFolders(root)).not.toContain('.syka-memoria');
    expect(await createFolder(root, 'Biblioteca', 'Referencias: 2026')).toBe('Biblioteca/Referencias 2026');
    await expect(createFolder(root, '..', 'afuera')).rejects.toThrow();
    const result = await renameNote(root, 'Oficios/Subtítulos.md', 'Captions');
    expect(result.path).toBe('Oficios/Captions.md');
    expect(result.links).toBeGreaterThan(0);
    const mapa = await readFile(join(root, 'Mapa.md'), 'utf8');
    expect(mapa).toContain('[[Captions]]');
    expect(mapa).not.toContain('[[Subtítulos]]');
    await expect(renameNote(root, 'Oficios/Audio.md', 'Color')).rejects.toThrow(/Ya existe/);
  });
});
