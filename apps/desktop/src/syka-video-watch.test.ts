/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { mainBridge } from "./main-manager";

const storage = vi.hoisted(() => ({ root: "", encrypted: true }));
vi.mock("electron", () => ({
  app: { getPath: () => storage.root, whenReady: () => new Promise(() => {}) },
  safeStorage: {
    isEncryptionAvailable: () => storage.encrypted,
    getSelectedStorageBackend: () => "test-secure-store",
    // Fake encryption only inside this test. Production uses Electron DPAPI.
    encryptString: (value: string) => Buffer.from(value, "utf8").reverse(),
    decryptString: (value: Buffer) => Buffer.from(value).reverse().toString("utf8"),
  },
}));

const { registerVideoWatchSettings } = await import("./syka-video-watch");
const { MAIN_CHANNELS } = await import("./main-channels");

const KEY = "AIza-this-is-a-fake-test-key";
type Handler = (request?: unknown) => unknown | Promise<unknown>;
let call: Handler, access: () => { apiKey?: string; account: boolean }, push: ReturnType<typeof vi.fn<() => void>>;

beforeEach(async () => {
  storage.root = await mkdtemp(join(tmpdir(), "syka-video-watch-"));
  storage.encrypted = true;
  push = vi.fn<() => void>();
  const handlers = new Map<string, Handler>();
  access = registerVideoWatchSettings({ handle: (name: string, handler: Handler) => handlers.set(name, handler) } as unknown as typeof mainBridge, push);
  call = handlers.get(MAIN_CHANNELS.SYKA_VIDEO_WATCH)!;
});
afterEach(async () => { await rm(storage.root, { recursive: true, force: true }); });

describe("video analysis settings", () => {
  it("starts off, with no key and no account", async () => {
    expect(await call({ action: "status" })).toEqual({ secureStorage: true, hasKey: false, account: false });
    expect(access()).toEqual({ apiKey: undefined, account: false });
  });

  it("stores the key encrypted, tells the agent host and never returns it to the page", async () => {
    const status = await call({ action: "set-key", key: ` ${KEY} ` });
    expect(status).toEqual({ secureStorage: true, hasKey: true, account: false });
    expect(JSON.stringify(status)).not.toContain(KEY);
    expect((await readFile(join(storage.root, "providers", "gemini-video.key.encrypted"))).toString("utf8")).not.toContain(KEY);
    expect(access().apiKey).toBe(KEY);
    expect(push).toHaveBeenCalled();
    await call({ action: "set-key", key: "" });
    expect(access().apiKey).toBeUndefined();
  });

  it("rejects a malformed key and refuses to save without secure storage", async () => {
    await expect(call({ action: "set-key", key: "corta" })).rejects.toThrow(/válida/);
    storage.encrypted = false;
    await expect(call({ action: "set-key", key: KEY })).rejects.toThrow(/seguro/);
    expect(access().apiKey).toBeUndefined();
  });

  it("remembers whether the Google account may be used", async () => {
    expect(await call({ action: "account", enabled: true })).toMatchObject({ account: true });
    expect(access().account).toBe(true);
    expect(await call({ action: "account", enabled: false })).toMatchObject({ account: false });
  });
});
