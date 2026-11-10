/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Where the user's binaries are, and the environment they get. A Finder- or
// Dock-launched app inherits launchd's minimal PATH, so the login shell's is
// read once at start and put in front; Windows GUI apps already carry the
// user's PATH. Children never see Electron's own variables.

import { execFile, spawn } from "node:child_process";
import { accessSync, constants, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir, userInfo } from "node:os";
import { delimiter, dirname, isAbsolute, join, resolve } from "node:path";

import type { ChildProcess } from "node:child_process";
import { refreshWindowsPath } from "./windows-path";

export type HostEnv = {
  /** Hydrated environment for children: login-shell PATH, no ELECTRON_* / NODE_OPTIONS. */
  env: Record<string, string>;
  /** Directories searched after PATH. */
  extraDirs: string[];
};

const SHELL_TIMEOUT_MS = 5000;
const IS_WINDOWS = process.platform === "win32";

/** Variables the app's own process carries that a user's CLI must not inherit. */
function stripElectron(env: NodeJS.ProcessEnv): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) continue;
    if (key.startsWith("ELECTRON_") || key === "NODE_OPTIONS" || key === "ORIGINAL_XDG_CURRENT_DESKTOP") continue;
    // Windows environment keys are case insensitive; GUI launchers often
    // supply `Path`, while every resolver below reads `PATH`.
    out[IS_WINDOWS ? key.toUpperCase() : key] = value;
  }
  return out;
}

function candidateShells(): string[] {
  const shells: string[] = [];
  const push = (shell: string | undefined) => {
    if (shell && !shells.includes(shell) && existsSync(shell)) shells.push(shell);
  };
  push(process.env.SHELL);
  try {
    push(userInfo().shell ?? undefined);
  } catch {
    // No passwd entry: the fallbacks below cover it.
  }
  push("/bin/zsh");
  push("/bin/bash");
  return shells;
}

/** The login shell's PATH, or null when no shell answered in time. */
function loginShellPath(shell: string): Promise<string | null> {
  return new Promise((resolvePath) => {
    const child = execFile(
      shell,
      ["-ilc", "printf __S__; printenv PATH; printf __E__"],
      { timeout: SHELL_TIMEOUT_MS, encoding: "utf8", env: process.env, windowsHide: true },
      (error, stdout) => {
        if (error) return resolvePath(null);
        const match = /__S__([\s\S]*?)__E__/.exec(stdout);
        const path = match?.[1]?.trim();
        resolvePath(path ? path : null);
      },
    );
    child.on("error", () => resolvePath(null));
  });
}

export function knownDirs(): string[] {
  const home = homedir();
  if (IS_WINDOWS) {
    const local = process.env.LOCALAPPDATA;
    const dirs = [
      process.env.APPDATA ? join(process.env.APPDATA, "npm") : null,
      local ? join(local, "Programs") : null,
      local ? join(local, "Programs", "OpenAI", "Codex", "bin") : null,
      local ? join(local, "OpenAI", "Codex", "bin") : null,
      local ? join(local, "agy", "bin") : null,
      local ? join(local, "cursor-agent") : null,
      join(home, ".local", "bin"),
      // Where other installers leave their CLIs: winget links, pnpm, bun, scoop and Chocolatey.
      local ? join(local, "Microsoft", "WinGet", "Links") : null,
      local ? join(local, "pnpm") : null,
      join(home, ".bun", "bin"),
      join(home, "scoop", "shims"),
      process.env.ProgramData ? join(process.env.ProgramData, "chocolatey", "bin") : null,
    ];
    return dirs.filter((dir): dir is string => !!dir);
  }
  return [join(home, ".local", "bin"), "/opt/homebrew/bin", "/usr/local/bin"];
}

