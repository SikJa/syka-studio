import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { AccountRegistry, EXHAUSTED_COOLDOWN_MS, accountOrder, antigravityTokenPath, isQuotaExhausted, isQuotaReply, nextAccountSlot, parseStoredAccounts } from '../src/host/agent-accounts';
import { AgentHost } from '../src/host/host';
import { ChatStore } from '../src/host/store';
import type { Harness, HarnessSession } from '../src/host/harness';
import type { HarnessInfo, HostMsg, Item } from '../src/protocol';

const roots: string[] = [];
const hosts: AgentHost[] = [];
afterEach(async () => {
  for (const host of hosts.splice(0)) await host.stop();
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true });
});
async function root() { const dir = await mkdtemp(join(tmpdir(), 'syka-accounts-')); roots.push(dir); return dir; }
const signIn = (registry: AccountRegistry, id: string) => { const path = antigravityTokenPath(registry.dirOf(id)); mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(path, '{}'); };

describe('quota detection', () => {
  it('recognizes the provider words and Syka diagnoses, not overload', () => {
    expect(isQuotaExhausted('RESOURCE_EXHAUSTED: individual quota reached')).toBe(true);
    expect(isQuotaExhausted('Antigravity (x): el proveedor informó que se agotó la cuota para esta solicitud.')).toBe(true);
    expect(isQuotaExhausted('Antigravity (x): el proveedor limitó esta solicitud. El saldo de cuota no fue informado.')).toBe(true);
    expect(isQuotaExhausted('503 UNAVAILABLE: the model is overloaded')).toBe(false);
    expect(isQuotaReply('Usage Limit Reached\n\nYou have reached your current quota.')).toBe(true);
    expect(isQuotaReply('El usage limit de la API se revisa con quota.')).toBe(false);
  });
  it('skips the current, unusable and resting accounts', () => {
    const resting = new Map([['b', 2_000]]);
    expect(nextAccountSlot(['a', 'b', 'c', 'd'], 'a', resting, slot => slot !== 'c', 1_000)).toBe('d');
    expect(nextAccountSlot(['a', 'b'], 'a', resting, () => true, 1_000)).toBeNull();
    expect(nextAccountSlot(['a', 'b'], 'a', resting, () => true, 3_000)).toBe('b');
  });
});

