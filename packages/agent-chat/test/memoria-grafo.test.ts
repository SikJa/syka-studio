import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MEMORIA_GRAPH_FILE, grafoDeMemoria, memoriaGraphScripts, saludDeMemoria, temaDeMemoria, vistaDeMemoria, type MemoriaGraphArtifact } from '../src/memoria/grafo';
import { MemoriaIndex } from '../src/memoria/indice';

const page = (path: string, type: string, community: number, extra: Partial<MemoriaGraphArtifact['pages'][number]> = {}) =>
  ({ id: path.replace(/\W+/g, '_').toLowerCase(), path, title: path.split('/').pop()!.replace(/\.md$/, ''), type, community, in: 0, out: 0, ...extra });

/** A small vault's artifact, as scripts/graphify-memoria.py writes it (pages sorted by path, edges by index). */
function artifact(generation: string, extraEdges: MemoriaGraphArtifact['edges'] = []): MemoriaGraphArtifact {
  const pages = [
    page('Diario/2026-11-01.md', 'diario', 2),
    page('Formatos/Short vertical.md', 'formato', 0, { tags: ['formato'] }),
    page('Mapa.md', 'mapa', 1),
    page('Oficios/Audio.md', 'oficio', 1),
    page('Oficios/Subtítulos.md', 'oficio', 0, { tags: ['subtitulos'], h: [[7, 'Reglas']] }),
    page('Reglas/Tamaño de fuente - checklist.md', 'checklist', 0, { tags: ['subtitulos'] }),
    page('Reglas/Tamaño de fuente.md', 'regla', 0, { tags: ['subtitulos'], aliases: ['fuente grande'] }),
    page('Reglas/Zona segura.md', 'regla', 0, { tags: ['subtitulos'] }),
  ];
  const edges: MemoriaGraphArtifact['edges'] = [
    [0, 7, 'links_to'], [2, 1, 'links_to'], [2, 3, 'links_to'], [2, 4, 'links_to'], [3, 2, 'references'],
    [4, 6, 'links_to'], [4, 7, 'links_to', 'Regla'], [5, 6, 'prop_deriva_de'], [6, 1, 'prop_formato'], [7, 1, 'prop_formato'],
    ...extraEdges,
  ];
  const sources = new Map<number, Set<number>>(), targets = new Map<number, Set<number>>();
  for (const [a, b] of edges) { (sources.get(b) ?? sources.set(b, new Set()).get(b)!).add(a); (targets.get(a) ?? targets.set(a, new Set()).get(a)!).add(b); }
  pages.forEach((entry, i) => { entry.in = sources.get(i)?.size ?? 0; entry.out = targets.get(i)?.size ?? 0; });
  return {
    schemaVersion: 1, pipelineVersion: 1, generation, generatedAt: '2026-11-21T00:00:00Z', vaultRoot: 'fixture', extractor: 'fixture (not Graphify)', degraded: null,
    counts: { pages: pages.length, edges: edges.length, communities: 3, tags: 2 }, pages, edges,
    communities: [{ id: 0, label: '#subtitulos', size: 5, hub: 'Formatos/Short vertical.md' }, { id: 1, label: 'Mapa', size: 2, hub: 'Mapa.md' }, { id: 2, label: '2026-11-01', size: 1, hub: 'Diario/2026-11-01.md' }],
    hubs: [{ path: 'Formatos/Short vertical.md', in: 3 }], orphans: [{ path: 'Reglas/Tamaño de fuente - checklist.md', type: 'checklist' }],
    broken: [{ nota: 'Diario/2026-11-01.md', enlace: 'Cliente ACME', linea: 9 }],
    duplicates: [{ texto: 'Subtítulos de 64 px como mínimo', notas: [['Oficios/Subtítulos.md', 9], ['Reglas/Tamaño de fuente.md', 6]], total: 2, contencion: 1, enlazadas: true }],
  };
}

let out: string, vault: string, index: string;
const publish = (value: unknown) => writeFile(join(out, MEMORIA_GRAPH_FILE), JSON.stringify(value));
beforeAll(async () => {
  out = await mkdtemp(join(tmpdir(), 'syka-memoria-grafo-'));
  vault = await mkdtemp(join(tmpdir(), 'syka-memoria-boveda-'));
  index = await mkdtemp(join(tmpdir(), 'syka-memoria-indice-'));
  await publish(artifact('g1'));
});
afterAll(async () => { await Promise.all([out, vault, index].map(dir => rm(dir, { recursive: true, force: true }))); });

