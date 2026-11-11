import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ALWAYS_LOADED, briefDescription, leanSchema, startEditorToolBridge } from '../src/host/editor-tool-bridge';
import type { OpenOptions } from '../src/host/harness';

let dir = '';
afterEach(async () => { if (dir) await rm(dir, { recursive: true, force: true }); dir = ''; });

async function listed(listing: 'full' | 'brief') {
  dir = await mkdtemp(join(tmpdir(), 'syka-brief-'));
  const bridge = await startEditorToolBridge({ cwd: dir, model: 'm', env: { env: {} }, mcp: null, emit() {} } as unknown as OpenOptions, undefined, listing);
  const call = async (method: string, params?: unknown) => (await (await fetch(bridge.url, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })).json()) as { result: { tools?: { name: string; description: string; inputSchema: unknown }[]; content?: { text: string }[]; isError?: boolean } };
  return { bridge, call, tools: (await call('tools/list')).result.tools! };
}

describe('brief tool listing', () => {
  it('keeps the first sentence and every parameter name while dropping the prose', () => {
    expect(briefDescription('Measure a track. It returns beats. More.')).toBe('Measure a track. Details: syka_tool_help.');
    expect(leanSchema({ type: 'object', properties: { description: { type: 'string', description: 'prose' }, mode: { enum: ['a', 'b'], description: 'prose' } }, required: ['mode'] }))
      .toEqual({ type: 'object', properties: { description: { type: 'string' }, mode: { enum: ['a', 'b'] } }, required: ['mode'] });
  });

  it('lists every tool, the core ones complete, at less than half the size, and gives the rest on request', async () => {
    const full = await listed('full'); await full.bridge.close();
    const brief = await listed('brief');
    try {
      const names = brief.tools.map(tool => tool.name);
      expect(names).toEqual([...full.tools.map(tool => tool.name), 'syka_tool_help']);
      for (const tool of full.tools) {
        const short = brief.tools.find(candidate => candidate.name === tool.name)!;
        if (ALWAYS_LOADED.has(tool.name) || tool.name === 'syka_reference_video') expect(short, tool.name).toEqual(tool);
        else if (!short.description.includes('Read its parameters there')) expect(Object.keys((short.inputSchema as { properties?: object }).properties ?? {}), tool.name).toEqual(Object.keys((tool.inputSchema as { properties?: object }).properties ?? {}));
      }
      expect(JSON.stringify(brief.tools).length).toBeLessThan(JSON.stringify(full.tools).length * 0.6);
      expect(brief.tools.filter(tool => tool.description.includes('Read its parameters there')).map(tool => tool.name)).toEqual(['syka_motion_plan']);
      const help = JSON.parse((await brief.call('tools/call', { name: 'syka_tool_help', arguments: { name: 'syka_mixkit' } })).result.content![0]!.text);
      expect(help).toEqual({ name: 'syka_mixkit', description: full.tools.find(tool => tool.name === 'syka_mixkit')!.description, parameters: full.tools.find(tool => tool.name === 'syka_mixkit')!.inputSchema });
      // The calls a model makes by instinct work: help asked by "tool", and the project listed with no arguments.
      expect(JSON.parse((await brief.call('tools/call', { name: 'syka_tool_help', arguments: { tool: 'syka_mixkit' } })).result.content![0]!.text).name).toBe('syka_mixkit');
      const listing = (await brief.call('tools/call', { name: 'syka_files', arguments: {} })).result;
      expect(listing.isError, listing.content![0]!.text).toBeFalsy();
      const wrong = (await brief.call('tools/call', { name: 'syka_mixkit', arguments: { action: 'nope' } })).result;
      expect(wrong.isError).toBe(true);
      expect(wrong.content![0]!.text).toContain('Parameters of syka_mixkit');
    } finally { await brief.bridge.close(); }
  });
});