describe('AccountRegistry', () => {
  it('adds accounts in use, keeps the order and survives a restart', async () => {
    const dir = await root();
    const registry = new AccountRegistry(dir);
    expect(registry.active('antigravity')).toBeNull();
    const work = registry.add('antigravity', '  Trabajo  ');
    expect(work.label).toBe('Trabajo');
    expect(registry.active('antigravity')?.id).toBe(work.id);
    expect(existsSync(registry.dirOf(work.id))).toBe(true);
    const home = registry.add('antigravity', 'Casa');
    expect(registry.view().harnesses[0]).toMatchObject({ harness: 'antigravity', activeId: home.id, order: [home.id, work.id, null] });
    expect(registry.setActive('antigravity', null)).toBe(true);
    expect(registry.active('antigravity')).toBeNull();
    registry.rename('antigravity', null, 'Mi Google');
    registry.setAutoSwitch(false);
    const again = new AccountRegistry(dir);
    expect(again.view()).toMatchObject({ autoSwitch: false, harnesses: [{ activeId: null, installedLabel: 'Mi Google', order: [null, home.id, work.id] }, { harness: 'opencode', order: [null], accounts: [] }] });
  });
  it('removing the account in use passes to the next one and deletes only its own folder', async () => {
    const dir = await root();
    const registry = new AccountRegistry(dir);
    const a = registry.add('opencode', 'A'), b = registry.add('opencode', 'B');
    const folder = registry.dirOf(b.id);
    registry.remove(b.id);
    expect(existsSync(folder)).toBe(false);
    expect(registry.active('opencode')?.id).toBe(a.id);
    expect(() => registry.remove(b.id)).toThrow(/ya no existe/);
    expect(() => registry.add('codex', 'X')).toThrow(/no admite/);
    expect(() => registry.add('antigravity', '   ')).toThrow(/nombre/);
  });
  it('rejects a stale reorder and reports whether the account in use changed', async () => {
    const registry = new AccountRegistry(await root());
    const a = registry.add('antigravity', 'A');
    expect(registry.reorder('antigravity', [a.id, null])).toBe(false);
    expect(registry.reorder('antigravity', [null, a.id])).toBe(true);
    expect(() => registry.reorder('antigravity', [null])).toThrow(/cambiaron/);
  });
  it('ignores malformed stored entries', () => {
    const stored = parseStoredAccounts({ accounts: [{ id: '../x', harness: 'antigravity', label: 'mal' }, { id: '018f0000-0000-7000-8000-000000000001', harness: 'claude', label: 'otro' }], order: { antigravity: ['@installed', 5] } });
    expect(stored.accounts).toEqual([]);
    expect(accountOrder(stored, 'antigravity')).toEqual(['@installed']);
  });
  it('quota moves Antigravity to the next signed-in account and the spent one rests', async () => {
    let now = 1_000;
    const registry = new AccountRegistry(await root(), { now: () => now });
    const first = registry.add('antigravity', 'Primera');
    const unsigned = registry.add('antigravity', 'Sin sesión');
    const second = registry.add('antigravity', 'Segunda');
    signIn(registry, first.id); signIn(registry, second.id);
    registry.setActive('antigravity', first.id);
    const changes: unknown[] = []; registry.onChange(view => changes.push(view));
    expect(registry.noteQuota('opencode', 'quota')).toBeNull();
    expect(registry.noteQuota('antigravity', 'network unreachable')).toBeNull();
    const switched = registry.noteQuota('antigravity', 'RESOURCE_EXHAUSTED');
    expect(switched).toEqual({ harness: 'antigravity', from: 'Primera', to: 'Segunda', toId: second.id });
    expect(registry.active('antigravity')?.id).toBe(second.id);
    expect(changes.length).toBeGreaterThan(0);
    expect(registry.view().harnesses[0]!.accounts.find(account => account.id === first.id)?.restingUntil).toBe(1_000 + EXHAUSTED_COOLDOWN_MS);
    expect(registry.view().harnesses[0]!.accounts.find(account => account.id === unsigned.id)?.signedIn).toBe(false);
    // The second one runs out too: the computer's own account is the last resort.
    expect(registry.noteQuota('antigravity', 'Usage Limit Reached')?.toId).toBeNull();
    // Everything resting: no switch.
    expect(registry.noteQuota('antigravity', 'quota')).toBeNull();
    now += EXHAUSTED_COOLDOWN_MS + 1;
    // Rested accounts come back in the order the rotation left them.
    expect(registry.view().harnesses[0]!.order).toEqual([null, second.id, first.id, unsigned.id]);
    expect(registry.noteQuota('antigravity', 'quota')?.toId).toBe(second.id);
    registry.setAutoSwitch(false);
    expect(registry.noteQuota('antigravity', 'quota')).toBeNull();
  });
});

