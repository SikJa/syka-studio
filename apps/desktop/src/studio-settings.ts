import { app } from 'electron';
import { lstat, readdir, statfs } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import { MAIN_CHANNELS } from './main-channels';
import type { mainBridge } from './main-manager';
import type { StorageArea, ProjectStorageArea } from './studio-settings-types';
export type { StorageArea, StudioStorage, StudioSettingsRequest, StudioSettingsResult } from './studio-settings-types';

export async function measureStorage(name: string, path: string): Promise<StorageArea> {
  const area: StorageArea = { name, path, bytes: 0, files: 0, partial: false };
  let visited = 0;
  const walk = async (directory: string, depth: number): Promise<void> => {
    if (depth > 10 || visited >= 12_000) { area.partial = true; return; }
    const info = await lstat(directory);
    if (info.isSymbolicLink()) return;
    if (info.isFile()) { area.bytes += info.size; area.files++; return; }
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (++visited > 12_000) { area.partial = true; break; }
      if (entry.isSymbolicLink()) continue;
      try { await walk(join(directory, entry.name), depth + 1); } catch { area.partial = true; }
    }
  };
  try { await walk(path, 0); } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') area.unavailable = true; }
  return area;
}

export async function measureProjects(projects: { name: string; path: string }[]): Promise<ProjectStorageArea[]> {
  const seen = new Set<string>();
  const unique = projects.filter(project => {
    if (typeof project?.path !== 'string' || !isAbsolute(project.path) || typeof project.name !== 'string') return false;
    const path = resolve(project.path), key = process.platform === 'win32' ? path.toLowerCase() : path;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  const areas: ProjectStorageArea[] = new Array(unique.length);
  let next = 0;
  // Bound concurrent walks so a large library doesn't overwhelm the disk.
  await Promise.all(Array.from({ length: Math.min(4, unique.length) }, async () => {
    while (next < unique.length) {
      const index = next++, project = unique[index]!;
      try {
        const info = await lstat(project.path);
        if (!info.isDirectory() || info.isSymbolicLink()) throw Error('Carpeta no disponible');
        const area = await measureStorage(project.name, project.path);
        const availableBytes = await statfs(project.path).then(disk => disk.bsize * disk.bavail).catch(() => undefined);
        areas[index] = { ...area, ...(availableBytes === undefined ? {} : { availableBytes }) };
      } catch { areas[index] = { name: project.name, path: project.path, bytes: 0, files: 0, partial: false, unavailable: true }; }
    }
  }));
  return areas;
}

export function registerStudioSettings(bridge: typeof mainBridge) {
  const runtime = process.env.SYKA_RUNTIME_ROOT || app.getPath('userData');
  bridge.handle(MAIN_CHANNELS.SYKA_STUDIO_SETTINGS, async request => {
    if (request.action !== 'storage') throw Error('Acción de configuración desconocida.');
    const profile = app.getPath('userData');
    const [areas, disk, projects] = await Promise.all([
      Promise.all([
        measureStorage('Borradores y conexiones de Zernio', join(profile, 'providers', 'zernio')),
        measureStorage('Skills personales', join(runtime, 'codex-runtime', 'profile', 'skills')),
        measureStorage('Historial de skills', join(runtime, 'skill-history')),
        measureStorage('Brand kits', join(profile, 'brand-kits')),
        measureStorage('Preferencias del editor', join(profile, 'Local Storage')),
        measureStorage('Datos locales del editor', join(profile, 'IndexedDB')),
      ]),
      statfs(profile).then(info => info.bsize * info.bavail).catch(() => undefined),
      measureProjects(request.projects ?? []),
    ]);
    return { storage: { profile, areas, projects, ...(disk === undefined ? {} : { availableBytes: disk }) } };
  });
}
