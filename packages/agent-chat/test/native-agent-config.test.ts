import { afterEach, describe, expect, it } from 'vitest';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blankJsonc, coverSecrets, coverUrl, importNativeServer, parseHermesConfig, parseOpencodeConfig, readNativeAgentConfig, sykaServerName } from '../src/host/native-agent-config';
import { openCodeHarness } from '../src/host/opencode';
import { AcpHarness } from '../src/host/acp';

const roots: string[] = [];
afterEach(async () => { for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }); });
async function root() { const dir = await mkdtemp(join(tmpdir(), 'syka-native-config-')); roots.push(dir); return dir; }

const OPENCODE = `{
  // mi configuración
  "$schema": "https://opencode.ai/config.json",
  "model": "anthropic/claude-sonnet",
  "small_model": "openai/mini",
  "provider": { "ollama": { "options": { "baseURL": "http://localhost:11434" } } },
  "mcp": {
    "uno": { "type": "remote", "url": "https://uno.test/mcp?api_key=SECRETO&x=//no-comentario" },
    /* el local */
    "dos": { "type": "local", "command": ["npx", "-y", "pkg"], "enabled": false },
    "tres": { "type": "remote", "url": "https://tres.test", "headers": { "Authorization": "Bearer SECRETO" } },
    "Cuatro Env": { "type": "local", "command": ["node", "x.js"], "environment": { "TOKEN": "SECRETO" } },
  },
}
`;

const HERMES = `model:
  base_url: https://openrouter.ai/api/v1
  default: anthropic/claude-opus
  provider: openrouter
fallback_providers: []
mcp_servers:
  scrapling:
    args:
      - mcp
    command: scrapling
    enabled: true
  zernio:
    args:
      - -y
      - mcp-remote@latest
      - https://zernio.test/mcp
      - --header
      - 'Authorization: Bearer SECRETO'
    command: npx
    env:
      NPM_CONFIG_CACHE: x
  remoto:
    url: https://r.test/mcp
    headers:
      url: https://no-es-esta.test
  'con-comillas':
    url: 'https://c.test' # comentario
    enabled: false
_config_version: 50
`;

describe('reading OpenCode', () => {
  it('understands JSONC: model, providers and every connector', () => {
    expect(JSON.parse(blankJsonc('{"a": "//x", /* c */ "b": [1,],}'))).toEqual({ a: '//x', b: [1] });
    const parsed = parseOpencodeConfig(OPENCODE);
    expect(parsed).toMatchObject({ model: 'anthropic/claude-sonnet', smallModel: 'openai/mini', providers: ['ollama'] });
    expect(parsed.servers).toEqual([
      { name: 'uno', transport: 'http', url: 'https://uno.test/mcp?api_key=SECRETO&x=//no-comentario', args: [], enabled: true, headers: false, env: false },
      { name: 'dos', transport: 'stdio', command: 'npx', args: ['-y', 'pkg'], enabled: false, headers: false, env: false },
      { name: 'tres', transport: 'http', url: 'https://tres.test', args: [], enabled: true, headers: true, env: false },
      { name: 'Cuatro Env', transport: 'stdio', command: 'node', args: ['x.js'], enabled: true, headers: false, env: true },
    ]);
    expect(parseOpencodeConfig('{"mcp":{"x":{"type":"remote","url":"https://x.test","disabled":true}}}').servers[0]!.enabled).toBe(false);
    expect(() => parseOpencodeConfig('no es json')).toThrow();
  });
});

describe('reading Hermes', () => {
  it('reads the model block and only the connectors block', () => {
    const parsed = parseHermesConfig(HERMES.replaceAll('\n', '\r\n'));
    expect(parsed).toMatchObject({ model: 'anthropic/claude-opus', providers: ['openrouter'] });
    expect(parsed.servers).toEqual([
      { name: 'scrapling', transport: 'stdio', command: 'scrapling', args: ['mcp'], enabled: true, headers: false, env: false },
      { name: 'zernio', transport: 'stdio', command: 'npx', args: ['-y', 'mcp-remote@latest', 'https://zernio.test/mcp', '--header', 'Authorization: Bearer SECRETO'], enabled: true, headers: false, env: true },
      { name: 'remoto', transport: 'http', url: 'https://r.test/mcp', args: [], enabled: true, headers: true, env: false },
      { name: 'con-comillas', transport: 'http', url: 'https://c.test', args: [], enabled: false, headers: false, env: false },
    ]);
    expect(parseHermesConfig('model: gpt-x\n')).toMatchObject({ model: 'gpt-x', providers: [], servers: [] });
  });
});