describe('host: Antigravity quota switch', () => {
  function harness(reply: (count: number) => { status: 'completed' | 'failed'; error?: string; text?: string }) {
    let count = 0;
    const probe = vi.fn(async (): Promise<HarnessInfo> => ({ id: 'antigravity', label: 'Antigravity', status: 'ready', models: [{ id: 'gemini', label: 'Gemini' }] }));
    const opened: string[] = [];
    const value: Harness = {
      id: 'antigravity', probe,
      open: vi.fn(async options => {
        opened.push(String(count));
        const session: HarnessSession = {
          resume: { acp: { version: 1, harness: 'antigravity', sessionId: 's', profile: 'p' } },
          send: vi.fn(async (_text: string, _model: string, emit: Parameters<HarnessSession['send']>[2]) => {
            const result = reply(count++);
            if (result.text) emit({ type: 'item.completed', item: { id: `a${count}`, kind: 'assistant', text: result.text, phase: 'final' } });
            return result.status === 'failed' ? { status: 'failed' as const, error: result.error } : { status: 'completed' as const };
          }),
          respond: vi.fn(), interrupt: vi.fn(async () => {}), close: vi.fn(async () => {}),
        };
        void options;
        return session;
      }),
    };
    return { harness: value, probe, opened };
  }
  async function start(fixture: ReturnType<typeof harness>, registry: AccountRegistry) {
    const dir = await root();
    const messages: HostMsg[] = [], connection = { send: (message: HostMsg) => { messages.push(message); } };
    const host = new AgentHost({ version: 'test', store: new ChatStore(dir), harnesses: [fixture.harness], accounts: registry, env: Promise.resolve({ env: {}, extraDirs: [] }), mcp: null, probeMaxAgeMs: 0 });
    hosts.push(host);
    host.connect(connection); await host.start();
    await host.handle(connection, 'harnesses.list', { refresh: true });
    return { host, dir, messages, connection };
  }
  const notices = async (test: Awaited<ReturnType<typeof start>>, chatId: string) =>
    (await test.host.handle(test.connection, 'chats.open', { chatId })).items.filter((item): item is Extract<Item, { kind: 'notice' }> => item.kind === 'notice').map(item => item.text);

  it('says in the chat which account takes over and reopens the session on it', async () => {
    const registry = new AccountRegistry(await root());
    const spare = registry.add('antigravity', 'Repuesto');
    signIn(registry, spare.id);
    registry.setActive('antigravity', null);
    const fixture = harness(count => count === 0 ? { status: 'failed', error: 'Antigravity (gemini): el proveedor informó que se agotó la cuota para esta solicitud.' } : { status: 'completed', text: 'ok' });
    const test = await start(fixture, registry);
    const { chatId } = await test.host.handle(test.connection, 'turn.send', { projectId: 'p', cwd: test.dir, text: 'hola', model: { harness: 'antigravity', model: 'gemini' } });
    await vi.waitFor(async () => expect((await test.host.handle(test.connection, 'chats.open', { chatId })).chat.status).toBe('idle'));
    expect(registry.active('antigravity')?.id).toBe(spare.id);
    expect(await notices(test, chatId)).toContainEqual(expect.stringMatching(/«la cuenta del equipo» se quedó sin cuota\. Pasamos a «Repuesto»/));
    expect(test.messages.some(message => message.t === 'accounts')).toBe(true);
    await vi.waitFor(() => expect(fixture.probe.mock.calls.length).toBeGreaterThanOrEqual(2));
    await test.host.handle(test.connection, 'turn.send', { chatId, projectId: 'p', cwd: test.dir, text: 'otra vez', model: { harness: 'antigravity', model: 'gemini' } });
    await vi.waitFor(async () => expect((await test.host.handle(test.connection, 'chats.open', { chatId })).chat.status).toBe('idle'));
    // A new session on the new account, not the one that ran out.
    expect(fixture.opened).toHaveLength(2);
  });

  it('treats the «Usage Limit Reached» answer as quota and warns when no account is left', async () => {
    const registry = new AccountRegistry(await root());
    const only = registry.add('antigravity', 'Única');
    signIn(registry, only.id);
    const fixture = harness(() => ({ status: 'completed', text: 'Usage Limit Reached\n\nYou have reached your quota.' }));
    const test = await start(fixture, registry);
    const { chatId } = await test.host.handle(test.connection, 'turn.send', { projectId: 'p', cwd: test.dir, text: 'hola', model: { harness: 'antigravity', model: 'gemini' } });
    await vi.waitFor(async () => expect((await test.host.handle(test.connection, 'chats.open', { chatId })).chat.status).toBe('idle'));
    // The computer's own account takes over first.
    expect(registry.active('antigravity')).toBeNull();
    expect(await notices(test, chatId)).toContainEqual(expect.stringMatching(/«Única» se quedó sin cuota\. Pasamos a «la cuenta del equipo»/));
    await test.host.handle(test.connection, 'turn.send', { chatId, projectId: 'p', cwd: test.dir, text: 'sigue', model: { harness: 'antigravity', model: 'gemini' } });
    await vi.waitFor(async () => expect(await notices(test, chatId)).toContainEqual(expect.stringMatching(/no queda otra cuenta con cuota/)));
  });

  it('manages accounts over the protocol and refuses unsupported assistants', async () => {
    const registry = new AccountRegistry(await root());
    const test = await start(harness(() => ({ status: 'completed', text: 'ok' })), registry);
    const added = await test.host.handle(test.connection, 'accounts.add', { harness: 'antigravity', label: 'Trabajo' });
    const id = added.harnesses[0]!.activeId!;
    expect(added.harnesses[0]!.accounts[0]).toMatchObject({ id, label: 'Trabajo', signedIn: false });
    await expect(test.host.handle(test.connection, 'accounts.add', { harness: 'codex' as never, label: 'x' })).rejects.toMatchObject({ code: 'bad-request' });
    expect((await test.host.handle(test.connection, 'accounts.setActive', { harness: 'antigravity', accountId: null })).harnesses[0]!.activeId).toBeNull();
    expect((await test.host.handle(test.connection, 'accounts.rename', { harness: 'antigravity', accountId: id, label: 'Oficina' })).harnesses[0]!.accounts[0]!.label).toBe('Oficina');
    expect((await test.host.handle(test.connection, 'accounts.setAutoSwitch', { enabled: false })).autoSwitch).toBe(false);
    expect((await test.host.handle(test.connection, 'accounts.remove', { accountId: id })).harnesses[0]!.accounts).toEqual([]);
    await expect(test.host.handle(test.connection, 'accounts.remove', { accountId: id })).rejects.toMatchObject({ code: 'not-found' });
  });
});
