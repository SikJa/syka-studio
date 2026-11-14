// node apps/desktop/installer/make-installer.mjs [--from <app folder>] [--listening <folder>] [--out <folder>]
// Builds Syka-Studio-Setup-<version>.exe: the installer program (native/, Rust + WebView2) with a zip appended to it.
// The zip holds app/ (the folder with "Syka Studio.exe", by default the installed stable copy) and data/tools/listening
// (Syka's listening engine, installed in the person's data folder). The trailer is the zip's length and "SYKAPKG1".
import { spawnSync } from 'node:child_process';
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const from = resolve(option('--from', 'B:/Apps/Programas propios/Syka Studio/Aplicacion'));
const listening = resolve(option('--listening', 'E:/Syka Studio/Datos/tools/listening'));
const out = resolve(option('--out', join(repo, 'apps/desktop/out/installer')));
const run = (command, commandArgs, options = {}) => {
  const result = spawnSync(command, commandArgs, { stdio: 'inherit', shell: false, ...options });
  if (result.status !== 0) throw Error(`${command} ${commandArgs.join(' ')} failed`);
};

if (!existsSync(join(from, 'Syka Studio.exe'))) throw Error(`No encuentro Syka Studio.exe en ${from}`);
const version = JSON.parse(readFileSync(join(from, 'resources/app/package.json'), 'utf8')).version;

console.log('1/4 mascota de la página');
run(process.execPath, [join(here, 'build-ui.mjs')]);

console.log('2/4 programa del instalador');
const cargoHome = process.env.CARGO_HOME ?? 'B:/Herramientas de compilacion/Rust/cargo';
const target = join(repo, '.runtime/syka-setup-target');
run(join(cargoHome, 'bin/cargo.exe'), ['build', '--release'], { cwd: join(here, 'native'), env: { ...process.env, CARGO_HOME: cargoHome, RUSTUP_HOME: process.env.RUSTUP_HOME ?? 'B:/Herramientas de compilacion/Rust/rustup', CARGO_TARGET_DIR: target } });

console.log('3/4 contenido: app y escucha');
const staging = join(repo, '.runtime/syka-setup-staging');
rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
// Packed by syka-pack, with the same zip library the installer reads it with (Windows' tar crashed on the app folder).
const payload = join(staging, 'payload.zip');
const parts = [`app=${from}`];
if (existsSync(join(listening, 'cli.mjs'))) parts.push(`data/tools/listening=${listening}`);
else console.warn(`Sin escucha: no encuentro ${listening}`);
run(join(target, 'release/syka-pack.exe'), [payload, ...parts, '--skip', 'data/tools/listening/cache']);

console.log('4/4 instalador');
mkdirSync(out, { recursive: true });
const setup = join(out, `Syka-Studio-Setup-${version}.exe`);
const writer = createWriteStream(setup);
await pipeline(createReadStream(join(target, 'release/syka-setup.exe')), writer, { end: false });
await pipeline(createReadStream(payload), writer, { end: false });
const trailer = Buffer.alloc(16);
trailer.writeBigUInt64LE(BigInt(statSync(payload).size), 0);
trailer.write('SYKAPKG1', 8, 'ascii');
writer.end(trailer);
await new Promise(done => writer.on('finish', done));
rmSync(staging, { recursive: true, force: true });
console.log(`${setup} (${(statSync(setup).size / 1e9).toFixed(2)} GB)`);
