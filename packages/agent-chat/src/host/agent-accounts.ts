/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Several accounts per assistant, ported from Syka Code's «Cuentas».
//
// Each account Syka keeps is a folder inside its own data
// (`agent-accounts/<harness>/<id>`) where the official program signs in and
// keeps its session. Syka never reads tokens to use them nor copies them: it
// only checks whether the program left its session there. The computer's own
// account (the one the CLI already uses) is one more row of the order, so the
// person can go back to it. The first account of the order is the one in use.
//
// Antigravity can rotate by itself: when the provider reports the quota is
// used up, the account rests for an hour and the next one takes its place.

import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { ACCOUNT_HARNESSES, type AccountHarness, type AgentAccount, type AgentAccountsView } from '../protocol';

/** The computer's own account inside the order. */
const INSTALLED = '@installed';
/** A rejected account rests this long before it is tried again (as in Syka Code and Hermes' fallbacks). */
export const EXHAUSTED_COOLDOWN_MS = 60 * 60_000;

/**
 * A quota rejection, in the provider's words or in Syka's own diagnosis. Overload (503) does
 * not count: it passes by itself and is not the account's fault.
 */
export function isQuotaExhausted(message: string): boolean {
  return /resource.?exhausted|quota|rate.?limit|usage.?limit|too many requests|\b429\b|individual_quota|model_capacity_exhausted|agot[oó] la cuota|limit[oó] esta solicitud/i.test(message);
}

/** Antigravity's ACP server reports the limit as a normal answer, not as a failed turn. */
export function isQuotaReply(text: string): boolean {
  return /^\s*usage limit reached\b/i.test(text);
}

/** The next account of the order that is not resting; null when none is left. */
export function nextAccountSlot(order: readonly string[], current: string, restingUntil: ReadonlyMap<string, number>, usable: (slot: string) => boolean, now: number): string | null {
  return order.find(slot => slot !== current && usable(slot) && (restingUntil.get(slot) ?? 0) <= now) ?? null;
}

type StoredAccount = { id: string; harness: AccountHarness; label: string; createdAt: number };
type Stored = {
  accounts: StoredAccount[];
  order: Partial<Record<AccountHarness, string[]>>;
  installedLabels: Partial<Record<AccountHarness, string>>;
  autoSwitch: boolean;
};

const isAccountHarness = (value: unknown): value is AccountHarness => typeof value === 'string' && (ACCOUNT_HARNESSES as readonly string[]).includes(value);
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function parseStoredAccounts(raw: unknown): Stored {
  const empty: Stored = { accounts: [], order: {}, installedLabels: {}, autoSwitch: true };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const record = raw as Record<string, unknown>;
  const accounts = Array.isArray(record.accounts) ? record.accounts.flatMap((entry: unknown): StoredAccount[] => {
    if (!entry || typeof entry !== 'object') return [];
    const { id, harness, label, createdAt } = entry as Record<string, unknown>;
    if (typeof id !== 'string' || !ID.test(id) || !isAccountHarness(harness) || typeof label !== 'string' || !label.trim()) return [];
    return [{ id, harness, label: label.slice(0, 80), createdAt: typeof createdAt === 'number' ? createdAt : 0 }];
  }) : [];
  const order: Stored['order'] = {}, installedLabels: Stored['installedLabels'] = {};
  for (const harness of ACCOUNT_HARNESSES) {
    const list = (record.order as Record<string, unknown> | undefined)?.[harness];
    if (Array.isArray(list)) order[harness] = list.filter((entry): entry is string => typeof entry === 'string');
    const label = (record.installedLabels as Record<string, unknown> | undefined)?.[harness];
    if (typeof label === 'string' && label.trim()) installedLabels[harness] = label.slice(0, 80);
  }
  return { accounts, order, installedLabels, autoSwitch: record.autoSwitch !== false };
}

/** The order of one assistant with all its accounts: the saved one, without vanished entries, new ones last. */
export function accountOrder(stored: Stored, harness: AccountHarness): string[] {
  const ids = stored.accounts.filter(account => account.harness === harness).map(account => account.id);
  const known = new Set([INSTALLED, ...ids]);
  const saved = (stored.order[harness] ?? []).filter((entry, index, list) => known.has(entry) && list.indexOf(entry) === index);
  return [...saved, ...[INSTALLED, ...ids].filter(entry => !saved.includes(entry))];
}

/** What each assistant leaves in an account folder after signing in. Presence only. */
export function accountIdentity(harness: AccountHarness, dir: string): { signedIn: boolean; detail: string | null } {
  if (harness === 'antigravity') return { signedIn: existsSync(antigravityTokenPath(dir)), detail: null };
  try {
    const auth = JSON.parse(readFileSync(join(dir, 'data', 'opencode', 'auth.json'), 'utf8')) as unknown;
    const providers = auth && typeof auth === 'object' && !Array.isArray(auth) ? Object.keys(auth).sort() : [];
    return { signedIn: providers.length > 0, detail: providers.length ? providers.join(', ') : null };
  } catch { return { signedIn: false, detail: null }; }
}

