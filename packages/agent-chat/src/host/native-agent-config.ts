/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// What OpenCode and Hermes already have configured (model, providers and
// connectors), read from their own files so Syka can show it instead of asking
// again. Ported from Syka Code's connectors (opencode-config, hermes-config).
// Only reads: the files are never rewritten here, and provider keys or tokens
// never leave this module (provider names only; credentials shown covered).

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join } from 'node:path';
import type { NativeAgentConfig, NativeMcpServer } from '../protocol';
import { configuredServers, validateServers, type AgentServer } from './agent-config';
import { installedHermesHome } from './installed-agents';

/** A connector as the assistant stores it, with its real values (never sent to the UI). */
export type NativeServer = { name: string; transport: 'http' | 'stdio' | null; url?: string; command?: string; args: string[]; enabled: boolean; headers: boolean; env: boolean };
type Parsed = { model?: string; smallModel?: string; providers: string[]; servers: NativeServer[] };

// ---------------------------------------------------------------------------
// JSONC (OpenCode)

function skipString(text: string, start: number): number {
  let index = start + 1;
  while (index < text.length && text[index] !== '"') index += text[index] === '\\' ? 2 : 1;
  return index + 1;
}

/** The same text with comments and trailing commas blanked: offsets do not move. */
export function blankJsonc(text: string): string {
  const chars = text.split('');
  const blank = (from: number, to: number) => { for (let index = from; index < to && index < chars.length; index += 1) if (chars[index] !== '\n' && chars[index] !== '\r') chars[index] = ' '; };
  let index = 0;
  while (index < text.length) {
    if (text[index] === '"') index = skipString(text, index);
    else if (text.startsWith('//', index)) { const newline = text.indexOf('\n', index); const end = newline === -1 ? text.length : newline; blank(index, end); index = end; }
    else if (text.startsWith('/*', index)) { const close = text.indexOf('*/', index + 2); const end = close === -1 ? text.length : close + 2; blank(index, end); index = end; }
    else index += 1;
  }
  const clean = chars.join('');
  index = 0;
  while (index < clean.length) {
    if (clean[index] === '"') { index = skipString(clean, index); continue; }
    if (clean[index] === ',' && /^\s*[}\]]/.test(clean.slice(index + 1))) chars[index] = ' ';
    index += 1;
  }
  return chars.join('');
}

const record = (value: unknown): Record<string, unknown> | null => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
const nonEmpty = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : undefined;

/** Model, providers and connectors of an `opencode.json(c)`; throws when the file is not JSONC. */
export function parseOpencodeConfig(text: string): Parsed {
  const root = record(JSON.parse(blankJsonc(text).replace(/^﻿/, '')));
  if (!root) throw Error('not an object');
  const servers = Object.entries(record(root.mcp) ?? {}).flatMap(([name, raw]): NativeServer[] => {
    const entry = record(raw);
    if (!entry) return [];
    // OpenCode turns a server off with either key.
    const enabled = entry.enabled !== false && entry.disabled !== true;
    const headers = !!record(entry.headers) && Object.keys(record(entry.headers)!).length > 0;
    if (entry.type === 'remote') return [{ name, transport: 'http', url: nonEmpty(entry.url), args: [], enabled, headers, env: false }];
    const command = Array.isArray(entry.command) ? entry.command.filter((part): part is string => typeof part === 'string') : [];
    const environment = record(entry.environment);
    return [{ name, transport: entry.type === 'local' ? 'stdio' : null, command: command[0], args: command.slice(1), enabled, headers, env: !!environment && Object.keys(environment).length > 0 }];
  });
  return { model: nonEmpty(root.model), smallModel: nonEmpty(root.small_model), providers: Object.keys(record(root.provider) ?? {}), servers };
}

// ---------------------------------------------------------------------------
// YAML (Hermes). Hermes writes these blocks by indentation; nothing else is interpreted.