describe('memory graph from Graphify', () => {
  it('gives each note its authority: how many notes point to it', () => {
    const grafo = grafoDeMemoria(out)!;
    expect(grafo.autoridad('Formatos/Short vertical.md')).toBe(3);
    expect(grafo.autoridad('Reglas/Tamaño de fuente.md')).toBe(2);
    expect(grafo.autoridad('No existe.md')).toBe(0);
  });

  it('finds the notes that go with a hit through links and properties, never a variant of the hit, and says why', () => {
    const grafo = grafoDeMemoria(out)!;
    const seeds = [{ path: 'Reglas/Tamaño de fuente.md', peso: 1 }, { path: 'Oficios/Subtítulos.md', peso: 0.6 }];
    const related = grafo.relacionadas(seeds, new Set(['Reglas/Tamaño de fuente.md']), 3);
    expect(related).toHaveLength(3);
    const paths = related.map(entry => entry.path);
    expect(paths).not.toContain('Reglas/Tamaño de fuente.md');
    expect(paths).not.toContain('Reglas/Tamaño de fuente - checklist.md');
    expect(related).toContainEqual({ path: 'Formatos/Short vertical.md', por: 'formato' });
    expect(related).toContainEqual({ path: 'Oficios/Subtítulos.md', por: 'enlace' });
    expect(related).toContainEqual({ path: 'Reglas/Zona segura.md', por: 'tema: #subtitulos' });
    // Deterministic: the same seeds give the same answer.
    expect(grafo.relacionadas(seeds, new Set(['Reglas/Tamaño de fuente.md']), 3)).toEqual(related);
    // From the variant, its rule is the same family.
    const fromVariant = grafo.relacionadas([{ path: 'Reglas/Tamaño de fuente - checklist.md', peso: 1 }], new Set(['Reglas/Tamaño de fuente - checklist.md']), 5).map(entry => entry.path);
    expect(fromVariant).not.toContain('Reglas/Tamaño de fuente.md');
    expect(fromVariant.length).toBeGreaterThan(0);
    expect(grafo.relacionadas([{ path: 'No existe.md', peso: 1 }], new Set(), 3)).toEqual([]);
  });

  it('reloads only when the worker publishes a new generation', async () => {
    const before = grafoDeMemoria(out);
    expect(grafoDeMemoria(out)).toBe(before);
    await publish(artifact('g2', [[0, 6, 'links_to'], [3, 6, 'links_to']]));
    const after = grafoDeMemoria(out)!;
    expect(after).not.toBe(before);
    expect(after.autoridad('Reglas/Tamaño de fuente.md')).toBe(4);
    // A file that does not parse keeps the last good generation; another layout or no file is no graph.
    await writeFile(join(out, MEMORIA_GRAPH_FILE), '{"schemaVersion":1,');
    expect(grafoDeMemoria(out)).toBe(after);
    await publish({ ...artifact('g3'), pipelineVersion: 99 });
    expect(grafoDeMemoria(out)).toBeUndefined();
    await unlink(join(out, MEMORIA_GRAPH_FILE));
    expect(grafoDeMemoria(out)).toBeUndefined();
    await publish(artifact('g1'));
    expect(grafoDeMemoria(out)!.autoridad('Reglas/Tamaño de fuente.md')).toBe(2);
  });

  it('maps a topic from a note or a tag, and reports the vault health', () => {
    const byTag = temaDeMemoria(out, '#Subtítulos')!;
    expect(byTag.tema).toBe('#subtitulos');
    expect(byTag.notas).toBe(5);
    expect(byTag.top.map(entry => entry.nota)).toEqual(['Short vertical', 'Tamaño de fuente', 'Zona segura', 'Subtítulos', 'Tamaño de fuente - checklist']);
    expect(temaDeMemoria(out, 'zona segura')!.tema).toBe('#subtitulos');
    expect(temaDeMemoria(out, 'fuente grande')!.tema).toBe('#subtitulos');
    expect(temaDeMemoria(out, 'Oficios/Audio.md')!.top.map(entry => entry.nota)).toEqual(['Audio', 'Mapa']);
    expect(temaDeMemoria(out, 'nada')).toBeUndefined();
    const salud = saludDeMemoria(out)!;
    expect(salud).toMatchObject({ notas: 8, rotos: { total: 1 }, huerfanas: { total: 1 }, duplicados: { total: 1 } });
    expect(salud.rotos.lista[0]!.enlace).toBe('Cliente ACME');
  });

  it('gives the graph view every note with its topic and weight, and the links between them', () => {
    const vista = vistaDeMemoria(out)!;
    expect(vista.notas).toHaveLength(8);
    expect(vista.notas[0]).toEqual(expect.objectContaining({ ruta: expect.any(String), titulo: expect.any(String), entrantes: expect.any(Number) }));
    expect(vista.enlaces.every(([from, to]) => vista.notas[from] && vista.notas[to])).toBe(true);
    expect(vista.temas.length).toBeGreaterThan(0);
  });

  it('feeds syka_memoria buscar: authority to rank, related notes with their reason', async () => {
    const notes: Record<string, string> = {
      'Reglas/Tamaño de fuente.md': '---\ntipo: regla\n---\n# Tamaño de fuente\n\n## Regla\n\nSubtítulos de 64 px como mínimo en un short vertical.\n',
      'Reglas/Tamaño de fuente - checklist.md': '---\ntipo: checklist\nderiva_de: "[[Tamaño de fuente]]"\n---\n# Checklist\n\n- [ ] Subtítulos de 64 px.\n',
      'Reglas/Zona segura.md': '---\ntipo: regla\n---\n# Zona segura\n\n## Regla\n\nLos subtítulos van por encima de los 380 px inferiores.\n',
      'Oficios/Subtítulos.md': '---\ntype: oficio\n---\n# Subtítulos\n\n## Reglas\n\n- [[Tamaño de fuente]] y [[Zona segura#Regla]]\n',
      'Formatos/Short vertical.md': '---\ntype: formato\n---\n# Short vertical\n\nVideo 9:16.\n',
    };
    for (const [path, text] of Object.entries(notes)) { await mkdir(dirname(join(vault, path)), { recursive: true }); await writeFile(join(vault, path), text); }
    const search = new MemoriaIndex(vault, index);
    try {
      const result = await search.buscar('tamaño de los subtítulos en px', grafoDeMemoria(out));
      expect(result.grafo).toBe('graphify');
      expect(result.hit?.nota).toBe('Tamaño de fuente');
      expect(result.otras.map(entry => entry.ruta)).not.toContain('Reglas/Tamaño de fuente - checklist.md');
      expect(result.otras.every(entry => ['formato', 'enlace', 'regla', 'variante', 'cercana en el grafo'].includes(entry.por) || entry.por.startsWith('tema: '))).toBe(true);
      expect(result.otras.length).toBeGreaterThan(0);
    } finally { search.close(); }
  });
});