/** Where Antigravity's ACP server keeps the session of the `GEMINI_HOME` it was started with. */
export function antigravityTokenPath(home: string): string {
  return join(home, 'antigravity-acp', 'acp_token.json');
}

export type QuotaSwitch = { harness: AccountHarness; from: string; to: string; toId: string | null };

export class AccountRegistry {
  private stored: Stored;
  private readonly file: string;
  private readonly root: string;
  private readonly now: () => number;
  private readonly resting = new Map<string, number>();
  private readonly listeners = new Set<(view: AgentAccountsView) => void>();

  constructor(dataDir: string, options: { now?: () => number } = {}) {
    this.file = join(dataDir, 'agent-accounts.json');
    this.root = join(dataDir, 'agent-accounts');
    this.now = options.now ?? Date.now;
    try { this.stored = parseStoredAccounts(JSON.parse(readFileSync(this.file, 'utf8'))); }
    catch { this.stored = parseStoredAccounts(null); }
    this.sweepRemoved();
  }

  /** The folder of one account; it is created on first use. */
  dirOf(id: string): string {
    const account = this.find(id);
    return join(this.root, account.harness, account.id);
  }

  /** The account folder in use for an assistant, or null for the computer's own account. */
  active(harness: AccountHarness): { id: string; label: string; dir: string } | null {
    const first = accountOrder(this.stored, harness)[0];
    if (!first || first === INSTALLED) return null;
    const account = this.find(first);
    return { id: account.id, label: account.label, dir: this.dirOf(account.id) };
  }

  /** Every account folder of an assistant, for telling which one a saved chat belonged to. */
  dirs(harness: AccountHarness): string[] {
    return this.stored.accounts.filter(account => account.harness === harness).map(account => this.dirOf(account.id));
  }

  onChange(listener: (view: AgentAccountsView) => void): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  view(): AgentAccountsView {
    const now = this.now();
    return {
      harnesses: ACCOUNT_HARNESSES.map(harness => {
        const order = accountOrder(this.stored, harness);
        const first = order[0];
        return {
          harness,
          activeId: first && first !== INSTALLED ? first : null,
          installedLabel: this.stored.installedLabels[harness] ?? null,
          order: order.map(entry => entry === INSTALLED ? null : entry),
          accounts: this.stored.accounts.filter(account => account.harness === harness).map((account): AgentAccount => {
            const identity = accountIdentity(harness, this.dirOf(account.id));
            const rest = this.resting.get(account.id) ?? 0;
            return { id: account.id, harness, label: account.label, signedIn: identity.signedIn, detail: identity.detail, createdAt: account.createdAt, ...(rest > now ? { restingUntil: rest } : {}) };
          }),
        };
      }),
      autoSwitch: this.stored.autoSwitch,
    };
  }

  add(harness: unknown, label: unknown): AgentAccount {
    if (!isAccountHarness(harness)) throw Error('Este asistente no admite varias cuentas.');
    const name = typeof label === 'string' ? label.trim().slice(0, 80) : '';
    if (!name) throw Error('Ponele un nombre a la cuenta.');
    const account: StoredAccount = { id: randomUUID(), harness, label: name, createdAt: this.now() };
    this.stored = { ...this.stored, accounts: [...this.stored.accounts, account] };
    mkdirSync(join(this.root, harness, account.id), { recursive: true });
    // A new account goes first: its sign-in is the assistant's usual Connect.
    this.setOrder(harness, [account.id, ...accountOrder(this.stored, harness).filter(entry => entry !== account.id)]);
    return this.view().harnesses.find(entry => entry.harness === harness)!.accounts.find(entry => entry.id === account.id)!;
  }

  /** Removes the account; when it was in use, the next one of the order takes its place. */
  remove(accountId: unknown): AccountHarness {
    const account = this.find(accountId);
    const order = accountOrder(this.stored, account.harness).filter(entry => entry !== account.id);
    this.stored = { ...this.stored, accounts: this.stored.accounts.filter(entry => entry.id !== account.id) };
    this.resting.delete(account.id);
    this.setOrder(account.harness, order);
    this.discardFolder(join(this.root, account.harness, account.id));
    return account.harness;
  }

  setActive(harness: unknown, accountId: unknown): boolean {
    if (!isAccountHarness(harness)) throw Error('Este asistente no admite varias cuentas.');
    const slot = accountId === null ? INSTALLED : this.find(accountId).id;
    if (slot !== INSTALLED && this.find(slot).harness !== harness) throw Error('Esa cuenta es de otro asistente.');
    const order = accountOrder(this.stored, harness);
    if (order[0] === slot) return false;
    this.setOrder(harness, [slot, ...order.filter(entry => entry !== slot)]);
    return true;
  }

