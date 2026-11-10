import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import type { ChildProcess } from 'node:child_process';
import { signInAntigravityAccount } from '../src/host/antigravity-account-login';
import { antigravityWithAccounts, withHistory } from '../src/host/account-harness';
import { AccountRegistry, antigravityTokenPath } from '../src/host/agent-accounts';
import { profileScope } from '../src/host/harness-profile';
import type { Harness, HarnessSession, OpenOptions } from '../src/host/harness';
import type { HarnessInfo } from '../src/protocol';

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });

/** A fake ACP server: answers `initialize` and, to `authenticate`, what the test says. */
function fakeServer(authError: string | null) {
  const stdin = new PassThrough(), stdout = new PassThrough(), stderr = new PassThrough();
  const received: { method: string; params: unknown }[] = [];
  const child = Object.assign(new EventEmitter(), { stdin, stdout, stderr, pid: undefined, exitCode: null, signalCode: null, kill: vi.fn(() => true) }) as unknown as ChildProcess;
  stdin.on('data', (chunk: Buffer) => {
    for (const line of chunk.toString('utf8').split('\n').filter(entry => entry.trim())) {
      const message = JSON.parse(line) as { id: number; method: string; params: unknown };
      received.push({ method: message.method, params: message.params });
      const answer = message.method === 'authenticate' && authError ? { jsonrpc: '2.0', id: message.id, error: { code: -32000, message: authError } } : { jsonrpc: '2.0', id: message.id, result: {} };
      stdout.write(`${JSON.stringify(answer)}\n`);
    }
  });
  return { child, received, stderr };
}

describe('Antigravity account sign-in', () => {
  it('runs the official server with GEMINI_HOME in the account folder and reports Google\'s link', async () => {
    const server = fakeServer(null);
    const spawned: { command: string; env: Record<string, string> }[] = [];
    const links: string[] = [];
    await signInAntigravityAccount({ serverPath: 'C:/tools/agy_acp_server.exe', home: 'D:/accounts/a', env: { PATH: 'x' }, onLink: url => links.push(url),
      spawn: (command, _args, env) => {
        spawned.push({ command, env });
        server.stderr.write('Open the following link to authenticate the ACP server: https://accounts.google.com/o/oauth2/v2/auth?client_id=1&state=2\n');
        return server.child;
      } });
    await new Promise(resolve => setImmediate(resolve));
    expect(spawned[0]).toEqual({ command: 'C:/tools/agy_acp_server.exe', env: { PATH: 'x', GEMINI_HOME: 'D:/accounts/a' } });
    expect(server.received.map(entry => entry.method)).toEqual(['initialize', 'authenticate']);
    expect(server.received[1]!.params).toEqual({ methodId: 'oauth-personal' });
    expect(links).toEqual(['https://accounts.google.com/o/oauth2/v2/auth?client_id=1&state=2']);
  });
  it('fails without echoing the provider when Google refuses, and can be cancelled', async () => {
    const refused = fakeServer('access_denied secret-detail');
    await expect(signInAntigravityAccount({ serverPath: 's', home: 'h', env: {}, spawn: () => refused.child })).rejects.toThrow('Google no aceptó el inicio de sesión. Volvé a intentarlo.');
    const hanging = Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(), pid: undefined, exitCode: null, signalCode: null }) as unknown as ChildProcess;
    const controller = new AbortController();
    const pending = signInAntigravityAccount({ serverPath: 's', home: 'h', env: {}, signal: controller.signal, spawn: () => hanging });
    controller.abort();
    await expect(pending).rejects.toThrow('Conexión cancelada.');
  });
});

