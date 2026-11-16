// node scripts/import-remocn.mjs <remocn checkout> <name> [...]        import components
// node scripts/import-remocn.mjs <remocn checkout> --check [section]   only report what would import and why not
//
// Brings remocn components (https://github.com/Remocn/remocn, MIT) into Syka's HTML motion library. They are React
// components written against Remotion's public API. Remotion's runtime has its own licence and never enters Syka:
// each component is bundled with its imports of `remotion`, `@remotion/transitions`, `@remotion/paths` and the
// Google Fonts loaders pointed at Syka's own implementations (docs/skills/syka-html-motion/blocks/remocn/isla), and
// mounts through isla-react.tsx, which redraws the React tree with the frame Syka's playhead gives.
//
// A component is rejected when it imports a name those files do not export, any other `remotion` package, a package
// outside PACKAGES, or when it draws to a <canvas> / WebGL, plays media or reads a wall clock. Each output keeps the
// origin, the commit and the licence notice.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const library = join(repo, 'docs/skills/syka-html-motion/blocks/remocn');
const isla = join(library, 'isla');
const args = process.argv.slice(2);
// --out <dir>: write somewhere else (a test project's bloques/remocn, which already has isla/ and isla-react.tsx).
const outFlag = args.indexOf('--out');
const out = outFlag < 0 ? library : resolve(args.splice(outFlag, 2)[1]);
const source = args[0] && resolve(args[0]);
if (!source || args.length < 2) throw Error('node scripts/import-remocn.mjs <remocn checkout> <name> [...]  |  --check [section]');

/** What stands in for each Remotion module, and the file whose exports say what is covered. */
const SHIMS = { remotion: 'cuadros', '@remotion/transitions': 'transiciones', '@remotion/paths': 'trazos' };
/**
 * Pure-JS packages a component may import. They go inside the bundle (the project installs nothing; react and
 * react-dom come with Syka), resolved from DEPS, and their licence travels next to the block as LICENSE-<package>.txt.
 */
