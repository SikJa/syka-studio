/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Sign-in of an Antigravity account kept by Syka (ported from Syka Code).
// Its official ACP server runs with `GEMINI_HOME` in the account folder,
// receives `initialize` and `authenticate` with Google's personal login, opens
// the browser and, once Google accepts, leaves `antigravity-acp/acp_token.json`
// in that folder. Syka only reads Google's link from its output, to offer it
// in case the browser did not open; no token goes through Syka.

import { spawn, type ChildProcess } from 'node:child_process';
import { killTree } from './env';

/** «Open the following link to authenticate the ACP server: https://accounts.google.com/…» */
const LOGIN_LINK = /https:\/\/accounts\.google\.com\/\S+/;
const TIMEOUT_MS = 15 * 60_000;

export type AntigravityLoginOptions = {
  serverPath: string;
  /** The account folder, passed as `GEMINI_HOME`. */
  home: string;
  env: Record<string, string>;
  signal?: AbortSignal;
  /** Google's link, in case the browser did not open by itself. */
  onLink?(url: string): void;
  spawn?(command: string, args: readonly string[], env: Record<string, string>): ChildProcess;
  timeoutMs?: number;
};

function parseLine(line: string): { id: unknown; error: string | null } | null {
  try {
    const value = JSON.parse(line) as unknown;
    if (!value || typeof value !== 'object') return null;
    const record = value as { id?: unknown; error?: unknown };
    const error = record.error && typeof record.error === 'object' ? String((record.error as { message?: unknown }).message ?? 'error') : null;
    return { id: record.id, error };
  } catch { return null; }
}

/** Resolves when Google accepted the sign-in; rejects with a message for the person otherwise. */
export function signInAntigravityAccount(options: AntigravityLoginOptions): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const env = { ...options.env, GEMINI_HOME: options.home };
    const child = (options.spawn ?? ((command, args, childEnv) => spawn(command, [...args], { env: childEnv, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], shell: false })))(options.serverPath, [], env);
    let done = false, linked = false, buffer = '';
    const finish = (error: string | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', abort);
      void killTree(child).catch(() => {});
      if (error === null) resolve(); else reject(Error(error));
    };
    const abort = () => finish('Conexión cancelada.');
    const timer = setTimeout(() => finish('Se agotó el tiempo para iniciar sesión con Google. Volvé a intentarlo.'), options.timeoutMs ?? TIMEOUT_MS);
    if (options.signal?.aborted) return abort();
    options.signal?.addEventListener('abort', abort, { once: true });
    const send = (id: number, method: string, params: unknown) => { child.stdin?.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`); };
    child.stdin?.on('error', () => {});
    child.stdout?.on('data', (chunk: Buffer | string) => {
      buffer += chunk.toString();
      let index = buffer.indexOf('\n');
      while (index >= 0) {
        const message = parseLine(buffer.slice(0, index).trim());
        buffer = buffer.slice(index + 1);
        index = buffer.indexOf('\n');
        if (!message) continue;
        if (message.id === 1) {
          if (message.error !== null) finish('El servidor de Antigravity no aceptó la conexión.');
          else send(2, 'authenticate', { methodId: 'oauth-personal' });
        } else if (message.id === 2) finish(message.error === null ? null : 'Google no aceptó el inicio de sesión. Volvé a intentarlo.');
      }
    });
    child.stderr?.on('data', (chunk: Buffer | string) => {
      if (linked) return;
      const url = LOGIN_LINK.exec(chunk.toString())?.[0];
      if (url) { linked = true; options.onLink?.(url); }
    });
    child.once('error', () => finish('No se pudo abrir el servidor de Antigravity.'));
    child.once('exit', () => finish('El servidor de Antigravity se cerró antes de terminar el inicio de sesión.'));
    send(1, 'initialize', { protocolVersion: 1, clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false } });
  });
}