describe('what leaves the host', () => {
  it('covers credentials in arguments and URLs', () => {
    expect(coverSecrets(['-y', '--header', 'X-Key: abc', 'Authorization: Bearer x', 'sk-123', 'plain'])).toEqual(['-y', '--header', '••••', '••••', '••••', 'plain']);
    expect(coverUrl('https://a.test/mcp?api_key=abc&x=1&token=t')).toBe('https://a.test/mcp?api_key=••••&x=1&token=••••');
    expect(coverUrl('https://user:pass@a.test/')).toBe('https://••••@a.test/');
    expect(sykaServerName('Cuatro Env')).toBe('cuatro-env');
    expect(sykaServerName('syka')).toBe('mcp-syka');
    expect(sykaServerName('9x')).toBe('x');
  });

  it('reads OpenCode from its own folders and never returns secrets', async () => {
    const home = await root();
    await mkdir(join(home, '.config', 'opencode'), { recursive: true });
    await mkdir(join(home, '.local', 'share', 'opencode'), { recursive: true });
    await writeFile(join(home, '.config', 'opencode', 'opencode.jsonc'), OPENCODE);
    await writeFile(join(home, '.local', 'share', 'opencode', 'auth.json'), JSON.stringify({ anthropic: { type: 'api', key: 'SECRETO' } }));
    const config = await readNativeAgentConfig('opencode', { USERPROFILE: home }, join(home, 'agent-settings.json'));
    expect(JSON.stringify(config)).not.toContain('SECRETO');
    expect(config).toMatchObject({ configFile: join(home, '.config', 'opencode', 'opencode.jsonc'), model: 'anthropic/claude-sonnet', providers: ['anthropic', 'ollama'] });
    expect(config.mcpServers.map(server => [server.name, server.importable])).toEqual([['uno', true], ['dos', true], ['tres', false], ['Cuatro Env', false]]);
    expect(config.mcpServers[2]!.note).toMatch(/cabeceras/);
    await expect(readNativeAgentConfig('claude', {})).rejects.toThrow(/OpenCode y Hermes/);
  });

  it('follows Hermes\' active profile and lists its credential pool by name only', async () => {
    const home = await root(), hermes = join(home, 'hermes');
    await mkdir(join(hermes, 'profiles', 'trabajo'), { recursive: true });
    await writeFile(join(hermes, 'active_profile'), 'trabajo');
    await writeFile(join(hermes, 'config.yaml'), 'model: no-esta\n');
    await writeFile(join(hermes, 'profiles', 'trabajo', 'config.yaml'), HERMES);
    await writeFile(join(hermes, 'profiles', 'trabajo', 'auth.json'), JSON.stringify({ providers: { nous: {} }, credential_pool: { anthropic: [{ key: 'SECRETO' }], vacio: [] } }));
    const config = await readNativeAgentConfig('hermes', { USERPROFILE: home, HERMES_HOME: hermes });
    expect(JSON.stringify(config)).not.toContain('SECRETO');
    expect(config).toMatchObject({ model: 'anthropic/claude-opus', providers: ['anthropic', 'nous', 'openrouter'] });
    expect(config.configFile?.endsWith(join('trabajo', 'config.yaml'))).toBe(true);
    expect(config.mcpServers.find(server => server.name === 'zernio')).toMatchObject({ importable: false, args: ['-y', 'mcp-remote@latest', 'https://zernio.test/mcp', '--header', '••••'] });
  });

  it('adds a connector to Syka\'s list keeping the rest of the file, once', async () => {
    const home = await root(), hermes = join(home, 'hermes'), syka = join(home, 'agent-settings.json');
    await mkdir(hermes, { recursive: true });
    await writeFile(join(hermes, 'config.yaml'), HERMES);
    await writeFile(syka, JSON.stringify({ version: 1, servers: [{ name: 'propio', enabled: true, url: 'https://p.test' }], other: 'kept' }));
    const env = { USERPROFILE: home, HERMES_HOME: hermes };
    const after = await importNativeServer('hermes', 'scrapling', env, syka);
    expect(JSON.parse(await readFile(syka, 'utf8'))).toEqual({ version: 1, other: 'kept', servers: [{ name: 'propio', enabled: true, url: 'https://p.test' }, { name: 'scrapling', enabled: true, command: 'scrapling', args: ['mcp'] }] });
    expect(after.mcpServers.find(server => server.name === 'scrapling')?.inSyka).toBe(true);
    await expect(importNativeServer('hermes', 'scrapling', env, syka)).rejects.toThrow(/ya tiene/);
    await expect(importNativeServer('hermes', 'zernio', env, syka)).rejects.toThrow(/a mano/);
    await expect(importNativeServer('hermes', 'nada', env, syka)).rejects.toThrow(/ya no está/);
    await writeFile(syka, '{roto');
    await expect(importNativeServer('hermes', 'con-comillas', env, syka)).rejects.toThrow(/revisión/);
  });
});

describe('accounts reach the official programs', () => {
  const agent = fileURLToPath(new URL('./fixtures/account-env-agent.mjs', import.meta.url));
  const envOf = (label: string) => JSON.parse(label) as { home: string | null; data: string | null; gemini: string | null };
  const hostEnv = () => ({ env: { PATH: process.env.PATH ?? '', SYSTEMROOT: process.env.SYSTEMROOT ?? '', USERPROFILE: process.env.USERPROFILE ?? '' }, extraDirs: [] });

  it('OpenCode runs with the whole profile inside the account folder', async () => {
    const dir = await root(), account = join(dir, 'account');
    const harness = openCodeHarness(join(dir, 'profiles'), { command: process.execPath, args: [agent, 'acp'] }, () => ({ label: 'Trabajo', dir: account }));
    const info = await harness.probe(hostEnv(), new AbortController().signal);
    expect(info.status).toBe('ready');
    expect(info.detail).toContain('«Trabajo»');
    expect(envOf(info.models[0]!.label)).toMatchObject({ home: account, data: join(account, 'data') });
  });

  it('an Antigravity account folder reaches its server as GEMINI_HOME', async () => {
    const dir = await root();
    const harness = new AcpHarness({ id: 'antigravity', command: process.execPath, args: [agent], profileDir: join(dir, 'acc', 'syka-profile'), installedSession: { userHome: dir }, extraEnv: { GEMINI_HOME: join(dir, 'acc') } });
    const info = await harness.probe(hostEnv(), new AbortController().signal);
    expect(envOf(info.models[0]!.label)).toMatchObject({ gemini: join(dir, 'acc'), home: dir });
  });
});
