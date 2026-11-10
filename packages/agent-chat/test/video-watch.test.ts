import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { accountFailure, API_MODELS, ApiError, askGeminiApi, normalizeNotes, parseCuts, parseSilences, type Post } from '../src/host/video-watch';

const KEY = 'test-key-that-must-never-leak';
let dir: string | undefined;
afterEach(async () => { vi.unstubAllGlobals(); if (dir) await rm(dir, { recursive: true, force: true }); dir = undefined; });

const proxy = async () => { dir = await mkdtemp(join(tmpdir(), 'syka-watch-')); const file = join(dir, 'proxy.mp4'); await writeFile(file, 'video'); return file; };
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const answer = JSON.stringify({ resumen: 'ok', notas: [] });

type Generated = { steps: { type: string; content?: { type: string; text: string }[] }[]; usage?: { total_tokens: number } };
function google(generate: (model: string) => Generated) {
  const calls: { url: string; method: string; key: string | null }[] = [];
  const asked: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    const key = new Headers(init.headers).get('x-goog-api-key'), method = init.method ?? 'GET';
    calls.push({ url, method, key });
    if (url.endsWith('/upload/v1beta/files')) return json({}, 200, { 'x-goog-upload-url': 'https://upload.test/session' });
    if (url === 'https://upload.test/session') return json({ file: { name: 'files/abc', uri: 'https://files/abc', state: 'ACTIVE' } });
    return json({});
  }));
  const post: Post = async (_url, key, body) => {
    expect(key).toBe(KEY);
    const request = JSON.parse(body) as { model: string; input: { processing?: string }[] };
    expect(request.input[0]?.processing).toBe('agentic');
    asked.push(request.model);
    return generate(request.model);
  };
  return { calls, post, asked };
}
const ok = (): Generated => ({ steps: [{ type: 'thought', content: [{ type: 'text', text: 'pensando' }] }, { type: 'model_output', content: [{ type: 'text', text: answer }] }], usage: { total_tokens: 123 } });

describe('video watch measurements', () => {
  it('reads cuts relative to the source and keeps the strongest when there are too many', () => {
    expect(parseCuts('[scdet] lavfi.scd.score: 8.440, lavfi.scd.time: 6.633\n', 60)).toEqual([{ t: 66.63, score: 8.44 }]);
    const many = Array.from({ length: 300 }, (_, i) => `lavfi.scd.score: ${i}.0, lavfi.scd.time: ${i}.0`).join('\n');
    const cuts = parseCuts(many, 0);
    expect(cuts).toHaveLength(200);
    expect(cuts[0]).toEqual({ t: 100, score: 100 });
  });

  it('reads silences and closes one still open at the end of the window', () => {
    expect(parseSilences('silence_start: -0.01\nsilence_end: 1.5 | silence_duration: 1.5\nsilence_start: 9\n', 10, 25)).toEqual([{ inicio: 10, fin: 11.5 }, { inicio: 19, fin: 25 }]);
  });
});

describe('video watch notes', () => {
  it('undoes the slow motion, stays inside the window and puts the serious ones first', () => {
    const notes = normalizeNotes([
      { inicio: 12, fin: 14, tipo: 'texto', severidad: 'menor', observacion: 'a' },
      { inicio: 4, fin: 400, tipo: 'glitch', severidad: 'bloqueante', observacion: 'b' },
    ], 100, 110, 4);
    expect(notes[0]).toMatchObject({ inicio: 101, fin: 110, severidad: 'bloqueante' });
    expect(notes[1]).toMatchObject({ inicio: 103, fin: 103.5 });
  });

  it('drops what cannot be placed or read', () => {
    expect(normalizeNotes('nada', 0, 5, 1)).toEqual([]);
    expect(normalizeNotes([{ inicio: 'x', observacion: 'a' }, { inicio: 1, observacion: ' ' }, { inicio: 1, observacion: 'válida', severidad: 'rara' }], 0, 5, 1)).toEqual([{ inicio: 1, fin: 1, tipo: 'otro', severidad: 'menor', observacion: 'válida' }]);
  });
});

describe('video watch through the API', () => {
  it('asks for agentic processing, keeps the key out of URLs, ignores thoughts and removes the upload', async () => {
    const { calls, post } = google(ok);
    const result = await askGeminiApi(KEY, await proxy(), 'mirá', post);
    expect(result).toMatchObject({ text: answer, modelo: API_MODELS[0], tokens: 123 });
    expect(calls.every(call => call.key === KEY && !call.url.includes(KEY))).toBe(true);
    expect(calls.at(-1)).toMatchObject({ method: 'DELETE', url: expect.stringContaining('/v1beta/files/abc') });
  });

  it('tries the next model only when one is saturated, and says which', async () => {
    const { post } = google(model => { if (model === API_MODELS[0]) throw new ApiError(503, 'high demand'); return ok(); });
    expect(await askGeminiApi(KEY, await proxy(), 'mirá', post)).toMatchObject({ modelo: API_MODELS[1], saturados: [API_MODELS[0]] });
  });

  it('does not change model on another failure and still removes the upload', async () => {
    const { calls, post, asked } = google(() => { throw new ApiError(403, 'suspended'); });
    await expect(askGeminiApi(KEY, await proxy(), 'mirá', post)).rejects.toThrow('suspended');
    expect(asked).toHaveLength(1);
    expect(calls.at(-1)?.method).toBe('DELETE');
  });

  it('reports every saturated model when none answers', async () => {
    const { post, asked } = google(() => { throw new ApiError(503, 'high demand'); });
    await expect(askGeminiApi(KEY, await proxy(), 'mirá', post)).rejects.toThrow(/saturados/);
    expect(asked).toEqual(API_MODELS);
  });

  it('explains account failures without echoing the CLI output', () => {
    expect(accountFailure('error: 429 RESOURCE_EXHAUSTED secret-detail')).not.toContain('secret-detail');
    expect(accountFailure('not logged into antigravity')).toMatch(/iniciá sesión/);
  });
});