  /** Returns whether the account in use changed. */
  reorder(harness: unknown, order: unknown): boolean {
    if (!isAccountHarness(harness)) throw Error('Este asistente no admite varias cuentas.');
    const current = accountOrder(this.stored, harness);
    if (!Array.isArray(order)) throw Error('Orden de cuentas inválido.');
    const wanted = order.map(entry => entry === null ? INSTALLED : entry);
    if (wanted.length !== current.length || wanted.some(entry => typeof entry !== 'string' || !current.includes(entry)) || new Set(wanted).size !== wanted.length) throw Error('Las cuentas cambiaron; volvé a intentarlo.');
    const changed = current[0] !== wanted[0];
    this.setOrder(harness, wanted as string[]);
    return changed;
  }

  rename(harness: unknown, accountId: unknown, label: unknown): void {
    if (!isAccountHarness(harness)) throw Error('Este asistente no admite varias cuentas.');
    const name = typeof label === 'string' ? label.trim().slice(0, 80) : '';
    if (!name) throw Error('Ponele un nombre a la cuenta.');
    if (accountId === null) this.stored = { ...this.stored, installedLabels: { ...this.stored.installedLabels, [harness]: name } };
    else {
      const account = this.find(accountId);
      if (account.harness !== harness) throw Error('Esa cuenta es de otro asistente.');
      this.stored = { ...this.stored, accounts: this.stored.accounts.map(entry => entry.id === account.id ? { ...entry, label: name } : entry) };
    }
    this.save();
  }

  setAutoSwitch(enabled: unknown): void {
    if (typeof enabled !== 'boolean') throw Error('Valor inválido.');
    this.stored = { ...this.stored, autoSwitch: enabled };
    this.save();
  }

  /**
   * A turn ended with this message. When it is Antigravity's quota and the automatic switch
   * is on, the account in use rests and the next usable one of the order takes its place.
   */
  noteQuota(harness: string, message: string): QuotaSwitch | null {
    if (harness !== 'antigravity' || !this.stored.autoSwitch || !isQuotaExhausted(message)) return null;
    const now = this.now();
    const order = accountOrder(this.stored, harness);
    const current = order[0] ?? INSTALLED;
    this.resting.set(current, now + EXHAUSTED_COOLDOWN_MS);
    const usable = (slot: string) => slot === INSTALLED || accountIdentity(harness, this.dirOf(slot)).signedIn;
    const next = nextAccountSlot(order, current, this.resting, usable, now);
    if (next === null) { this.emit(); return null; }
    this.setOrder(harness, [next, ...order.filter(entry => entry !== next)]);
    return { harness, from: this.labelOf(harness, current), to: this.labelOf(harness, next), toId: next === INSTALLED ? null : next };
  }

  labelOf(harness: AccountHarness, slot: string | null): string {
    if (slot === null || slot === INSTALLED) return this.stored.installedLabels[harness] ?? 'la cuenta del equipo';
    return this.stored.accounts.find(account => account.id === slot)?.label ?? 'otra cuenta';
  }

  private find(accountId: unknown): StoredAccount {
    const account = typeof accountId === 'string' ? this.stored.accounts.find(entry => entry.id === accountId) : undefined;
    if (!account) throw Error('Esa cuenta ya no existe.');
    return account;
  }

  private setOrder(harness: AccountHarness, order: string[]): void {
    this.stored = { ...this.stored, order: { ...this.stored.order, [harness]: order } };
    this.save();
  }

  private save(): void {
    mkdirSync(this.root, { recursive: true });
    const temporary = `${this.file}.${randomUUID()}.tmp`;
    writeFileSync(temporary, JSON.stringify(this.stored, null, 2), { encoding: 'utf8', mode: 0o600 });
    renameSync(temporary, this.file);
    this.emit();
  }

  private emit(): void {
    if (!this.listeners.size) return;
    const view = this.view();
    for (const listener of this.listeners) {
      try { listener(view); } catch { /* A listener never breaks the registry. */ }
    }
  }

  /**
   * The folder belongs to Syka and holds the session of a removed account. A running program
   * can still hold a file open on Windows: then it is removed on the next start.
   */
  private discardFolder(dir: string): void {
    const target = resolve(dir);
    if (!target.startsWith(resolve(this.root) + sep)) return;
    try { if (existsSync(target)) rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
    catch { /* Retried by sweepRemoved on the next start. */ }
  }

  private sweepRemoved(): void {
    for (const harness of ACCOUNT_HARNESSES) {
      const folder = join(this.root, harness);
      if (!existsSync(folder)) continue;
      for (const name of readdirSync(folder)) {
        if (ID.test(name) && !this.stored.accounts.some(account => account.harness === harness && account.id === name)) this.discardFolder(join(folder, name));
      }
    }
  }
}
