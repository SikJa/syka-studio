/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Settings › Análisis de video: the Gemini key, encrypted with the system's
// store and never sent back to the page, and whether the person's Google
// account may be used when there is no key. The agent host gets both in
// memory; nothing reaches a child's environment or argv.

import { app, safeStorage } from "electron";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { MAIN_CHANNELS, type SykaVideoWatchStatus } from "./main-channels";
import type { mainBridge } from "./main-manager";

type Access = { apiKey?: string; account: boolean };

function secureStorage(): boolean {
  return safeStorage.isEncryptionAvailable() &&
    (process.platform !== "linux" || safeStorage.getSelectedStorageBackend() !== "basic_text");
}

async function atomicWrite(path: string, value: Uint8Array | string): Promise<void> {
  const tmp = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(tmp, value, { mode: 0o600 });
    await rename(tmp, path);
  } finally { await unlink(tmp).catch(() => {}); }
}

/** Handles the settings channel; returns the current access for each host start. */
export function registerVideoWatchSettings(bridge: typeof mainBridge, push: () => void): () => Access {
  const root = () => join(app.getPath("userData"), "providers");
  const keyFile = () => join(root(), "gemini-video.key.encrypted");
  const configFile = () => join(root(), "video-watch.json");
  let current: Access = { account: false };

  const load = async (): Promise<void> => {
    let apiKey: string | undefined;
    try { if (secureStorage()) apiKey = safeStorage.decryptString(await readFile(keyFile())).trim() || undefined; } catch { /* No key saved. */ }
    let account = false;
    try { account = (JSON.parse(await readFile(configFile(), "utf8")) as { account?: unknown }).account === true; } catch { /* Off until the person turns it on. */ }
    current = { apiKey, account };
  };
  const status = (): SykaVideoWatchStatus => ({ secureStorage: secureStorage(), hasKey: Boolean(current.apiKey), account: current.account });
  const changed = async (): Promise<SykaVideoWatchStatus> => { await load(); push(); return status(); };

  void app.whenReady().then(changed).catch(() => {});
  bridge.handle(MAIN_CHANNELS.SYKA_VIDEO_WATCH, async (request) => {
    if (request?.action === "status") return changed();
    if (request?.action === "account") {
      await mkdir(root(), { recursive: true });
      await atomicWrite(configFile(), JSON.stringify({ account: request.enabled === true }));
      return changed();
    }
    if (request?.action !== "set-key" || typeof request.key !== "string" || request.key.length > 1024) throw new Error("Clave inválida.");
    const key = request.key.trim();
    if (!key) { await unlink(keyFile()).catch(() => {}); return changed(); }
    if (key.length < 20 || /\s/.test(key)) throw new Error("Ingresá una clave válida de Google AI Studio.");
    if (!secureStorage()) throw new Error("El almacenamiento seguro del sistema no está disponible. La clave no se guardó.");
    await mkdir(root(), { recursive: true });
    await atomicWrite(keyFile(), safeStorage.encryptString(key));
    return changed();
  });
  return () => current;
}