function scalar(raw: string): string {
  const text = raw.trim();
  const quoted = /^(['"])(.*?)\1(?:\s+#.*)?$/.exec(text);
  if (quoted) return quoted[2] ?? '';
  return text.replace(/\s+#.*$/, '');
}
const indentOf = (line: string) => line.length - line.trimStart().length;

/** The children of a top-level block, as `key: value` pairs at its first indentation. */
function topBlock(lines: string[], key: string): { value: string; children: Map<string, string> } | null {
  const start = lines.findIndex(line => new RegExp(`^${key}:(?:\\s|$)`).test(line));
  if (start === -1) return null;
  const value = scalar(lines[start]!.slice(key.length + 1));
  const children = new Map<string, string>();
  let indent: number | null = null;
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const current = indentOf(line);
    if (current === 0) break;
    indent ??= current;
    if (current !== indent) continue;
    const property = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(trimmed);
    if (property) children.set(property[1]!, scalar(property[2] ?? ''));
  }
  return { value, children };
}

export function readHermesServers(lines: string[]): NativeServer[] {
  const start = lines.findIndex(line => /^mcp_servers:\s*(?:#.*)?$/.test(line));
  if (start === -1) return [];
  const servers: NativeServer[] = [];
  let nameIndent: number | null = null, propertyIndent: number | null = null, current: NativeServer | null = null, inArgs = false;
  for (const line of lines.slice(start + 1)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const indent = indentOf(line);
    if (indent === 0) break;
    nameIndent ??= indent;
    if (indent <= nameIndent && !trimmed.startsWith('- ')) {
      const name = /^(.+?):\s*(?:#.*)?$/.exec(trimmed)?.[1];
      current = name === undefined ? null : { name: scalar(name), transport: null, args: [], enabled: true, headers: false, env: false };
      if (current) servers.push(current);
      propertyIndent = null; inArgs = false;
      continue;
    }
    if (!current) continue;
    if (inArgs && trimmed.startsWith('- ')) { current.args.push(scalar(trimmed.slice(2))); continue; }
    propertyIndent ??= indent;
    if (indent !== propertyIndent) continue;
    const property = /^([A-Za-z_]+):\s*(.*)$/.exec(trimmed);
    inArgs = property?.[1] === 'args';
    if (!property) continue;
    const value = scalar(property[2] ?? '');
    if (property[1] === 'url') current.url = value;
    if (property[1] === 'command') current.command = value;
    if (property[1] === 'enabled') current.enabled = value.toLowerCase() !== 'false';
    if (property[1] === 'headers') current.headers = true;
    if (property[1] === 'env') current.env = true;
  }
  return servers.map(server => ({ ...server, transport: server.url !== undefined ? 'http' : server.command !== undefined ? 'stdio' : null }));
}

export function parseHermesConfig(text: string): Parsed {
  const lines = text.split(/\r?\n/);
  const model = topBlock(lines, 'model');
  const provider = nonEmpty(model?.children.get('provider'));
  return { model: nonEmpty(model?.value) ?? nonEmpty(model?.children.get('default')), providers: provider ? [provider] : [], servers: readHermesServers(lines) };
}

// ---------------------------------------------------------------------------
// What the UI sees

const SECRET_ARG = /(authorization|bearer|token|api[-_]?key|secret|password|passwd)\s*[:=]|^(sk-|ghp_|github_pat_|xox[abp]-|AIza)/i;
const SECRET_FLAG = /^(--?header|-H|--token|--api[-_]?key|--key|--secret|--password|--auth)$/i;

/** Values that look like credentials are covered before anything leaves the host. */
export function coverSecrets(args: readonly string[]): string[] {
  return args.map((arg, index) => SECRET_FLAG.test(args[index - 1] ?? '') || SECRET_ARG.test(arg) ? '••••' : coverUrl(arg));
}
export function coverUrl(url: string): string {
  return url.replace(/([?&][^=&#]*(?:key|token|secret|auth|sig|password)[^=&#]*=)[^&#]+/gi, '$1••••').replace(/(\/\/)[^/@:\s]+:[^/@\s]+@/, '$1••••@');
}

/** The name Syka's own list accepts. */
export function sykaServerName(name: string): string {
  const clean = name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^[^a-z]+/, '').slice(0, 64);
  return !clean || clean === 'syka' ? `mcp-${clean || 'importado'}`.slice(0, 64) : clean;
}

function asSykaServer(server: NativeServer): AgentServer | null {
  if (server.headers || server.env || server.transport === null) return null;
  if (server.transport === 'http') return server.url ? { name: sykaServerName(server.name), enabled: true, url: server.url } : null;
  return server.command ? { name: sykaServerName(server.name), enabled: true, command: server.command, args: server.args } : null;
}

function view(server: NativeServer, syka: ReadonlySet<string>): NativeMcpServer {
  const importable = asSykaServer(server) !== null && (() => { try { validateServers([asSykaServer(server)]); return true; } catch { return false; } })();
  const note = server.headers ? 'Usa cabeceras (credenciales) que la lista de Syka no guarda: agregalo a mano.'
    : server.env ? 'Necesita variables de entorno que la lista de Syka no guarda: agregalo a mano.'
    : !importable ? 'Su forma no es compatible con la lista de Syka.' : undefined;
  return { name: server.name, transport: server.transport, ...(server.url ? { url: coverUrl(server.url) } : {}), ...(server.command ? { command: server.command, args: coverSecrets(server.args) } : {}),
    enabled: server.enabled, importable, ...(note ? { note } : {}), ...(syka.has(sykaServerName(server.name)) ? { inSyka: true } : {}) };
}

// ---------------------------------------------------------------------------
// Where each assistant keeps its files

const variables = (env: Record<string, string>) => Object.fromEntries(Object.entries(env).map(([key, value]) => [key.toUpperCase(), value]));

/** OpenCode's global configuration (honors `OPENCODE_CONFIG` and `XDG_CONFIG_HOME`), most specific first. */
export function opencodeConfigPaths(env: Record<string, string>, home: string): string[] {
  const source = variables(env);
  const xdg = source.XDG_CONFIG_HOME?.trim();
  const folder = join(xdg && isAbsolute(xdg) ? xdg : join(home, '.config'), 'opencode');
  return [...(source.OPENCODE_CONFIG && isAbsolute(source.OPENCODE_CONFIG) ? [source.OPENCODE_CONFIG] : []), join(folder, 'opencode.jsonc'), join(folder, 'opencode.json')];
}
export function opencodeAuthPath(env: Record<string, string>, home: string): string {
  const xdg = variables(env).XDG_DATA_HOME?.trim();
  return join(xdg && isAbsolute(xdg) ? xdg : join(home, '.local', 'share'), 'opencode', 'auth.json');
}

/** Provider names of an auth file (keys only); Hermes keeps them in a credential pool. */
async function authProviders(path: string, hermes: boolean): Promise<string[]> {
  try {
    const auth = record(JSON.parse(await readFile(path, 'utf8')));
    if (!auth) return [];
    if (!hermes) return Object.keys(auth);
    const pool = Object.entries(record(auth.credential_pool) ?? {}).filter(([, entries]) => Array.isArray(entries) && entries.length > 0).map(([name]) => name);
    return [...Object.keys(record(auth.providers) ?? {}), ...pool];
  } catch { return []; }
}

type Located = { file: string | null; parsed: Parsed | null; error?: string; providers: string[] };

async function locate(harness: 'opencode' | 'hermes', env: Record<string, string>): Promise<Located> {
  const home = variables(env).USERPROFILE ?? variables(env).HOME ?? homedir();
  if (harness === 'opencode') {
    const providers = await authProviders(opencodeAuthPath(env, home), false);
    for (const path of opencodeConfigPaths(env, home)) {
      let text: string;
      try { text = await readFile(path, 'utf8'); } catch { continue; }
      try { return { file: path, parsed: parseOpencodeConfig(text), providers }; }
      catch { return { file: path, parsed: null, error: 'El archivo de OpenCode no se pudo leer como JSON con comentarios. No se modificó.', providers }; }
    }
    return { file: null, parsed: null, providers };
  }
  let folder: string | undefined;
  try { folder = await installedHermesHome(env, home); }
  catch { return { file: null, parsed: null, error: 'El perfil activo de Hermes necesita revisión. No se modificó.', providers: [] }; }
  if (!folder) return { file: null, parsed: null, providers: [] };
  const file = join(folder, 'config.yaml');
  const providers = await authProviders(join(folder, 'auth.json'), true);
  try { return { file, parsed: parseHermesConfig(await readFile(file, 'utf8')), providers }; }
  catch { return { file, parsed: null, error: 'No se pudo leer config.yaml de Hermes. No se modificó.', providers }; }
}

export async function readNativeAgentConfig(harness: unknown, env: Record<string, string>, sykaConfig?: string): Promise<NativeAgentConfig> {
  if (harness !== 'opencode' && harness !== 'hermes') throw Error('Solo se lee la configuración de OpenCode y Hermes.');
  const found = await locate(harness, env);
  let syka = new Set<string>();
  try { syka = new Set(configuredServers(sykaConfig).map(server => server.name)); } catch { /* Syka's own list is checked when saving. */ }
  const providers = [...new Set([...(found.parsed?.providers ?? []), ...found.providers])].sort();
  return {
    harness, configFile: found.file,
    ...(found.parsed?.model ? { model: found.parsed.model } : {}),
    ...(found.parsed?.smallModel ? { smallModel: found.parsed.smallModel } : {}),
    providers,
    mcpServers: (found.parsed?.servers ?? []).map(server => view(server, syka)),
    ...(found.error ? { error: found.error } : {}),
  };
}

const writes = new Map<string, Promise<unknown>>();
/** Adds one connector to Syka's list (`agent-settings.json`), keeping every other key of that file. */
export async function importNativeServer(harness: unknown, name: unknown, env: Record<string, string>, sykaConfig: string | undefined): Promise<NativeAgentConfig> {
  if (harness !== 'opencode' && harness !== 'hermes') throw Error('Solo se importa desde OpenCode y Hermes.');
  if (!sykaConfig || !isAbsolute(sykaConfig)) throw Error('La lista de conectores de Syka no está disponible en este host.');
  const server = (await locate(harness, env)).parsed?.servers.find(entry => entry.name === name);
  if (!server) throw Error('Ese conector ya no está en la configuración del asistente.');
  const entry = asSykaServer(server);
  if (!entry) throw Error('Ese conector necesita datos que la lista de Syka no guarda; agregalo a mano.');
  const previous = writes.get(sykaConfig) ?? Promise.resolve();
  const action = previous.catch(() => {}).then(async () => {
    let data: Record<string, unknown> = { version: 1, servers: [] };
    try { data = record(JSON.parse(await readFile(sykaConfig, 'utf8'))) ?? data; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw Error('La lista de conectores de Syka necesita revisión; no se sobrescribió.'); }
    const current = validateServers(data.servers ?? []);
    if (current.some(existing => existing.name === entry.name)) throw Error(`Syka ya tiene un conector llamado «${entry.name}».`);
    const servers = validateServers([...current, entry]);
    await mkdir(dirname(sykaConfig), { recursive: true });
    const temporary = `${sykaConfig}.${randomUUID()}.tmp`;
    try { await writeFile(temporary, JSON.stringify({ ...data, version: data.version ?? 1, servers }, null, 2), { encoding: 'utf8', mode: 0o600 }); await rename(temporary, sykaConfig); }
    finally { await unlink(temporary).catch(() => {}); }
  });
  writes.set(sykaConfig, action);
  try { await action; } finally { if (writes.get(sykaConfig) === action) writes.delete(sykaConfig); }
  return readNativeAgentConfig(harness, env, sykaConfig);
}
