import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, rename, rm, lstat, realpath, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { childPath, installTool } from './toolchain.mjs';
import { rebaseGraphifyConfig, managedGraphifyPython, GRAPHIFY_PYTHON_VERSION } from './graphify-paths.mjs';

export const GRAPHIFY_VERSION = '0.9.76';
export const GRAPHIFY_UV = Object.freeze({ id: 'uv', names: ['uv'], version: '0.11.28', format: 'zip',
  url: 'https://github.com/astral-sh/uv/releases/download/0.11.28/uv-x86_64-pc-windows-msvc.zip',
  sha256: '0a23463216d09c6a72ff80ef5dc5a795f07dc1575cb84d24596c2f124a441b7b',
  prefix: '', files: ['uv.exe'], license: 'MIT OR Apache-2.0' });
const execute = promisify(execFile);
const running = new Map();
const pythonIn = dir => join(dir, process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const probe = `from importlib.metadata import version; import graphify.extract, graphify.build, graphify.cluster; assert version('graphifyy') == '${GRAPHIFY_VERSION}'`;
async function healthy(dir, env, log = () => {}) {
  try {
    await execute(pythonIn(dir), ['-c', probe], { env, timeout: 60_000, windowsHide: true });
    await execute(join(dir, process.platform === 'win32' ? 'Scripts/graphify.exe' : 'bin/graphify'), ['--help'], { env, timeout: 20_000, windowsHide: true });
    return true;
  } catch (error) { log(`Comprobación de Graphify: ${String(error.stderr || error.message).slice(0, 600)}`); return false; }
}
/** Only called for an explicitly configured source-code index, never video projects. */
export function ensureGraphifyRuntime(root, log = () => {}) {
  root = resolve(root);
  if (running.has(root)) return running.get(root);
  const task = prepare(root, log).finally(() => running.delete(root));
  running.set(root, task);
  return task;
}
async function prepare(root, log) {
  const runtime = join(root, '.runtime'), destination = join(runtime, 'graphify');
  const configPath = join(destination, 'pyvenv.cfg');
  const config = await readFile(configPath, 'utf8').catch(error => { if (error.code !== 'ENOENT') throw error; return ''; });
  const rebased = process.platform === 'win32' ? rebaseGraphifyConfig(config, runtime) : config;
  // Existing environments must work before they can be considered installed.
  if (config === rebased && await healthy(destination, process.env)) return pythonIn(destination);
  if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('Graphify requiere reparar su entorno Python local en esta plataforma.');
  await mkdir(runtime, { recursive: true });
  const physicalRuntime = await realpath(runtime);
  if ((await lstat(runtime)).isSymbolicLink()) throw Error('La carpeta runtime de Graphify está redirigida.');
  const lock = childPath(runtime, 'graphify-setup.lock');
  try { await mkdir(lock); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const owner = await readFile(join(lock, 'owner.json'), 'utf8').then(JSON.parse).catch(() => null);
    let alive = true;
    if (owner?.pid) try { process.kill(owner.pid, 0); } catch (error) { alive = error.code !== 'ESRCH'; }
    if (!alive) {
      // Preserve stale lock evidence and let the next attempt repair the runtime.
      await rename(lock, childPath(runtime, `graphify-setup.stale-${randomUUID()}`));
    }
    throw Error('La preparación de Graphify ya está en curso; se reintentará en un minuto.');
  }
  await writeFile(join(lock, 'owner.json'), JSON.stringify({ pid: process.pid }));
  const stage = childPath(runtime, `graphify-stage-${randomUUID()}`);
  const backup = childPath(runtime, `graphify-previous-${randomUUID()}`);
  const env = { ...process.env, UV_PYTHON_INSTALL_DIR: join(runtime, 'python'), UV_CACHE_DIR: join(runtime, 'uv-cache'),
    UV_NO_CONFIG: '1', UV_NO_PROGRESS: '1', PYTHONUTF8: '1' };
  let backedUp = false, promoted = false;
  try {
    if (config !== rebased) {
      // A copied runtime can be repaired offline, even if the old drive still exists.
      const base = managedGraphifyPython(runtime);
      const info = await lstat(base).catch(() => null);
      if (info?.isFile() && !info.isSymbolicLink() && !(await lstat(destination)).isSymbolicLink()) {
        const version = await execute(base, ['--version'], { env, windowsHide: true, timeout: 10_000 });
        if (version.stdout.trim() === `Python ${GRAPHIFY_PYTHON_VERSION}`) {
          await writeFile(join(destination, `pyvenv.cfg.before-relocation-${randomUUID()}`), config);
          const temp = join(destination, `pyvenv.cfg-${randomUUID()}.tmp`);
          await writeFile(temp, rebased);
          await rename(temp, configPath);
          log('Rutas de Graphify adaptadas a la ubicación actual, sin descargar dependencias.');
        }
      }
    }
    if (await healthy(destination, env)) return pythonIn(destination);
    log('Preparando Graphify y Python locales…');
    await installTool(runtime, GRAPHIFY_UV);
    const uv = join(runtime, 'uv', 'uv.exe');
    await execute(uv, ['venv', '--relocatable', '--managed-python', '--python', GRAPHIFY_PYTHON_VERSION, stage], { env, timeout: 300_000, windowsHide: true });
    await execute(uv, ['pip', 'install', '--python', pythonIn(stage), '--index-url', 'https://pypi.org/simple', `graphifyy==${GRAPHIFY_VERSION}`], { env, timeout: 300_000, maxBuffer: 1024 * 1024, windowsHide: true });
    if (!await healthy(stage, env, log)) throw Error('El entorno nuevo de Graphify no pasó la comprobación.');
    if (await realpath(runtime) !== physicalRuntime) throw Error('La carpeta runtime cambió durante la instalación.');
    const current = await lstat(destination).catch(error => { if (error.code !== 'ENOENT') throw error; return null; });
    if (current?.isSymbolicLink()) throw Error('El entorno de Graphify está redirigido.');
    if (current) { await rename(destination, backup); backedUp = true; }
    await rename(stage, destination); promoted = true;
    if (!await healthy(destination, env, log)) throw Error('Graphify no funciona desde su ruta definitiva.');
    log('Graphify listo; se conserva el entorno anterior para recuperación.');
    return pythonIn(destination);
  } catch (error) {
    if (promoted) await rename(destination, stage);
    if (backedUp) await rename(backup, destination);
    throw error;
  } finally {
    // No project/index data is removed; failed stages and previous installs remain recoverable.
    await rm(lock, { recursive: true, force: true });
  }
}

// The memory vault's graph (packages/agent-chat/src/memoria/grafo.ts) only needs Graphify's Markdown path: no
// grammars, numpy or rapidfuzz. A slim relocatable venv in the app's tools folder, each wheel pinned by its PyPI
// sha256 (Windows x64, CPython 3.12), about 5 MB to download; the managed Python is the one Herramientas locales uses.
export const GRAPHIFY_MEMORIA_PACKAGES = Object.freeze([
  ['graphifyy', GRAPHIFY_VERSION, '68e09bc159628c4cc0d62ce76786993037266b74f3dbce3a40f498ed7cd9f129'],
  ['networkx', '3.7', 'e3fd2c13a7814cee3746340d8d7f8598a67f16a58bf47fb7f8793fab6efca1b0'],
  ['tree-sitter', '0.25.2', '6d0302550bbe4620a5dc7649517c4409d74ef18558276ce758419cf09e578897'],
  ['pyyaml', '6.0.4', '131d11bd9b60d705a6388366d77ed67850995a4d2be85fe149785a257c17e531'],
].map(entry => Object.freeze(entry)));
const memoriaProbe = `from importlib.metadata import version; import yaml, networkx, graphify.extract, graphify.build, graphify.cluster; assert version('graphifyy') == '${GRAPHIFY_VERSION}'`;
const preparingMemoria = new Map();
async function memoriaHealthy(dir, env, log = () => {}) {
  try {
    await execute(pythonIn(dir), ['-I', '-X', 'utf8', '-c', memoriaProbe], { env, timeout: 60_000, windowsHide: true });
    return true;
  } catch (error) { log(`Comprobación de Graphify (memoria): ${String(error.stderr || error.message).slice(0, 600)}`); return false; }
}
/** Graphify for the person's memory vault, in `<toolsRoot>/graphify-memoria`; returns its Python. */
export function ensureGraphifyMemoriaRuntime(toolsRoot, log = () => {}) {
  toolsRoot = resolve(toolsRoot);
  if (preparingMemoria.has(toolsRoot)) return preparingMemoria.get(toolsRoot);
  const task = prepareMemoria(toolsRoot, log).finally(() => preparingMemoria.delete(toolsRoot));
  preparingMemoria.set(toolsRoot, task);
  return task;
}
async function prepareMemoria(toolsRoot, log) {
  const destination = childPath(toolsRoot, 'graphify-memoria'), configPath = join(destination, 'pyvenv.cfg');
  const env = { ...process.env, UV_PYTHON_INSTALL_DIR: join(toolsRoot, 'python'), UV_CACHE_DIR: join(toolsRoot, 'uv-cache'),
    UV_NO_CONFIG: '1', UV_NO_PROGRESS: '1', PYTHONUTF8: '1' };
  const config = await readFile(configPath, 'utf8').catch(error => { if (error.code !== 'ENOENT') throw error; return ''; });
  const rebased = process.platform === 'win32' ? rebaseGraphifyConfig(config, toolsRoot) : config;
  if (config && config === rebased && await memoriaHealthy(destination, env)) return pythonIn(destination);
  if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('El grafo de la memoria (Graphify) por ahora requiere Windows x64.');
  await mkdir(toolsRoot, { recursive: true });
  if ((await lstat(toolsRoot)).isSymbolicLink()) throw Error('La carpeta de herramientas está redirigida.');
  const physical = await realpath(toolsRoot);
  const lock = childPath(toolsRoot, 'graphify-memoria-setup.lock');
  try { await mkdir(lock); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const owner = await readFile(join(lock, 'owner.json'), 'utf8').then(JSON.parse).catch(() => null);
    let alive = !!owner?.pid || Date.now() - (await lstat(lock)).mtimeMs < 600_000;
    if (owner?.pid) try { process.kill(owner.pid, 0); } catch (error) { alive = error.code !== 'ESRCH'; }
    if (!alive) await rename(lock, childPath(toolsRoot, `graphify-memoria-setup.stale-${randomUUID()}`));
    throw Error('La preparación de Graphify (memoria) ya está en curso; se reintentará más tarde.');
  }
  await writeFile(join(lock, 'owner.json'), JSON.stringify({ pid: process.pid }));
  const stage = childPath(toolsRoot, `graphify-memoria-stage-${randomUUID()}`);
  const backup = childPath(toolsRoot, `graphify-memoria-previous-${randomUUID()}`);
  const base = managedGraphifyPython(toolsRoot);
  let backedUp = false, promoted = false;
  try {
    if (config && config !== rebased && (await lstat(base).catch(() => null))?.isFile() && !(await lstat(destination)).isSymbolicLink()) {
      // A moved tools folder is repaired offline: only the absolute home of the managed Python changes.
      const temp = join(destination, `pyvenv.cfg-${randomUUID()}.tmp`);
      await writeFile(temp, rebased);
      await rename(temp, configPath);
      if (await memoriaHealthy(destination, env)) { log('Rutas de Graphify (memoria) adaptadas a la ubicación actual.'); return pythonIn(destination); }
    }
    log('Preparando Graphify para la memoria…');
    await installTool(toolsRoot, GRAPHIFY_UV);
    const uv = join(toolsRoot, 'uv', 'uv.exe');
    const version = `import sys; assert sys.version_info[:3] == (${GRAPHIFY_PYTHON_VERSION.split('.').join(', ')})`;
    if (!await execute(base, ['-I', '-c', version], { env, timeout: 10_000, windowsHide: true }).then(() => true, () => false)) {
      // The same install as Herramientas locales (python-tool.mjs): no PATH links, no registry entries.
      await execute(uv, ['python', 'install', '--no-bin', '--no-registry', '--install-dir', join(toolsRoot, 'python'), GRAPHIFY_PYTHON_VERSION],
        { env, timeout: 300_000, maxBuffer: 1024 * 1024, windowsHide: true });
    }
    // The exact version, as ensureGraphifyRuntime does: the venv's home is then the patch folder rebaseGraphifyConfig repairs.
    await execute(uv, ['venv', '--relocatable', '--managed-python', '--python', GRAPHIFY_PYTHON_VERSION, stage],
      { env: { ...env, UV_PYTHON_DOWNLOADS: 'never' }, timeout: 120_000, windowsHide: true });
    const requirements = join(stage, 'syka-requirements.txt');
    await writeFile(requirements, GRAPHIFY_MEMORIA_PACKAGES.map(([name, pinned, sha256]) => `${name}==${pinned} --hash=sha256:${sha256}\n`).join(''));
    await execute(uv, ['pip', 'install', '--python', pythonIn(stage), '--index-url', 'https://pypi.org/simple', '--only-binary', ':all:',
      '--no-deps', '--require-hashes', '-r', requirements], { env: { ...env, UV_PYTHON_DOWNLOADS: 'never' }, timeout: 300_000, maxBuffer: 1024 * 1024, windowsHide: true });
    if (!await memoriaHealthy(stage, env, log)) throw Error('El entorno nuevo de Graphify (memoria) no pasó la comprobación.');
    if (await realpath(toolsRoot) !== physical) throw Error('La carpeta de herramientas cambió durante la instalación.');
    const current = await lstat(destination).catch(error => { if (error.code !== 'ENOENT') throw error; return null; });
    if (current?.isSymbolicLink()) throw Error('El entorno de Graphify (memoria) está redirigido.');
    if (current) { await rename(destination, backup); backedUp = true; }
    await rename(stage, destination); promoted = true;
    if (!await memoriaHealthy(destination, env, log)) throw Error('Graphify (memoria) no funciona desde su ruta definitiva.');
    if (backedUp) { backedUp = false; await rm(backup, { recursive: true, force: true }).catch(() => {}); }
    log('Graphify (memoria) listo.');
    return pythonIn(destination);
  } catch (error) {
    if (promoted) await rename(destination, stage).catch(() => {});
    if (backedUp) await rename(backup, destination).catch(() => {});
    await rm(stage, { recursive: true, force: true }).catch(() => {});
    throw error;
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}
