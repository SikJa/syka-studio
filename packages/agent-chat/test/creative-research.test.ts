import { closeResourceIndexes } from '../src/host/resource-index';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { CreativeResearch } from '../src/host/creative-research';
import { logoScore, resourceScore, smallResponse } from '../src/host/creative-search';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
let root: string, docs: string, config: string, first: string, second: string;
const query = { action: 'list', kind: 'sounds', audioType: 'music', query: 'música elegante' } as const;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'syka-creative-search-'));
  docs = join(root, 'docs'); config = join(root, 'profile', 'resources.json');
  first = join(root, 'project-a'); second = join(root, 'project-b');
  const sounds = join(docs, 'resources', 'sounds');
  await Promise.all([mkdir(sounds, { recursive: true }), mkdir(first), mkdir(second)]);
  const entries = ['A', 'B', 'C', 'D'].map((name, i) => ({ path: name + '.wav', title: 'Elegant ' + name, brand: 'fixture', audioType: 'music', compositionFamily: i < 2 ? 'same-chords' : name, license: 'MIT' }));
  await Promise.all(entries.map(entry => writeFile(join(sounds, entry.path), 'fixture-' + entry.path)));
  await writeFile(join(sounds, 'catalog.json'), JSON.stringify({ version: 1, entries }));
});
afterEach(async () => {
  await closeResourceIndexes(config);
  if (!root.startsWith(join(tmpdir(), 'syka-creative-search-'))) throw Error('Unexpected cleanup root');
  await rm(root, { recursive: true, force: true });
});