// The real worker, when this machine has a Python with Graphify 0.9.76 (SYKA_TEST_GRAPHIFY_PYTHON or the repository's
// .runtime/graphify): skipped elsewhere, the unit tests above need no Python.
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const candidate = process.env.SYKA_TEST_GRAPHIFY_PYTHON ?? join(repo, '.runtime', 'graphify', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const python = existsSync(candidate) && spawnSync(candidate, ['-I', '-c', 'import graphify.extract, graphify.cluster, networkx'], { timeout: 60_000, windowsHide: true }).status === 0 ? candidate : undefined;

describe.skipIf(!python)('graphify-memoria.py worker', () => {
  it('builds the artifact of a vault once, with typed links, tags, broken links and no file inside the vault', async () => {
    const root = await mkdtemp(join(tmpdir(), 'syka-memoria-worker-'));
    const own = await mkdtemp(join(tmpdir(), 'syka-memoria-worker-out-'));
    try {
      const notes: Record<string, string> = {
        'Mapa.md': '---\ntype: mapa\n---\n# Mapa\n\n- [[Subtítulos]]\n- [[Tamaño de fuente]]\n',
        'Oficios/Subtítulos.md': '---\ntype: oficio\ntags: [subtitulos]\n---\n# Subtítulos\n\nParte de [[Mapa]].\n\n## Reglas\n\n- Ver [[Tamaño de fuente#Regla]] y [[Cliente ACME]].\n',
        'Reglas/Tamaño de fuente.md': '---\ntipo: regla\n---\n# Tamaño de fuente\n\n## Regla\n\nSubtítulos de 64 px como mínimo. #subtitulos\n',
        'Reglas/Tamaño de fuente - checklist.md': '---\ntipo: checklist\nderiva_de: "[[Tamaño de fuente]]"\n---\n# Checklist\n\n- [ ] 64 px.\n',
      };
      for (const [path, text] of Object.entries(notes)) { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), text); }
      const run = spawnSync(python!, ['-I', '-X', 'utf8', join(memoriaGraphScripts()!, 'graphify-memoria.py'), '--vault', root, '--out', own, '--once'],
        { encoding: 'utf8', timeout: 120_000, windowsHide: true, env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, TEMP: process.env.TEMP, TMP: process.env.TMP } });
      expect(run.status, run.stderr).toBe(0);
      const art = JSON.parse(await readFile(join(own, MEMORIA_GRAPH_FILE), 'utf8')) as MemoriaGraphArtifact;
      expect(art.degraded).toBeNull();
      expect(art.pages.map(entry => entry.path)).toEqual(['Mapa.md', 'Oficios/Subtítulos.md', 'Reglas/Tamaño de fuente - checklist.md', 'Reglas/Tamaño de fuente.md']);
      expect(art.edges).toContainEqual([2, 3, 'prop_deriva_de']);
      expect(art.edges).toContainEqual([1, 3, 'links_to', 'Regla']);
      expect(art.broken).toEqual([{ nota: 'Oficios/Subtítulos.md', enlace: 'Cliente ACME', linea: 11 }]);
      expect(art.pages[3]).toMatchObject({ type: 'regla', tags: ['subtitulos'], in: 3 });
      expect(grafoDeMemoria(own)!.autoridad('Reglas/Tamaño de fuente.md')).toBe(3);
      expect(JSON.parse(await readFile(join(own, 'status.json'), 'utf8'))).toMatchObject({ state: 'stopped', pages: 4 });
      const inside = spawnSync(process.execPath, ['-e', 'console.log(require("fs").readdirSync(process.argv[1], { recursive: true }).length)', root], { encoding: 'utf8' });
      expect(Number(inside.stdout)).toBe(Object.keys(notes).length + 2);  // the notes and their two folders, nothing else
    } finally { await Promise.all([root, own].map(dir => rm(dir, { recursive: true, force: true }))); }
  }, 120_000);
});
