// node scripts/import-remocn-gsh.mjs <remocn checkout> motor [--out <dir>]          build isla/gsh-motor.remocn.js
// node scripts/import-remocn-gsh.mjs <remocn checkout> <name> [...] [--out <dir>]   import components that use gsh
// node scripts/import-remocn-gsh.mjs <remocn checkout> --check [section]           report, with gsh allowed
//
// remocn's gsh background (registry/remocn/gsh, MIT, remocn's own WebGL gradient engine) draws into a <canvas>, which
// does not survive inside Syka's <html> box, so import-remocn.mjs rejects the ~135 components that use it. This script
// runs that same importer with one difference: `@/lib/remocn/gsh/*` resolves to Syka's isla/gsh.ts, whose GshGround
// leaves a transparent placeholder and hands the gradient to IslaGsh (isla-gsh.tsx), which draws it natively in a
// <surface> under the box with the engine bundled here as isla/gsh-motor.remocn.js. The importer file itself is not
// edited: it is read, patched in memory and run from a temporary copy, so it keeps every rule and output it has.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const library = join(repo, 'docs/skills/syka-html-motion/blocks/remocn');
const args = process.argv.slice(2);
const outFlag = args.indexOf('--out');
const out = outFlag < 0 ? library : resolve(args[outFlag + 1]);
const source = args[0] && resolve(args[0]);
if (!source || args.length < 2) throw Error('node scripts/import-remocn-gsh.mjs <remocn checkout> motor | <name> [...] | --check [section]  [--out <dir>]');
const gsh = join(source, 'registry/remocn/gsh');
if (!existsSync(join(gsh, 'gsh-ground.tsx'))) throw Error(`${gsh}: no gsh-ground.tsx (not a remocn checkout?)`);
const commit = (() => { try { return execFileSync('git', ['-C', source, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return 'unknown'; } })();

/** The engine: presets, params, the 21 kinds (GLSL) and the WebGL renderer. No React, no Remotion, no clock. */
async function motor() {
  const entry = [
    'import { kindDefaults } from "./gradient-engine/kinds";',
    'import { mergeParams } from "./gradient-engine/params";',
    'import { GSH_PRESETS } from "./presets";',
    'export { GSH_PRESETS };',
    'export { createWebGLRenderer, getWebGL2 } from "./gradient-engine/renderer";',
    '// Same as gshParams in gsh-ground.tsx (which imports React and Remotion, so it is not bundled).',
    'export const gshParams = (preset, params) => {',
    '  const base = preset ? GSH_PRESETS[preset] : {};',
    '  const kind = params?.kind ?? base.kind ?? "mesh";',
    '  return mergeParams(kindDefaults(kind), { ...base, ...params, interaction: { pointer: 0, scroll: 0 } });',
    '};',
  ].join('\n');
  const result = await build({
    stdin: { contents: entry, resolveDir: gsh, loader: 'ts', sourcefile: 'gsh-motor.ts' },
    bundle: true, write: false, format: 'esm', platform: 'browser', target: 'chrome130', charset: 'utf8', legalComments: 'inline', logLevel: 'silent',
    // WGSL twins are for remocn's WebGPU path; Syka draws with WebGL2, so they stay out.
    plugins: [{ name: 'sin-wgsl', setup(b) { b.onResolve({ filter: /\/wgsl\// }, ({ path }) => ({ path, namespace: 'vacio' })); b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: 'export const wgsl = "";', loader: 'js' })); } }],
  });
  const banner = [
    '/*',
    ' * Motor de fondos gsh de remocn (MIT): presets, parámetros, los shaders GLSL y el renderer WebGL2, sin cambios.',
    ` * Origen: https://github.com/Remocn/remocn/tree/${commit}/registry/remocn/gsh`,
    ' * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en la carpeta de arriba.',
    ' * Lo usan isla/gsh.ts (gshParams) e isla-gsh.tsx (dibuja en un <surface>). Generado por scripts/import-remocn-gsh.mjs.',
    ' */',
  ].join('\n');
  mkdirSync(join(out, 'isla'), { recursive: true });
  const file = join(out, 'isla/gsh-motor.remocn.js');
  writeFileSync(file, `${banner}\n${result.outputFiles[0].text}`);
  console.log(`motor  ${file} (${Math.round(result.outputFiles[0].text.length / 1024)} KB)`);
}

/** import-remocn.mjs with gsh resolved to isla/gsh, run from a temporary copy. */
function importer(rest) {
  const original = join(here, 'import-remocn.mjs');
  let code = readFileSync(original, 'utf8');
  const patches = [
    ['const here = dirname(fileURLToPath(import.meta.url));', `const here = ${JSON.stringify(here)};`],
    ["from 'esbuild';", `from ${JSON.stringify(pathToFileURL(createRequire(join(repo, 'package.json')).resolve('esbuild')).href)};`],
    ["if (path.startsWith('@/')) {", "if (/^@\\/lib\\/remocn\\/gsh\\//.test(path)) return { path: './isla/gsh', external: true };\n          if (path.startsWith('@/')) {"],
  ];
  for (const [from, to] of patches) {
    if (!code.includes(from)) throw Error(`import-remocn.mjs changed: cannot find ${JSON.stringify(from)}`);
    code = code.replace(from, to);
  }
  const dir = mkdtempSync(join(tmpdir(), 'syka-remocn-gsh-'));
  const copy = join(dir, 'import-remocn-gsh.run.mjs');
  writeFileSync(copy, code);
  execFileSync(process.execPath, [copy, ...rest], { stdio: 'inherit', cwd: repo });
}

/** The generated wrapper mounts IslaGsh (native gradient under the box) instead of IslaReact. */
function rewrap(name) {
  const js = join(out, `${name}.remocn.js`);
  const tsx = join(out, `${name}.tsx`);
  if (!existsSync(js) || !existsSync(tsx) || !/from "\.\/isla\/gsh"/.test(readFileSync(js, 'utf8'))) return false;
  let text = readFileSync(tsx, 'utf8');
  if (text.includes('<IslaGsh ')) return true;
  text = text
    .replace(/import \{ (IslaReact|MuestraTransicion), type DefRemocn, type IslaProps \} from "\.\/isla-react";/, 'import { type DefRemocn, type IslaProps } from "./isla-react";\nimport { IslaGsh } from "./isla-gsh";')
    .replace(/<(IslaReact|MuestraTransicion) /g, '<IslaGsh ')
    .replace(' y el cuadro lo da el playhead.', ' y el cuadro lo da el playhead.\n * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.');
  writeFileSync(tsx, text);
  return true;
}

if (args[1] === 'motor') {
  await motor();
} else if (args[1] === '--check') {
  importer(args);
} else {
  if (!existsSync(join(out, 'isla/gsh-motor.remocn.js'))) await motor();
  importer(args);
  const names = args.slice(1).filter((a, i, all) => a !== '--out' && all[i - 1] !== '--out');
  for (const name of names) if (rewrap(name)) console.log(`gsh ${name} -> IslaGsh`);
}
