import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';
import { ChatStore } from '../src/host/store';
import { AgentHost } from '../src/host/host';
import type { Harness } from '../src/host/harness';
import { expandWindowsVariables, mergePath, parseRegistryPath } from '../src/host/windows-path';

let dir = '';
afterEach(async () => { if (dir) await rm(dir, { recursive: true, force: true }); });

describe('provider checks', () => {
  it('report a provider that never answers instead of staying «Comprobando…»', async () => {
    dir = await mkdtemp(join(tmpdir(), 'syka-probe-'));
    const hanging = { id: 'opencode', probe: () => new Promise(() => {}), open: async () => { throw Error('unused'); } } as unknown as Harness;
    const ready = { id: 'claude', probe: async () => ({ id: 'claude', label: 'Claude', status: 'ready', models: [] }), open: async () => { throw Error('unused'); } } as unknown as Harness;
    const host = new AgentHost({ store: new ChatStore(dir), harnesses: [hanging, ready], env: Promise.resolve({ env: {}, extraDirs: [] }),
      mcp: null, version: 'test', probeTimeoutMs: 50, probeConcurrency: 1 });
    const list = await host.handle({ send() {} }, 'harnesses.list', { refresh: true, force: true }) as { id: string; status: string; detail?: string }[];
    const opencode = list.find(info => info.id === 'opencode')!;
    expect(opencode.status).toBe('error');
    expect(opencode.detail).toContain('no respondió');
    // With one slot, the hanging check no longer keeps the next provider waiting.
    expect(list.find(info => info.id === 'claude')?.status).toBe('ready');
  });
  it('check again by themselves after a provider ran out of time at startup', async () => {
    dir = await mkdtemp(join(tmpdir(), 'syka-probe-'));
    let calls = 0;
    // Hangs the first time (a busy PC at startup), answers on the next check.
    const slow = { id: 'codex', probe: () => ++calls === 1 ? new Promise(() => {}) : Promise.resolve({ id: 'codex', label: 'Codex', status: 'ready', models: [{ id: 'm', label: 'M' }] }), open: async () => { throw Error('unused'); } } as unknown as Harness;
    const sent: { t: string; harnesses?: { id: string; status: string }[] }[] = [];
    const host = new AgentHost({ store: new ChatStore(dir), harnesses: [slow], env: Promise.resolve({ env: {}, extraDirs: [] }), mcp: null, version: 'test', probeTimeoutMs: 40, probeRetryDelayMs: 20 });
    host.connect({ send: message => sent.push(message as never) });
    const first = await host.handle({ send() {} }, 'harnesses.list', { refresh: true, force: true }) as { status: string; probeFailure?: string }[];
    expect(first[0]).toMatchObject({ status: 'error', probeFailure: 'transient' });
    await expect.poll(() => sent.at(-1)?.harnesses?.[0]?.status, { timeout: 2000 }).toBe('ready');
    expect(calls).toBe(2);
    await host.stop();
  });
});

describe('Windows PATH from the registry', () => {
  it('reads and expands the stored Path', () => {
    const output = '\r\nHKEY_CURRENT_USER\\Environment\r\n    Path    REG_EXPAND_SZ    %USERPROFILE%\\.opencode\\bin;C:\\Tools;;relative\r\n';
    expect(parseRegistryPath(output, { USERPROFILE: 'C:\\Users\\ana' })).toEqual(['C:\\Users\\ana\\.opencode\\bin', 'C:\\Tools']);
    expect(expandWindowsVariables('%missing%\\x', {})).toBe('%missing%\\x');
  });

  it('appends only the folders the inherited PATH does not have', () => {
    const sep = process.platform === 'win32' ? ';' : ':';
    expect(mergePath(['C:\\A', 'C:\\B\\'].join(sep), ['c:\\b', 'C:\\New'])).toBe(['C:\\A', 'C:\\B\\', 'C:\\New'].join(sep));
  });
});