/** Subscription-only children: no API keys, cloud endpoints, inherited plugins or Electron flags. */
export function codexEnvironment(runtimeDir: string, source: Record<string, string>): Record<string, string> {
  const allowed = new Set(["PATH", "PATHEXT", "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "PROGRAMDATA", "ALLUSERSPROFILE", "USERPROFILE", "HOME", "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA", "PROGRAMFILES", "PROGRAMFILES(X86)", "CODEX_HOME", "LANG", "LC_ALL", "SYKA_CODEX_PATH", "DIFFUSION_CODEX_PATH", "SYKA_CLAUDE_PATH", "DIFFUSION_CLAUDE_PATH", "SYKA_ANTIGRAVITY_PATH", "SYKA_GROK_PATH", "SYKA_CURSOR_PATH", "SYKA_OPENCODE_PATH", "SYKA_HERMES_PATH", "SYKA_BROWSER_PATH"]);
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(source)) if (allowed.has(key.toUpperCase())) result[key.toUpperCase()] = value;
  const officialHome = result.CODEX_HOME ?? join(homedir(), ".codex");
  return {
    ...result,
    CODEX_HOME: join(runtimeDir, "profile"),
    SYKA_CODEX_AUTH_FILE: join(officialHome, "auth.json"),
    TEMP: join(runtimeDir, "tmp"), TMP: join(runtimeDir, "tmp"), TMPDIR: join(runtimeDir, "tmp"),
    XDG_CACHE_HOME: join(runtimeDir, "cache"), CODEX_SQLITE_HOME: join(runtimeDir, "isolated-state"),
    SYKA_CODEX_RUNTIME_DIR: runtimeDir, npm_config_cache: join(runtimeDir, "npm-cache"), NO_COLOR: "1",
  };
}

/** The user's personal skills and recetas, shared by every harness. Codex reads
 * them from its isolated CODEX_HOME; Claude, ACP and Antigravity reach the same
 * folder through the editor bridge, so a receta saved in one engine is found by all. */
export function personalSkillsDir(env: Record<string, string | undefined>): string | undefined {
  if (env.SYKA_CODEX_RUNTIME_DIR) return join(env.SYKA_CODEX_RUNTIME_DIR, "profile", "skills");
  return env.CODEX_HOME ? join(env.CODEX_HOME, "skills") : undefined;
}

/** Runs once at host start; probes await it. Never throws. */
export async function hydrateEnv(): Promise<HostEnv> {
  const env = stripElectron(process.env);
  if (!IS_WINDOWS) {
    for (const shell of candidateShells()) {
      const path = await loginShellPath(shell);
      if (path) {
        const current = env.PATH ?? "";
        const merged = [...path.split(delimiter), ...current.split(delimiter)].filter(Boolean);
        env.PATH = [...new Set(merged)].join(delimiter);
        break;
      }
    }
    if (!env.PATH) env.PATH = "/usr/bin:/bin:/usr/sbin:/sbin";
  } else {
    await refreshWindowsPath(env);
  }
  return { env, extraDirs: knownDirs() };
}

/** The env without hydration: for tests and for a host that has not finished starting. */
export function inheritedEnv(): HostEnv {
  return { env: stripElectron(process.env), extraDirs: knownDirs() };
}

function isExecutable(path: string): boolean {
  try {
    if (!statSync(path).isFile()) return false;
    if (!IS_WINDOWS) accessSync(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * `which`, over the hydrated PATH and then the known install dirs. On Windows
 * the PATHEXT variants are tried, so `claude.cmd` and `codex.exe` are found.
 */
export function which(name: string, host: HostEnv): string | null {
  const dirs = [...(host.env.PATH ?? "").split(delimiter).filter(Boolean), ...host.extraDirs];
  const names = IS_WINDOWS
    ? [...(host.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";").map((ext) => name + ext.toLowerCase()), name]
    : [name];
  // A real `.exe` in any folder wins over a `.cmd`/`.bat` found earlier (as Syka
  // Code's `findAgent` does): loose shims on PATH are often another app's
  // wrappers, and several callers cannot spawn a shim at all.
  const native = IS_WINDOWS ? names.filter((candidate) => /\.(exe|com)$/i.test(candidate)) : [];
  for (const group of native.length ? [native, names.filter((candidate) => !native.includes(candidate))] : [names]) {
    for (const dir of dirs) {
      for (const candidate of group) {
        const path = join(dir, candidate);
        if (isExecutable(path)) return path;
      }
    }
  }
  return null;
}

/**
 * Where a harness binary is: an explicit override (`DIFFUSION_CLAUDE_PATH`,
 * `DIFFUSION_CODEX_PATH`), else `which`.
 */
export function resolveBinary(name: "claude" | "codex", host: HostEnv): string | null {
  const override = host.env[`SYKA_${name.toUpperCase()}_PATH`] ?? host.env[`DIFFUSION_${name.toUpperCase()}_PATH`];
  // An explicit route identifies an installation/account. A broken route
  // must be reported, never replaced by a different binary in PATH.
  if (override !== undefined) return isAbsolute(override) && isExecutable(override) ? override : null;
  const direct = which(name, host);
  if (direct || name !== "codex" || !IS_WINDOWS) return direct;
  // The official desktop app stores CLI builds under Codex/bin/<build id>.
  // Inspect only the immediate build directories of its known bin roots.
  const roots = [...new Set([...host.extraDirs, ...(host.env.PATH ?? "").split(delimiter)])]
    .filter(dir => /[\\/]Codex[\\/]bin[\\/]?$/i.test(dir));
  for (const root of roots) {
    try {
      const builds = readdirSync(root, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && !entry.isSymbolicLink()
          && /^(?:[a-f0-9]{8,64}|(?:rust-v)?\d+\.\d+\.\d+(?:[-.][a-z0-9.-]+)?)$/i.test(entry.name))
        .slice(0, 128)
        .map(entry => ({ path: join(root, entry.name, "codex.exe"), modified: statSync(join(root, entry.name)).mtimeMs }))
        .sort((a, b) => b.modified - a.modified);
      for (const build of builds) if (isExecutable(build.path)) return build.path;
    } catch { /* Missing/inaccessible install root; continue with the others. */ }
  }
  return null;
}

/**
 * An npm `.cmd` shim on Windows cannot be spawned by the Agent SDK (EINVAL);
 * followed to the `cli.js` it wraps, which the SDK runs with node. Anything
 * else — the native `claude.exe`, a POSIX path — is returned as is.
 */
export function resolveClaudeExecutable(path: string): string {
  if (!IS_WINDOWS || !/\.cmd$/i.test(path)) return path;
  const dir = dirname(path);
  const candidates = [
    join(dir, "node_modules", "@anthropic-ai", "claude-code", "cli.js"),
    resolve(dir, "..", "lib", "node_modules", "@anthropic-ai", "claude-code", "cli.js"),
  ];
  for (const candidate of candidates) if (existsSync(candidate)) return candidate;
  // A shim of another shape: read the target out of it.
  try {
    const shim = readFileSync(path, "utf8");
    const match = /"%dp0%\\([^"]+cli\.js)"/i.exec(shim) ?? /"%~dp0\\([^"]+cli\.js)"/i.exec(shim);
    if (match) {
      const target = resolve(dir, match[1]!);
      if (existsSync(target)) return target;
    }
  } catch {
    // Fall through: the SDK's own error will say what went wrong.
  }
  return path;
}

/** Whether spawning `path` needs `shell: true` (Windows `.cmd` / `.bat`). */
export function resolveCodexExecutable(path: string): string {
  if (!IS_WINDOWS || !/\.cmd$/i.test(path)) return path;
  const dir = dirname(path);
  const arch = process.arch === "arm64" ? "arm64" : "x64";
  const triple = process.arch === "arm64" ? "aarch64-pc-windows-msvc" : "x86_64-pc-windows-msvc";
  const candidates = [
    join(dir, "node_modules", "@openai", "codex", "node_modules", "@openai", `codex-win32-${arch}`, "vendor", triple, "bin", "codex.exe"),
    join(dir, "node_modules", "@openai", "codex", "vendor", triple, "bin", "codex.exe"),
    resolve(dir, "..", "lib", "node_modules", "@openai", "codex", "vendor", triple, "bin", "codex.exe"),
  ];
  for (const candidate of candidates) if (isExecutable(candidate)) return candidate;
  return path;
}

/** Whether spawning `path` needs `shell: true` (Windows `.cmd` / `.bat`). */
export function needsShell(path: string): boolean {
  return IS_WINDOWS && /\.(cmd|bat)$/i.test(path);
}

/** Quotes an argument for `shell: true` on Windows. Ours are constant; this keeps them so. */
export function quoteArg(arg: string): string {
  if (!IS_WINDOWS) return arg;
  return /^[\w./:=@\\-]+$/.test(arg) ? arg : `"${arg.replace(/"/g, '\\"')}"`;
}

/**
 * Runs a binary once and returns stdout. Null when it could not run or said
 * nothing; what it printed otherwise, even on a non-zero exit — `claude auth
 * status` exits 1 while it reports being signed out.
 */
export function runOnce(path: string, args: string[], host: HostEnv, timeoutMs = 10_000): Promise<string | null> {
  return new Promise((resolveOutput) => {
    const shell = needsShell(path);
    const child = execFile(
      shell ? `"${path}"` : path,
      shell ? args.map(quoteArg) : args,
      { timeout: timeoutMs, encoding: "utf8", env: host.env, windowsHide: true, shell },
      (error, stdout) => resolveOutput(error && !stdout.trim() ? null : stdout),
    );
    child.on("error", () => resolveOutput(null));
  });
}

/** The version in a `--version` line: "2.1.236 (Claude Code)" → "2.1.236". */
export function parseVersion(output: string | null): string | undefined {
  if (!output) return undefined;
  return /(\d+\.\d+\.\d+)/.exec(output)?.[1];
}

/** Semver-ish compare: negative when `a` is older than `b`. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Ends a child and everything under it. POSIX: SIGTERM, then SIGKILL after
 * 2 s. Windows: `taskkill /T /F`, which is what reaches a tree started with
 * `shell: true`.
 */
export function killTree(child: ChildProcess, graceMs = 2000): Promise<void> {
  return new Promise((done) => {
    if (child.exitCode !== null || child.signalCode !== null || !child.pid) return done();
    const finish = () => {
      clearTimeout(timer);
      done();
    };
    child.once("exit", finish);
    const timer = setTimeout(() => {
      try {
        if (IS_WINDOWS) return;
        child.kill("SIGKILL");
      } catch {
        // Already gone.
      }
      finish();
    }, graceMs);
    try {
      if (IS_WINDOWS) {
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" }).on("error", finish);
      } else {
        child.kill("SIGTERM");
      }
    } catch {
      finish();
    }
  });
}
