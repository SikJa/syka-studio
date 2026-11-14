// node scripts/install-listening.mjs <runtime root> [--models] [--models-from <folder>]
//
// Installs Syka's listening engine (packages/listening) under <runtime root>/tools/listening: the engine files, its
// own node_modules (transformers.js and onnxruntime, kept out of the app's install) and, with --models, the three
// models (481 MB, fetched once from Hugging Face). --models-from copies models already on disk instead.
// The agent host finds it there (SYKA_RUNTIME_ROOT) or wherever SYKA_LISTEN_DIR points.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), root = args.find(arg => !arg.startsWith('--') && args[args.indexOf(arg) - 1] !== '--models-from');
if (!root) { console.error('Usage: node scripts/install-listening.mjs <runtime root> [--models] [--models-from <folder>]'); process.exit(1); }
const source = resolve(dirname(fileURLToPath(import.meta.url)), '../packages/listening'), target = resolve(root, 'tools', 'listening');
mkdirSync(target, { recursive: true });
for (const name of readdirSync(source)) {
  if (name === 'runtime-package.json') cpSync(join(source, name), join(target, 'package.json'));
  else if (!name.endsWith('.test.mjs')) cpSync(join(source, name), join(target, name), { recursive: true });
}
const npm = spawnSync('npm install --omit=dev --no-audit --no-fund', { cwd: target, stdio: 'inherit', shell: true });
if (npm.status !== 0) { console.error('npm install failed; the engine files were copied but cannot run yet.'); process.exit(1); }
// What npm installs that the engine never loads: transformers.js bundles the parts of onnxruntime-web it uses into
// its own build, and onnxruntime-node ships native binaries for every system. About 300 of 936 MB (14/11/2026).
const prune = [join(target, 'node_modules', 'onnxruntime-web')];
const binaries = join(target, 'node_modules', 'onnxruntime-node', 'bin');
if (existsSync(binaries)) for (const napi of readdirSync(binaries)) for (const system of readdirSync(join(binaries, napi))) if (system !== process.platform) prune.push(join(binaries, napi, system));
for (const path of prune) rmSync(path, { recursive: true, force: true });
const from = args.includes('--models-from') ? args[args.indexOf('--models-from') + 1] : null;
if (from) cpSync(resolve(from), join(target, 'models'), { recursive: true });
if (args.includes('--models')) {
  const run = spawnSync(process.execPath, [join(target, 'cli.mjs'), 'download'], { cwd: target, env: { ...process.env, SYKA_LISTEN_DOWNLOAD: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  console.log(run.stdout?.toString());
  if (run.status !== 0) process.exit(1);
}
const status = spawnSync(process.execPath, [join(target, 'cli.mjs'), 'status'], { cwd: target });
console.log(`Listening engine installed in ${target}`);
console.log(status.stdout?.toString() || 'status gave no answer');
if (!existsSync(join(target, 'models'))) console.log('No models yet: run again with --models, or with --models-from <folder>.');
