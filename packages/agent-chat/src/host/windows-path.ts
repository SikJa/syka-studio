/* MPL-2.0. The PATH Windows has now, not the one Syka inherited at sign-in. */
import { execFile } from "node:child_process";
import { delimiter, isAbsolute, join } from "node:path";

const USER_KEY = "HKCU\\Environment";
const MACHINE_KEY = "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment";

/** %USERPROFILE%\bin → C:\Users\…\bin; unknown variables stay as they are. */
export function expandWindowsVariables(value: string, source: Record<string, string | undefined> = process.env): string {
  const upper = Object.fromEntries(Object.entries(source).map(([name, text]) => [name.toUpperCase(), text]));
  return value.replace(/%([^%;]+)%/g, (match, name: string) => upper[name.toUpperCase()] ?? match);
}

/** The Path value in `reg query` output, split into absolute folders. */
export function parseRegistryPath(output: string, source: Record<string, string | undefined> = process.env): string[] {
  const value = /^\s*Path\s+REG_(?:EXPAND_)?SZ\s+(.*)$/im.exec(output)?.[1]?.trim() ?? "";
  return expandWindowsVariables(value, source).split(";").map(dir => dir.trim()).filter(dir => dir !== "" && isAbsolute(dir));
}

function registryPath(key: string): Promise<string[]> {
  return new Promise(resolvePath => {
    const reg = join(process.env.SystemRoot ?? process.env.SYSTEMROOT ?? "C:\\Windows", "System32", "reg.exe");
    execFile(reg, ["query", key, "/v", "Path"], { windowsHide: true, timeout: 5000, encoding: "utf8" }, (error, stdout) => {
      resolvePath(error ? [] : parseRegistryPath(stdout));
    });
  });
}

/** Folders to append so the result is inherited + registry, without repeating any. */
export function mergePath(current: string, fresh: readonly string[]): string {
  const dirs = current.split(delimiter).filter(Boolean);
  const id = (dir: string) => dir.toLowerCase().replace(/[\\/]+$/, "");
  const seen = new Set(dirs.map(id));
  for (const dir of fresh) {
    if (seen.has(id(dir))) continue;
    seen.add(id(dir));
    dirs.push(dir);
  }
  return dirs.join(delimiter);
}

/**
 * Syka inherits the PATH Windows had when the user signed in: a CLI installed
 * later (OpenCode, Claude, Hermes…) is missing from it until the next sign-in.
 * The current user and machine PATH are read from the registry and appended.
 */
export async function refreshWindowsPath(env: Record<string, string>): Promise<void> {
  const fresh = [...await registryPath(USER_KEY), ...await registryPath(MACHINE_KEY)];
  if (!fresh.length) return;
  const key = Object.keys(env).find(name => name.toUpperCase() === "PATH") ?? "Path";
  env[key] = mergePath(env[key] ?? "", fresh);
}

/** The registry PATH right now: a CLI installed while Syka is open is found on the next check. */
export async function currentWindowsPathDirs(): Promise<string[]> {
  if (process.platform !== "win32") return [];
  return [...await registryPath(USER_KEY), ...await registryPath(MACHINE_KEY)];
}