describe('bounded creative research', () => {
  it('requires the specific intent while matching Spanish/English audio terms', () => {
    expect(resourceScore('música elegante', 'music elegant glass')).toBeGreaterThan(0);
    expect(resourceScore('metal suave', 'metallic soft')).toBeGreaterThan(0);
    expect(resourceScore('Cuelume press', 'Cuelume success')).toBe(0);
    expect(resourceScore('2', 'whoosh-1')).toBe(0);
  });
  it('finds a logo by what the query contains, not by its exact name', () => {
    // several brands in one query: each is found, others are not
    expect(logoScore('codex openai', 'Codex', 'codex codex_dark.svg')).toBeGreaterThan(0);
    expect(logoScore('codex openai', 'OpenAI', 'openai openai_dark.svg')).toBeGreaterThan(0);
    expect(logoScore('codex openai', 'Figma', 'figma figma.svg')).toBe(0);
    // words that only say "a logo" do not count
    expect(logoScore('logo de figma', 'Figma', 'figma figma.svg')).toBeGreaterThan(0);
    expect(logoScore('ícono de claude', 'Claude AI', 'claude ai claude-ai-icon.svg')).toBeGreaterThan(0);
    // part of the name, or the name inside a longer word
    expect(logoScore('claud', 'Claude AI', 'claude ai claude-ai-icon.svg')).toBeGreaterThan(0);
    expect(logoScore('figmadesign', 'Figma', 'figma figma.svg')).toBeGreaterThan(0);
    // one typo
    expect(logoScore('gemnini', 'Gemini', 'gemini gemini.svg')).toBeGreaterThan(0);
    expect(logoScore('cluade', 'Claude AI', 'claude ai claude-ai-icon.svg')).toBeGreaterThan(0);
    // the exact brand still ranks above a loose match
    expect(logoScore('figma', 'Figma', 'figma figma.svg')).toBeGreaterThan(logoScore('figmadesign', 'Figma', 'figma figma.svg'));
    expect(logoScore('zzzz', 'Figma', 'figma figma.svg')).toBe(0);
  });
  it('holds the serialized budget, paginates without gaps and rejects a single oversized payload', () => {
    const result = smallResponse({ entries: Array.from({ length: 8 }, (_, id) => ({ id, content: 'x'.repeat(900) })), nextOffset: null }, 3000, 5);
    const characters = JSON.stringify(result, null, 2).length;
    expect(characters).toBeLessThanOrEqual(3000);
    expect(result.budget.characters).toBe(characters);
    expect(result.nextOffset).toBe(5 + result.entries.length);
    expect(() => smallResponse({ entries: ['x'.repeat(12000)], nextOffset: null }, 3000)).toThrow('exceeds');
  });
  it('diversifies a new piece and other projects, but retains a revision choice', async () => {
    const a = new CreativeResearch(first, docs, config), b = new CreativeResearch(second, docs, config);
    const initial = await a.resources(query), chosen = initial.entries[0]!;
    await a.call({ action: 'choose', id: chosen.id, role: 'music', reason: 'Encaja con el carácter de la pieza.' });
    expect((await a.resources(query)).entries[0]!.id).toBe(chosen.id);
    const other = (await b.resources(query)).entries[0]!;
    expect(other.id).not.toBe(chosen.id);
    expect(other.compositionFamily).not.toBe(chosen.compositionFamily);
    const newPiece = (await a.resources({ ...query, newPiece: true })).entries[0]!;
    expect(newPiece.id).not.toBe(chosen.id);
    expect(newPiece.compositionFamily).not.toBe(chosen.compositionFamily);
    const events = await readdir(join(root, 'profile', 'creative-usage', 'choices'));
    const shared = JSON.parse(await readFile(join(root, 'profile', 'creative-usage', 'choices', events[0]!), 'utf8'));
    expect(shared.items[0].path).toBeUndefined();
    expect(shared.reason).toBeUndefined();
    expect(shared.project).toMatch(/^[a-f0-9]{64}$/);
  });
  it('requires a returned receipt and verifies the actual imported copy and source revision', async () => {
    const research = new CreativeResearch(first, docs, config);
    await expect(research.call({ action: 'choose', id: 'invented', role: 'music', reason: 'Guess' })).rejects.toThrow('receipt');
    const selected = (await research.resources(query)).entries[0]!;
    await expect(research.call({ action: 'choose', id: selected.id, role: 'sfx', reason: 'Wrong type' })).rejects.toThrow('SFX');
    await copyFile(selected.path, join(first, 'music.wav'));
    const result = await research.call({ action: 'choose', id: selected.id, role: 'music', reason: 'Actual copy', projectAsset: 'music.wav' });
    expect(result).toMatchObject({ imported: 'music.wav' });
    await writeFile(join(first, 'music.wav'), 'different');
    await expect(research.call({ action: 'choose', id: selected.id, role: 'music', reason: 'Bad copy', projectAsset: 'music.wav' })).rejects.toThrow('differs');
    await expect(research.call({ action: 'choose', id: selected.id, role: 'music', reason: 'Outside', projectAsset: '../file.wav' })).rejects.toThrow('belong');
    await writeFile(selected.path, 'updated source');
    await expect(research.call({ action: 'choose', id: selected.id, role: 'music', reason: 'Stale' })).rejects.toThrow('changed');
  });
  it('routes missing local music to permitted sources without claiming an external search or downloading', async () => {
    const research = new CreativeResearch(first, docs, config);
    const missing = await research.resources({ ...query, query: 'nonexistentfixtureinstrument' });
    expect(missing).toMatchObject({ entries: [], musicDecision: { state: 'source_or_create_or_ask', freshCandidates: 0 } });
    expect(missing).toMatchObject({ musicDecision: { nextAction: expect.stringContaining('Mixkit') } });
    expect(missing).toMatchObject({ musicDecision: { nextAction: expect.stringContaining('did not query or download') } });
  });
  it('distinguishes discovery, actual text reads and stale reference evidence', async () => {
    const research = new CreativeResearch(first);
    const path = join(first, 'reference.md'), text = 'A real source with a reading hold.';
    await writeFile(path, text);
    const row = { id: 'ref-a', sourcePath: path, sourceSha256: createHash('sha256').update(text).digest('hex') };
    await research.recordReferences({ results: [row] });
    expect((await research.planEvidence({ brief: { references: [{ id: row.id }] } })).references[0]!.recordedRead).toBe(false);
    await research.recordReferences({ results: [{ ...row, sourceText: text.slice(0, 12), textOffset: 0 }] });
    expect((await research.planEvidence({ brief: { references: [{ id: row.id }] } })).references[0]).toMatchObject({ recordedRead: true, sourceUnchanged: true, characters: 12 });
    await research.call({ action: 'choose', id: row.id, role: 'motion', reason: 'Apply the hold.' });
    await writeFile(path, text + ' revised');
    expect((await research.planEvidence({ brief: { references: [{ id: row.id }] } })).references[0]!.sourceUnchanged).toBe(false);
  });
  it('does not lose independent choices written concurrently and rejects redirected history', async () => {
    const a = new CreativeResearch(first, docs, config), b = new CreativeResearch(first, docs, config);
    const selected = (await a.resources(query)).entries[0]!;
    await Promise.all([a.call({ action: 'choose', id: selected.id, role: 'music', reason: 'Audio' }), b.call({ action: 'choose', id: selected.id, role: 'technical', reason: 'License checked' })]);
    expect((await a.call({ action: 'status' }) as { choices: unknown[] }).choices).toHaveLength(2);
    await symlink(first, join(second, '.syka'), process.platform === 'win32' ? 'junction' : 'dir');
    await expect(new CreativeResearch(second).call({ action: 'status' })).rejects.toThrow('configured root');
  });
  it('ships no music: the bundled beds were taken out, so a search for music in the library finds none', async () => {
    // Sikora, 2026-11-13: none of the eight bundled beds was good enough to keep. Music comes from another source.
    const research = new CreativeResearch(first, join(repo, 'docs'), config);
    expect((await research.resources({ ...query, query: '', limit: 12 })).total).toBe(0);
    expect((await research.resources(query)).total).toBe(0);
  });
});
