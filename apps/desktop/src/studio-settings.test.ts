import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, rm, symlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
vi.mock('electron', () => ({ app: { getPath: () => '' } }));
import { measureStorage, measureProjects } from './studio-settings';
const roots: string[] = [];
async function fixture() { const root = await mkdtemp(join(tmpdir(), 'syka-settings-')); roots.push(root); return { root }; }
afterEach(async () => { for (const root of roots.splice(0)) { const absolute = resolve(root); if (!absolute.startsWith(resolve(tmpdir()) + '\\syka-settings-') && !absolute.startsWith(resolve(tmpdir()) + '/syka-settings-')) throw Error('Unsafe test cleanup'); await rm(absolute, { recursive: true, force: true }); } });
describe('studio storage', () => {
  it('measures files without following a directory junction', async () => { const { root } = await fixture(); const area = join(root, 'area'), outside = join(root, 'other'); await mkdir(area); await mkdir(outside); await writeFile(join(area, 'owned.txt'), '12345'); await writeFile(join(outside, 'other.txt'), 'not ours'); await symlink(outside, join(area, 'link'), process.platform === 'win32' ? 'junction' : 'dir'); expect(await measureStorage('Local', area)).toMatchObject({ bytes: 5, files: 1, partial: false }); });
  it('measures every known project once and identifies missing folders', async () => {
    const { root } = await fixture(); const first = join(root, 'first'), second = join(root, 'second');
    await mkdir(first); await mkdir(second); await writeFile(join(first, 'media.mp4'), '12345'); await writeFile(join(second, 'source.tsx'), '123456789');
    const areas = await measureProjects([{ name: 'Uno', path: first }, { name: 'Duplicado', path: first + '/' }, { name: 'Dos', path: second }, { name: 'Desconectado', path: join(root, 'gone') }, { name: 'Relativo', path: 'relative-project' }]);
    expect(areas).toHaveLength(3); expect(areas[0]).toMatchObject({ name: 'Uno', bytes: 5, files: 1 }); expect(areas[1]).toMatchObject({ name: 'Dos', bytes: 9, files: 1 }); expect(areas[2]).toMatchObject({ name: 'Desconectado', unavailable: true });
    expect(areas[0].availableBytes).toBeGreaterThan(0);
  });
});