const PACKAGES = ['culori', 'lucide-react', 'date-fns', 'class-variance-authority', 'clsx', 'tailwind-merge', '@remotion/captions'];
const DEPS = resolve(process.env.REMOCN_DEPS ?? join(here, '../../references/remocn-deps/node_modules'));
/** The registries this importer reads: same shape (shadcn registry of Remotion components), both MIT. */
const SOURCES = [
  { id: 'snapcn', registries: ['snap-cn', 'snap-cn-ui'], repo: 'https://github.com/shadcn-labs/snapcn', holder: 'Sri Nath (snap-cn)' },
  { id: 'remocn', registries: ['remocn', 'remocn-ui', 'remocn-icons', 'remocn-templates'], repo: 'https://github.com/Remocn/remocn', holder: 'Remocn' },
];
const SOURCE = SOURCES.find(candidate => existsSync(join(source, 'registry', candidate.registries[0])));
if (!SOURCE) throw Error('not a checkout this importer knows (remocn or snapcn)');
const REGISTRIES = SOURCE.registries;
/** Hard stops, checked on every source file that ends up in the bundle. */
const BANNED = [
  [/<canvas\b|getContext\(\s*["'`](webgl|webgpu)|WebGL2?RenderingContext|navigator\.gpu/, 'draws to a <canvas> or WebGL (not allowed inside <html>)'],
  [/requestAnimationFrame|setTimeout\(|setInterval\(/, 'uses a timer'],
  [/Date\.now\(|performance\.now\(|new Date\(\s*\)/, 'reads the wall clock'],
  [/Math\.random\(/, 'uses Math.random'],
  [/\bfetch\(|XMLHttpRequest|import\(/, 'loads remote code or data'],
];
/**
 * Checked on the compiled bundle, not on the sources: there a media element is a real `jsx("video", …)` call, while
 * `<iframe` inside a string or a lucide icon named `Video` are not. Remotion's own media components (Video,
 * OffthreadVideo, Audio…) are not in the shim, so the coverage check already rejects them.
 */
const BANNED_OUTPUT = [
  [/\b(?:jsxs?|jsxDEV|createElement)\(\s*["'](?:video|audio|iframe)["']/, 'plays media'],
];
/** Not a stop, but the block needs work before it looks right. */
const NOTES = [
  [/<(Img|img)\b|staticFile\(/, 'usa imágenes: pasarle rutas de archivos del proyecto'],
  [/backdropFilter|backdrop-filter/, 'usa backdrop-filter'],
  [/mixBlendMode|mix-blend-mode/, 'usa mix-blend-mode'],
];

const walk = dir => readdirSync(dir).flatMap(name => { const path = join(dir, name); return statSync(path).isDirectory() ? (name === '__tests__' ? [] : walk(path)) : [path]; });
const pascal = name => name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
const camel = name => pascal(name).replace(/^./, c => c.toLowerCase());
/** Sources as LF text: a Windows checkout has CRLF. */
/** A package that declares MIT in its package.json but ships no licence file (@remotion/captions): the standard text. */
function declaredMit(pkg) {
  const meta = JSON.parse(readFileSync(join(DEPS, pkg, 'package.json'), 'utf8'));
  if (meta.license !== 'MIT') throw Error(`${pkg} ships no licence file and does not declare MIT`);
  const author = typeof meta.author === 'string' ? meta.author.replace(/\s*<[^>]*>/, '') : meta.author?.name ?? pkg;
  return `${pkg} ${meta.version}: licencia MIT declarada en su package.json (el paquete no trae archivo de licencia).

MIT License

Copyright (c) ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
`;
}

const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const exportsOf = file => [...read(file).matchAll(/^export (?:const|function|class) (\w+)/gm)].map(m => m[1]);
const COVERED = Object.fromEntries(Object.entries(SHIMS).map(([module, file]) => [module, new Set(exportsOf(join(isla, `${file}.ts`)))]));
const { familiaDeSyka, INCLUIDAS: INCLUDED } = await import(pathToFileURL(join(isla, 'fuentes.ts')).href);
const MEASURED = (() => { try { return JSON.parse(read(join(source, 'registry/__measured__.json'))).components ?? {}; } catch { return {}; } })();
const commit = (() => { try { return execFileSync('git', ['-C', source, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return 'unknown'; } })();

// The registry: every item, and where each installed path (`@/components/remocn/x`, `@/lib/…`) really lives.
const items = new Map();
const targets = new Map();
for (const registry of REGISTRIES) {
  const file = join(source, 'registry', registry, 'registry.json');
  if (!existsSync(file)) continue;
  for (const item of JSON.parse(readFileSync(file, 'utf8')).items) {
    if (!items.has(item.name)) items.set(item.name, { ...item, registry });
    for (const f of item.files ?? []) if (f.target) targets.set(f.target.replace(/\.tsx?$/, ''), join(source, 'registry', registry, f.path));
  }
}

// The docs pages: section, description and the use / avoid notes the agent chooses by.
const docs = new Map();
const docsDir = join(source, 'content/docs');
for (const file of walk(docsDir).filter(f => f.endsWith('.mdx'))) {
  const front = read(file).match(/^---\n([\s\S]*?)\n---/)?.[1];
  const component = front?.match(/^component:\s*(\S+)/m)?.[1] ?? [file.split(sep).at(-1).replace(/\.mdx$/, '')].find(name => front && items.has(name));
  if (!component) continue;
  const field = key => front.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
  const list = key => [...(front.match(new RegExp(`^${key}:\\n((?:\\s+-.*\\n?)+)`, 'm'))?.[1] ?? '').matchAll(/-\s*"?(.*?)"?\s*$/gm)].map(m => m[1]);
  docs.set(component, { section: relative(docsDir, file).split(sep)[0], title: field('title'), description: field('description'), vibe: field('vibe'), length: field('length'), use: list('useWhen'), avoid: list('avoidWhen') });
}

const fontLoader = name => `import { cargarFuente } from "./isla/fuentes";\nexport const loadFont = (estilo, opciones) => cargarFuente(${JSON.stringify(name)}, estilo, opciones);\nexport const loadVariableFont = loadFont;\nexport const fontFamily = loadFont().fontFamily;\n`;

/** Bundles one component; throws with the reason when it cannot run in Syka. */
async function bundle(name) {
  const item = items.get(name);
  if (!item) throw Error('not in the registry');
  // The component's own file: index.tsx or <name>.tsx. Some items list a data file first (workflow-console: content.ts).
  const files = item.files ?? [];
  const main = files.find(f => new RegExp(`(^|/)(index|${name})\\.tsx$`).test(f.path)) ?? files.find(f => /\.tsx$/.test(f.path)) ?? files[0];
  const entry = join(source, 'registry', item.registry, main.path);
  const fonts = new Set();
  const packages = new Set();
  const problems = new Set();
  let gsh = false;

  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'chrome130',
    jsx: 'automatic',
    charset: 'utf8',
    legalComments: 'inline',
    metafile: true,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [DEPS],
    plugins: [{
      name: 'syka-remocn',
      setup(b) {
        b.onResolve({ filter: /.*/ }, ({ path, namespace, kind }) => {
          if (kind === 'entry-point') return undefined;
          if (namespace === 'fuente') return { path, external: true };
          if (SHIMS[path]) return { path: `./isla/${SHIMS[path]}`, external: true };
          const font = path.match(/^@remotion\/google-fonts\/(\w+)$/)?.[1];
          if (font) { fonts.add(font); return { path: font, namespace: 'fuente' }; }
          if (/^@?remotion(\/|$)/.test(path) && !PACKAGES.includes(path)) { problems.add(`imports ${path}, which Syka's shim does not cover`); return { path, external: true }; }
          if (/^react(-dom)?(\/|$)/.test(path)) return { path, external: true };
          if (/\.css$/.test(path)) return { path, namespace: 'vacio' };
          // remocn's gsh gradient (WebGL) is drawn natively by IslaGsh under the box: the component gets isla/gsh.ts.
          if (/^@\/lib\/remocn\/gsh\//.test(path)) { gsh = true; return { path: './isla/gsh', external: true }; }
          if (path.startsWith('@/')) {
            const base = path.slice(2).replace(/^registry\/([\w-]+)\//, (_, r) => `\0${r}/`);
            // Not a registry file: the checkout's own lib/ (same repo, same licence), e.g. snapcn's cn() in lib/utils.
            const own = /^lib\//.test(base) ? join(source, base) : undefined;
            const real = base.startsWith('\0') ? join(source, 'registry', base.slice(1)) : (targets.get(base) ?? targets.get(`${base}/index`) ?? own);
            const file = real && [real, `${real}.tsx`, `${real}.ts`, join(real, 'index.tsx'), join(real, 'index.ts')].find(f => existsSync(f) && statSync(f).isFile());
            if (!file) { problems.add(`imports ${path}, which is not a registry file`); return { path, external: true }; }
            return { path: file };
          }
          if (path.startsWith('.')) return undefined;
          const pkg = path.startsWith('@') ? path.split('/').slice(0, 2).join('/') : path.split('/')[0];
          if (PACKAGES.includes(pkg)) { packages.add(pkg); return undefined; }
          problems.add(`imports the package ${pkg}`);
          return { path, external: true };
        });
        b.onLoad({ filter: /.*/, namespace: 'fuente' }, ({ path }) => ({ contents: fontLoader(path), loader: 'js' }));
        b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: '', loader: 'js' }));
      },
    }],
  });

  // Every source that went in is checked: names taken from the shims, and what Syka's rasterizer or clock forbids.
  const sources = Object.keys(result.metafile.inputs).filter(p => !/^(fuente|vacio):/.test(p)).map(p => resolve(p));
  const notes = new Set();
  for (const file of sources) {
    // The allowed packages are trusted libraries, not animation code: the clock and timer rules are for components.
    if (file.startsWith(DEPS + sep) || file.includes(`${sep}node_modules${sep}`)) continue;
    const text = read(file);
    for (const m of text.matchAll(/import\s+(type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g)) {
      if (m[1] || !COVERED[m[3]]) continue;
      const names = m[2].replace(/[{}]/g, ' ').split(',').map(s => s.trim()).filter(s => s && !/^type\s/.test(s)).map(s => s.split(/\s+as\s+/)[0].trim());
      for (const n of names) if (!COVERED[m[3]].has(n)) problems.add(`uses ${n} from ${m[3]}, which Syka's shim does not have`);
    }
    for (const [pattern, why] of BANNED) if (pattern.test(text)) problems.add(why);
    for (const [pattern, why] of NOTES) if (pattern.test(text)) notes.add(why);
  }
  for (const [pattern, why] of BANNED_OUTPUT) if (pattern.test(result.outputFiles[0].text)) problems.add(why);
  if (problems.size) throw Error([...problems].join('; '));

  // What the entry exports decides how it mounts: a component, or a transition (a function returning a presentation).
  const own = read(entry);
  const config = [join(dirname(entry), 'config.ts')].filter(existsSync).map(read)[0] ?? '';
  const exported = [...own.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
  const presentation = /TransitionPresentation\b/.test(own) ? [camel(name), ...exported.filter(n => /^[a-z]/.test(n))].find(n => exported.includes(n)) : undefined;
  const component = presentation ? undefined : [config.match(/componentName:\s*"(\w+)"/)?.[1], pascal(name)].find(n => n && exported.includes(n));
  if (!component && !presentation) throw Error(`no export named ${pascal(name)} or ${camel(name)}`);
  const doc = docs.get(name) ?? {};
  const measured = MEASURED[name] ?? {};
  // A transition lasts what its docs say (the value for its timing), not what its demo composition lasts.
  const documented = /^\d+$/.test(doc.length ?? '') ? Number(doc.length) : undefined;
  const settings = await readControls(dirname(entry));
  const frames = (presentation ? documented : undefined) ?? Number(measured.durationInFrames ?? config.match(/durationInFrames:\s*(\d+)/)?.[1] ?? settings.durationInFrames ?? documented ?? NaN);
  const mode = documented === undefined ? doc.length : undefined;
  // remocn's site defines these CSS variables; here they become the families Syka has.
  let code = result.outputFiles[0].text;
  for (const [variable, font] of [['var(--font-geist-sans)', 'Geist'], ['var(--font-geist-mono)', 'GeistMono']]) {
    if (!code.includes(variable)) continue;
    fonts.add(font);
    code = code.replaceAll(variable, familiaDeSyka(font));
  }
  const families = [...new Set([...fonts].map(familiaDeSyka))];
  return {
    code,
    name,
    registry: item.registry,
    kind: component ? 'componente' : 'transicion',
    exportName: component ?? presentation,
    frames: Number.isFinite(frames) ? frames : 120,
    mode,
    fonts: families.filter(f => INCLUDED.has(f)),
    fontMap: Object.fromEntries([...fonts].map(f => [f, familiaDeSyka(f)])),
    packages: [...packages],
    gsh,
    notes: [...notes],
    controls: settings.controls,
    props: [...(own.match(/export (?:interface|type) \w*Props\b[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? '').matchAll(/^\s{2}(\w+)\??:/gm)].map(m => m[1]),
    files: sources.length,
    doc,
  };
}

/**
 * The customizer controls of config.ts (type, default, range, options): what the gallery and the Director offer to
 * change. config.ts is bundled on its own with its imports stubbed, since only the plain `controls` object matters.
 */
async function readControls(dir) {
  const file = join(dir, 'config.ts');
  if (!existsSync(file)) return { controls: {} };
  try {
    const result = await build({
      entryPoints: [file], bundle: true, write: false, format: 'cjs', platform: 'neutral', logLevel: 'silent',
      plugins: [{
        name: 'config-stub',
        setup(b) {
          b.onResolve({ filter: /^@\/lib\/customizer-config$/ }, () => ({ path: 'cfg', namespace: 'cfg' }));
          b.onLoad({ filter: /.*/, namespace: 'cfg' }, () => ({ contents: 'export const FPS = 30, W = 1280, H = 720;', loader: 'js' }));
          // The sample data of the docs (caption-fixture: the transcript the caption components show) is real data,
          // not UI: it is read for real, so the default and the duration that follows from it come out right.
          // caption-speaker keeps its dialogue in its example file: those of the captions are read too (their own
          // imports, React and the component, stay stand-ins: only the data matters).
          b.onResolve({ filter: /^@\/components\/docs\/examples\/(?:[\w-]*fixture|caption-[\w-]+-example)$/ }, args => {
            const file = ['.ts', '.tsx'].map(ext => join(source, `${args.path.slice(2)}${ext}`)).find(existsSync);
            return file ? { path: file } : { path: args.path, external: true };
          });
          b.onResolve({ filter: /^@remotion\/captions$/ }, () => ({ path: 'tipos', namespace: 'vacio' }));
          b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: '', loader: 'js' }));
          b.onResolve({ filter: /.*/ }, args => (args.kind === 'entry-point' ? undefined : { path: args.path, external: true }));
        },
      }],
    });
    // Anything else config.ts imports is a stand-in that tolerates being read, called or used as a number.
    const stub = new Proxy(function () {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : stub), apply: () => stub });
    const module = { exports: {} };
    new Function('require', 'module', 'exports', result.outputFiles[0].text)(() => stub, module, module.exports);
    const config = Object.values(module.exports).find(value => value && typeof value === 'object' && value.controls);
    const controls = {};
    for (const [key, c] of Object.entries(config?.controls ?? {})) {
      if (!c || typeof c !== 'object') continue;
      const options = c.variants ? Object.keys(c.variants) : Array.isArray(c.options) ? c.options.map(o => (typeof o === 'object' ? o.value : o)) : undefined;
      const plain = value => (value === stub || typeof value === 'function' ? undefined : value);
      controls[key] = Object.fromEntries(Object.entries({ type: c.type, default: plain(c.default), min: c.min, max: c.max, step: c.step, options, description: c.description }).filter(([, v]) => v !== undefined));
    }
    // A duration config.ts computes (from the sample transcript, for captions) and the regex on its text cannot read.
    const durationInFrames = Number.isFinite(config?.durationInFrames) && config.durationInFrames > 0 ? config.durationInFrames : undefined;
    return { controls, durationInFrames };
  } catch {
    return { controls: {} };
  }
}

/** The TypeScript type a control's value takes, for the generated wrapper. */
function controlType(c) {
  if (c.options?.length) return c.options.map(o => JSON.stringify(o)).join(' | ');
  if (c.type === 'number' || c.type === 'number-input') return 'number';
  if (c.type === 'boolean') return 'boolean';
  if (c.type === 'remotion-captions') return '{ text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null }[]';
  if (['color', 'text', 'text-content', 'image', 'select'].includes(c.type)) return 'string';
  return 'unknown';
}

function write(b) {
  const origin = `${SOURCE.repo}/tree/${commit}/registry/${b.registry}/${b.name}`;
  const header = [
    `${b.doc.title ?? b.name}: componente de ${SOURCE.id} (MIT) traído a Syka por scripts/import-remocn.mjs.`,
    `Origen: ${origin}`,
    `Copyright (c) 2026 ${SOURCE.holder}. Licencia MIT: ver LICENSE-${SOURCE.id}.txt en esta carpeta.`,
    '',
    'Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),',
    ...(b.gsh ? ['El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.'] : []),
    `las tipografías usan las que trae Syka (${Object.entries(b.fontMap).map(([from, to]) => (from.replace(/\s/g, '') === to.replace(/\s/g, '') ? to : `${from} -> ${to}`)).join(', ') || 'no pide ninguna'}) y el cuadro lo da el playhead.`,
  ];
  const banner = `/*\n${header.map(line => ` * ${line}`.trimEnd()).join('\n')}\n * Archivo generado: para cambiarlo, editá el origen y volvé a importar.\n */`;
  writeFileSync(join(out, `${b.name}.${SOURCE.id}.js`), `${banner}\n${b.code}`);

  const component = pascal(b.name);
  const controlled = Object.entries(b.controls);
  const propsType = controlled.length
    ? [
      '/** Controles de config.ts: valor por defecto y rango de cada uno. */',
      `export type ${component}Props = {`,
      ...controlled.flatMap(([key, c]) => [
        `  /** ${[c.description, c.type === 'remotion-captions' ? 'palabras con startMs y endMs; por defecto, una transcripción de ejemplo en inglés' : c.default !== undefined ? `por defecto ${JSON.stringify(c.default)}` : '', c.min !== undefined ? `de ${c.min} a ${c.max}` : ''].filter(Boolean).join('; ').replace(/\*\//g, '* /')} */`,
        `  ${/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)}?: ${controlType(c)};`,
      ]),
      '  [otra: string]: unknown;',
      '};',
      '',
      '',
    ].join('\n')
    : '';
  const islaProps = controlled.length ? `IslaProps & { props?: ${component}Props }` : 'IslaProps';
  // Data a component needs to draw anything and does not default itself (a transcript): the docs' sample goes in the
  // definition, and the island uses it when the project passes none.
  const data = Object.fromEntries(controlled.filter(([, c]) => c.type === 'remotion-captions' && Array.isArray(c.default)).map(([key, c]) => [key, c.default]));
  const porDefecto = Object.keys(data).length ? `, porDefecto: ${JSON.stringify(data)}` : '';
  // A caption does not place itself: the box is where remocn's docs example puts it (most at the bottom, a tenth in
  // from the edges; word-pop in the centre; the teleprompter centred across the width, since it has none of its own).
  const PLACES = {
    'caption-word-pop': { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    'caption-teleprompter': { position: 'absolute', top: 0, bottom: 0, left: '10%', right: '10%', display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  };
  const place = b.doc.section === 'captions' ? PLACES[b.name] ?? { position: 'absolute', left: '10%', right: '10%', bottom: '10%', display: 'flex', justifyContent: 'center' } : undefined;
  const envoltura = place ? `, envoltura: ${JSON.stringify(place)}` : '';
  const def = `{ name: ${JSON.stringify(b.name)}, tipo: ${JSON.stringify(b.kind)}, ${b.kind === 'componente' ? 'componente' : 'presentacion'}: deRemocn, fps: 30, frames: ${b.frames}, width: 1280, height: 720, fuentes: ${JSON.stringify(b.fonts)}${porDefecto}${envoltura} }`;
  const usage = b.kind === 'componente'
    ? `/** Props del componente (van en \`props\`): ${b.props.join(', ') || 'ninguna'}. */\nexport default function ${component}(props: ${islaProps}) {\n  return <${b.gsh ? 'IslaGsh' : 'IslaReact'} def={${component}Def} {...props} />;\n}\n`
    : `/** La transición sola, entre dos tarjetas de muestra. Para usarla entre escenas: SecuenciaReact con { transicion: ${component}Def }. Props: ${b.props.join(', ') || 'ninguna'}. */\nexport default function ${component}(props: ${islaProps}) {\n  return <${b.gsh ? 'IslaGsh' : 'MuestraTransicion'} def={${component}Def} {...props} />;\n}\n`;
  const imports = b.gsh ? 'type DefRemocn, type IslaProps' : b.kind === 'componente' ? 'IslaReact, type DefRemocn, type IslaProps' : 'MuestraTransicion, type DefRemocn, type IslaProps';
  // A gsh background is drawn natively by IslaGsh (isla-gsh.tsx) in a <surface> under the box, with remocn's engine.
  const gshImport = b.gsh ? 'import { IslaGsh } from "./isla-gsh";\n' : '';
  writeFileSync(join(out, `${b.name}.tsx`), `${banner.replace('Archivo generado', `${b.doc.description ?? ''}\n *\n * Archivo generado`)}\n\nimport { ${imports} } from "./isla-react";\n${gshImport}import { ${b.exportName} as deRemocn } from "./${b.name}.${SOURCE.id}.js";\n\nexport const ${component}Def: DefRemocn = ${def};\n\n${propsType}${usage}`);

  return {
    name: b.name, kind: b.kind, section: b.doc.section, title: b.doc.title, description: b.doc.description, vibe: b.doc.vibe,
    frames: b.frames, seconds: Number((b.frames / 30).toFixed(2)), ...(b.mode ? { mode: b.mode } : {}),
    use: b.doc.use ?? [], avoid: b.doc.avoid ?? [], props: b.props, fonts: b.fontMap, packages: b.packages, gsh: b.gsh || undefined, controls: b.controls, notes: b.notes,
    source: origin, from: SOURCE.id, licence: 'MIT',
  };
}

if (args[1] === '--check') {
  const section = args[2];
  const names = [...docs].filter(([, d]) => !section || d.section === section).map(([name]) => name).sort();
  const why = {};
  const each = {};
  let ok = 0;
  for (const name of names) {
    try { const b = await bundle(name); ok++; each[name] = { section: docs.get(name).section, ok: true, kind: b.kind, gsh: b.gsh, frames: b.frames }; }
    catch (error) {
      for (const reason of error.message.split('; ')) (why[reason] ??= []).push(name);
      each[name] = { section: docs.get(name).section, ok: false, why: error.message };
    }
  }
  // CHECK_OUT=<file>: the same, one entry per component, for scripts that pick what to import.
  if (process.env.CHECK_OUT) writeFileSync(process.env.CHECK_OUT, JSON.stringify(each, null, 1));
  console.log(`${ok}/${names.length} importables${section ? ` en ${section}` : ''}`);
  for (const [reason, list] of Object.entries(why).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(list.length).padStart(4)}  ${reason}  (${list.slice(0, 4).join(', ')}${list.length > 4 ? '…' : ''})`);
} else {
  mkdirSync(out, { recursive: true });
  copyFileSync(join(source, 'LICENSE'), join(out, `LICENSE-${SOURCE.id}.txt`));
  const done = [];
  for (const name of args.slice(1)) {
    try {
      const b = await bundle(name);
      done.push(write(b));
      for (const pkg of b.packages) {
        const licence = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license'].map(f => join(DEPS, pkg, f)).find(existsSync);
        const target = join(out, `LICENSE-${pkg.replace(/[@/]/g, '')}.txt`);
        if (licence) copyFileSync(licence, target);
        else writeFileSync(target, declaredMit(pkg));
      }
      console.log(`ok  ${name}`);
    }
    catch (error) { console.error(`--  ${name}: ${error.message}`); }
  }
  const index = join(out, 'importados.json');
  const previous = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : [];
  const merged = [...previous.filter(p => !done.some(d => d.name === p.name)), ...done].sort((a, b) => a.name.localeCompare(b.name));
  // Windows can hold the index for a moment (an indexer or the editor reading it): a failed write is retried.
  for (let attempt = 1; ; attempt++) {
    try { writeFileSync(index, JSON.stringify(merged, null, 1) + '\n'); break; }
    catch (error) { if (attempt >= 10) throw error; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); }
  }
  console.log(`${done.length}/${args.length - 1} importados; ${merged.length} en ${index}`);
}