describe('Antigravity with accounts', () => {
  async function fixture() {
    const root = await mkdtemp(join(tmpdir(), 'syka-agy-accounts-')); roots.push(root);
    const registry = new AccountRegistry(root);
    const baseSession = { resume: { antigravityCli: { sessionId: 'cli', profile: 'p' } }, send: vi.fn(async () => ({ status: 'completed' as const })), respond: vi.fn(), interrupt: vi.fn(async () => {}), close: vi.fn(async () => {}) } satisfies HarnessSession;
    const base: Harness = { id: 'antigravity', probe: vi.fn(async (): Promise<HarnessInfo> => ({ id: 'antigravity', label: 'cli', status: 'ready', models: [{ id: 'cli-model', label: 'CLI' }] })), authenticate: vi.fn(async () => {}), open: vi.fn(async () => baseSession) };
    const routeProbe = vi.fn(async (): Promise<HarnessInfo> => ({ id: 'antigravity', label: 'acp', status: 'ready', models: [{ id: 'acp-model', label: 'ACP' }] }));
    const routeOpen = vi.fn(async () => baseSession);
    const routes: { command: string; dir: string }[] = [];
    const signIn = vi.fn(async (options: Parameters<typeof signInAntigravityAccount>[0]) => { options.onLink?.('https://accounts.google.com/x'); });
    const harness = antigravityWithAccounts(base, registry, join(root, 'profiles'), {
      findServer: async () => 'C:/agy_acp_server.exe', signIn,
      route: (command, dir) => { routes.push({ command, dir }); return { id: 'antigravity', probe: routeProbe, open: routeOpen }; },
    });
    const env = { env: { PATH: 'x' }, extraDirs: [] };
    return { root, registry, base, baseSession, harness, routeProbe, routeOpen, routes, signIn, env };
  }
  const options = (env: { env: Record<string, string>; extraDirs: string[] }, extra: Partial<OpenOptions> = {}): OpenOptions => ({ cwd: 'C:/p', model: 'm', mcp: null, env, emit: vi.fn(), ...extra });

  it('keeps the computer\'s account on the CLI and moves an added one to its own folder', async () => {
    const test = await fixture();
    expect((await test.harness.probe(test.env, new AbortController().signal)).models[0]!.id).toBe('cli-model');
    const account = test.registry.add('antigravity', 'Trabajo');
    const signedOut = await test.harness.probe(test.env, new AbortController().signal);
    expect(signedOut).toMatchObject({ status: 'signed-out', authMethods: [{ id: 'google-account' }] });
    expect(signedOut.detail).toContain('«Trabajo»');
    const updates: unknown[] = [];
    await test.harness.authenticate!(test.env, 'google-account', new AbortController().signal, { update: flow => updates.push(flow), requestCode: async () => '' });
    expect(test.signIn).toHaveBeenCalledWith(expect.objectContaining({ serverPath: 'C:/agy_acp_server.exe', home: test.registry.dirOf(account.id) }));
    expect(updates).toContainEqual(expect.objectContaining({ phase: 'waiting', url: 'https://accounts.google.com/x' }));
    const token = antigravityTokenPath(test.registry.dirOf(account.id)); mkdirSync(join(token, '..'), { recursive: true }); writeFileSync(token, '{}');
    const ready = await test.harness.probe(test.env, new AbortController().signal);
    expect(ready).toMatchObject({ status: 'ready', models: [{ id: 'acp-model' }] });
    expect(test.routes).toEqual([{ command: 'C:/agy_acp_server.exe', dir: test.registry.dirOf(account.id) }]);
    await test.harness.open(options(test.env));
    expect(test.routeOpen).toHaveBeenCalledTimes(1);
    expect(test.base.open).not.toHaveBeenCalled();
    await expect(test.harness.authenticate!(test.env, 'google-switch', new AbortController().signal)).rejects.toThrow(/no soportado/);
  });

  it('a chat that came from an added account goes on with the computer\'s account and its history', async () => {
    const test = await fixture();
    const account = test.registry.add('antigravity', 'Trabajo');
    test.registry.setActive('antigravity', null);
    const profile = await profileScope(join(test.registry.dirOf(account.id), 'syka-profile'));
    const emit = vi.fn();
    const session = await test.harness.open(options(test.env, { emit, resume: { acp: { version: 1, harness: 'antigravity', sessionId: 'old', profile } }, previousConversation: 'HISTORIAL' }));
    expect(test.base.open).toHaveBeenCalledWith(expect.objectContaining({ resume: undefined }));
    expect(emit).toHaveBeenCalledWith(expect.objectContaining({ item: expect.objectContaining({ kind: 'notice' }) }));
    await session.send('hola', 'm', vi.fn());
    await session.send('otra', 'm', vi.fn());
    expect(test.baseSession.send.mock.calls.map(call => (call as unknown[])[0])).toEqual(['HISTORIAL\n\nhola', 'otra']);
    // A legacy cursor of the computer's own ACP is not touched.
    await test.harness.open(options(test.env, { resume: { acp: { version: 1, harness: 'antigravity', sessionId: 'legacy', profile: 'other' } } }));
    expect(test.base.open).toHaveBeenLastCalledWith(expect.objectContaining({ resume: { acp: expect.objectContaining({ sessionId: 'legacy' }) } }));
  });

  it('withHistory leaves a session without history untouched', () => {
    const session = { resume: { codex: { threadId: 't' } }, send: vi.fn(), respond: vi.fn(), interrupt: vi.fn(), close: vi.fn() } as unknown as HarnessSession;
    const send = session.send;
    expect(withHistory(session, undefined).send).toBe(send);
  });

  it('reports a missing official server instead of falling back to another account', async () => {
    const root = await mkdtemp(join(tmpdir(), 'syka-agy-accounts-')); roots.push(root);
    const registry = new AccountRegistry(root);
    registry.add('antigravity', 'Trabajo');
    const base: Harness = { id: 'antigravity', probe: vi.fn(), open: vi.fn() };
    const harness = antigravityWithAccounts(base, registry, root, { findServer: async () => undefined });
    const env = { env: {}, extraDirs: [] };
    expect(await harness.probe(env, new AbortController().signal)).toMatchObject({ status: 'not-installed' });
    await expect(harness.open(options(env))).rejects.toThrow(/servidor oficial/);
    expect(base.probe).not.toHaveBeenCalled();
  });
});
