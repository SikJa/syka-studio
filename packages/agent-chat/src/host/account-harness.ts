/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Antigravity with several accounts. The computer's own account keeps going
// through the official CLI (`agy`), which holds one Google account in the OS
// keyring. Every account Syka adds runs the official ACP server
// (`agy_acp_server`) with `GEMINI_HOME` in that account's folder, as Syka Code,
// T3 Code and Orca do. Changing accounts never resumes a native conversation
// under another one: the chat goes on in a new session with its recent history.

import { realpath, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { AcpHarness } from './acp';
import { accountIdentity, type AccountRegistry } from './agent-accounts';
import { signInAntigravityAccount } from './antigravity-account-login';
import { which, type HostEnv } from './env';
import { newItemId, type Harness, type HarnessSession, type OpenOptions } from './harness';
import { profileScope } from './harness-profile';
import { HARNESS_LABELS, type HarnessInfo } from '../protocol';

const file = (path: string) => stat(path).then(value => value.isFile()).catch(() => false);
const ACCOUNT_LOGIN = { id: 'google-account', label: 'Iniciar sesión con Google' };

/** The official ACP server Syka prepared, or the one on PATH. */
export async function findAntigravityServer(profilesRoot: string, env: HostEnv): Promise<string | undefined> {
  const prepared = join(profilesRoot, '..', 'providers', 'antigravity', process.platform === 'win32' ? 'agy_acp_server.exe' : 'agy_acp_server.par');
  const command = await file(prepared) ? prepared : which('agy_acp_server', env);
  if (!command || !isAbsolute(command) || /\.(cmd|bat|ps1)$/i.test(command) || !await file(command)) return undefined;
  return realpath(command);
}

/** The ACP route of one account folder. */
export function antigravityAccountAcp(command: string, dir: string, env: HostEnv): AcpHarness {
  const userHome = env.env.USERPROFILE ?? env.env.HOME ?? homedir();
  return new AcpHarness({ id: 'antigravity', command, profileDir: join(dir, 'syka-profile'), installedSession: { userHome, appData: env.env.APPDATA, localAppData: env.env.LOCALAPPDATA }, extraEnv: { GEMINI_HOME: dir } });
}

/** The first message of a new native session carries the chat's recent history. */
export function withHistory(session: HarnessSession, history: string | undefined): HarnessSession {
  if (!history) return session;
  let pending: string | undefined = history;
  const send: HarnessSession['send'] = (text, ...rest) => {
    const preface = pending;
    pending = undefined;
    return session.send(preface ? `${preface}\n\n${text}` : text, ...rest);
  };
  // The harness's own session stays as it is; getters such as `isClosed` and `resume` keep working.
  return new Proxy(session, {
    get(target, key) {
      if (key === 'send') return send;
      const value: unknown = Reflect.get(target, key, target);
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value;
    },
  });
}

/** Whether a saved ACP cursor came from one of the accounts Syka keeps. */
async function fromAccount(options: OpenOptions, accounts: AccountRegistry): Promise<boolean> {
  const resume = options.resume && 'acp' in options.resume ? options.resume.acp : undefined;
  if (!resume) return false;
  for (const dir of accounts.dirs('antigravity')) if (await profileScope(join(dir, 'syka-profile')).catch(() => '') === resume.profile) return true;
  return false;
}

export type AccountHarnessDeps = {
  signIn?: typeof signInAntigravityAccount;
  findServer?: (env: HostEnv) => Promise<string | undefined>;
  route?: (command: string, dir: string, env: HostEnv) => Harness;
};

export function antigravityWithAccounts(base: Harness, accounts: AccountRegistry, profilesRoot: string, deps: AccountHarnessDeps = {}): Harness {
  const findServer = deps.findServer ?? (env => findAntigravityServer(profilesRoot, env));
  const route = deps.route ?? antigravityAccountAcp;
  const signIn = deps.signIn ?? signInAntigravityAccount;
  let delegate: { key: string; harness: Harness } | undefined;
  const accountRoute = async (env: HostEnv) => {
    const active = accounts.active('antigravity');
    if (!active) return { active: null, harness: undefined, server: undefined };
    const server = await findServer(env);
    if (!server) return { active, harness: undefined, server: undefined };
    const key = `${server}\0${resolve(active.dir)}`;
    if (delegate?.key !== key) delegate = { key, harness: route(server, active.dir, env) };
    return { active, harness: delegate.harness, server };
  };
  return {
    id: 'antigravity',
    async probe(env, signal): Promise<HarnessInfo> {
      const { active, harness } = await accountRoute(env);
      if (!active) return base.probe(env, signal);
      const label = HARNESS_LABELS.antigravity;
      if (!harness) return { id: 'antigravity', label, status: 'not-installed', models: [], detail: `La cuenta «${active.label}» usa el servidor oficial de Antigravity (agy_acp_server), que no está instalado. Usá Conectar Antigravity para prepararlo o volvé a la cuenta del equipo.` };
      if (!accountIdentity('antigravity', active.dir).signedIn) return { id: 'antigravity', label, status: 'signed-out', models: [], authMethods: [ACCOUNT_LOGIN], detail: `Iniciá sesión con Google en la cuenta «${active.label}».` };
      const info = await harness.probe(env, signal);
      return { ...info, authMethods: [ACCOUNT_LOGIN], detail: info.status === 'ready' ? `Cuenta en uso: «${active.label}» (agregada en Syka). Los modelos provienen de su servidor oficial.` : info.detail };
    },
    async authMethods(env, signal) {
      const { active } = await accountRoute(env);
      if (active) return [ACCOUNT_LOGIN];
      return base.authMethods ? base.authMethods(env, signal) : (await base.probe(env, signal)).authMethods ?? [];
    },
    async authenticate(env, methodId, signal, hooks) {
      const { active, server } = await accountRoute(env);
      if (!active) {
        if (!base.authenticate) throw Error('Usá la sesión oficial de Antigravity CLI y después comprobá la conexión.');
        return base.authenticate(env, methodId, signal, hooks);
      }
      if (methodId !== ACCOUNT_LOGIN.id) throw Error('Método de conexión no soportado.');
      if (!server) throw Error('Falta el servidor oficial de Antigravity (agy_acp_server).');
      hooks?.update({ phase: 'waiting', message: `Abriendo el servidor oficial de Antigravity para la cuenta «${active.label}». Tarda hasta un minuto en abrir el navegador; no hace falta volver a tocar.` });
      await signIn({ serverPath: server, home: active.dir, env: env.env, signal,
        onLink: url => hooks?.update({ phase: 'waiting', message: `Iniciá sesión con Google para la cuenta «${active.label}». Si el navegador no se abrió, usá el enlace.`, url }) });
    },
    async open(options) {
      const { active, harness } = await accountRoute(options.env);
      if (active) {
        if (!harness) throw Error(`La cuenta «${active.label}» necesita el servidor oficial de Antigravity. Volvé a conectar Antigravity.`);
        // A CLI cursor belongs to the computer's account: the ACP route opens a new session with the history.
        return harness.open(options);
      }
      if (options.resume && await fromAccount(options, accounts)) {
        const session = await base.open({ ...options, resume: undefined });
        options.emit({ type: 'item.completed', item: { id: newItemId('account-notice'), kind: 'notice', level: 'info', text: 'Este chat venía de otra cuenta de Antigravity. Sigue con la cuenta del equipo en una sesión nueva, con el historial reciente como contexto.' } });
        return withHistory(session, options.previousConversation);
      }
      return base.open(options);
    },
  };
}
