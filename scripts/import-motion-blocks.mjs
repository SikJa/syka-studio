// node scripts/import-motion-blocks.mjs <blocks checkout> [name ...]
// Brings HyperFrames sub-compositions (one HTML file of HTML, CSS and GSAP each) into Syka's HTML motion library as
// components that mount through blocks/externos/bloque-externo.tsx. The source used is usemosio/blocks (MIT), whose
// blocks are ports of remocn (MIT) and of the HyperFrames registry (Apache-2.0); each generated file keeps the block's
// own header (origin and licence text) word for word. Only blocks that load nothing but GSAP core are accepted: no
// images, no other scripts, no wall clock. Their Google Fonts become fonts Syka ships (FONT_MAP).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const out = join(repo, 'docs/skills/syka-html-motion/blocks/externos');
const [source, ...names] = process.argv.slice(2);
if (!source || !names.length) throw Error('node scripts/import-motion-blocks.mjs <blocks checkout> <name> [...]');

/** Google Fonts the blocks ask for, and the font Syka ships that takes their place. */
const FONT_MAP = { Geist: 'Inter', Arimo: 'Inter', Inter: 'Inter', 'JetBrains Mono': 'Source Code Pro', 'Playfair Display': 'Instrument Serif' };
const BANNED = /requestAnimationFrame|setTimeout|setInterval|Date\.now|Math\.random|new Image|<img|fetch\(|XMLHttpRequest|import\(/;

/**
 * Syka's changes to a block's script, applied on import (each find must match once). logo-enter takes the real logos
 * of the video (Sikora: every app or service on screen carries its real logo); its own marks are generic shapes.
 */
const PATCHES = {
  'logo-enter': {
    variables: [{ id: 'logos', type: 'string', role: 'content', description: 'JSON array of {"svg": "<svg>…</svg>", "bg": "#hex"}: the real logos, read from the library (syka_resources kind logos). Their number replaces count.' }],
    script: [[
      'var chips = [];',
      '/* Syka: real logos from the library replace the placeholder marks. */ var given = []; try { given = typeof vars.logos === "string" ? JSON.parse(vars.logos) : Array.isArray(vars.logos) ? vars.logos : []; } catch (e) { given = []; } given = given.filter(function (l) { return l && typeof l.svg === "string" && /^\\s*<svg[\\s>]/i.test(l.svg); }).slice(0, 6); if (given.length) { MARKS = given.map(function (l) { return { bg: str(l.bg, "#ffffff"), svg: l.svg }; }); count = given.length; } var chips = [];',
    ]],
  },
};

const pascal = name => name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');

function convert(name) {
  const file = join(source, 'components', name, `${name}.html`);
  const html = readFileSync(file, 'utf8');
  const header = html.match(/<!--([\s\S]*?)-->/)?.[1]?.trim();
  const id = html.match(/data-composition-id="([^"]+)"/)?.[1];
  const duration = Number(html.match(/data-composition-duration="([^"]+)"/)?.[1]);
  const variables = JSON.parse(html.match(/data-composition-variables='([\s\S]*?)'\s*>/)?.[1] ?? '[]');
  const template = html.match(/<template>([\s\S]*)<\/template>/)?.[1];
  if (!header || id !== name || !Number.isFinite(duration) || !template) throw Error(`${name}: not a sub-composition this importer knows`);

  const scripts = [...template.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)];
  const external = scripts.map(m => m[1]?.match(/src="([^"]+)"/)?.[1]).filter(Boolean);
  // GSAP core and the plugins Syka's motion.tsx registers (bloque-externo.tsx hands them to the block's window).
  const plugin = src => src.match(/\/gsap@[\d.]+\/dist\/(\w+)\.min\.js$/)?.[1];
  if (external.some(src => !['gsap', 'CustomEase', 'SplitText'].includes(plugin(src)))) throw Error(`${name}: loads scripts other than GSAP and its CustomEase/SplitText (${external.join(', ')})`);
  const inline = scripts.filter(m => !m[1]?.includes('src=')).map(m => m[2]);
  if (inline.length !== 1) throw Error(`${name}: expected one inline script, found ${inline.length}`);
  let script = inline[0].trim();
  if (BANNED.test(script) || BANNED.test(template.replace(/<script[\s\S]*?<\/script>/g, ''))) throw Error(`${name}: uses a wall clock, randomness or remote media`);

  const families = [...template.matchAll(/family=([^&:"]+)/g)].map(m => decodeURIComponent(m[1].replace(/\+/g, ' ')));
  const fonts = [...new Set(families.map(family => FONT_MAP[family] ?? (() => { throw Error(`${name}: no Syka font for ${family}`); })()))];
  const swapFonts = text => families.reduce((acc, family) => acc.replaceAll(`"${family}"`, `"${FONT_MAP[family]}"`).replaceAll(`'${family}'`, `'${FONT_MAP[family]}'`), text);

  let css = [...template.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  // Every block styles its own #root; scoped by name, two blocks in one scene keep their own.
  css = swapFonts(css).replace(/#root\b/g, `[data-hf-root="${name}"]`).replace(/\n\s+/g, '\n').trim();
  script = swapFonts(script);
  const patch = PATCHES[name];
  for (const [find, replace] of patch?.script ?? []) {
    if (script.split(find).length !== 2) throw Error(`${name}: patch anchor not found once`);
    script = script.replace(find, replace);
  }
  if (patch?.variables) variables.push(...patch.variables);
  const markup = template
    .replace(/<link[^>]*>/g, '').replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<script(\s[^>]*)?>[\s\S]*?<\/script>/g, '')
    .replace(/\sid="root"/, ` data-hf-root="${name}"`).replace(/\n\s*\n/g, '\n').replace(/\n\s+/g, '\n').trim();
  if (!markup.includes(`data-hf-root="${name}"`)) throw Error(`${name}: no #root element`);

  const vars = variables.map(v => ({ id: v.id, type: v.type, default: v.default, ...(v.options ? { options: v.options.map(o => o.value) } : {}), description: v.description }));
  const component = pascal(name);
  const body = `/*\n * Bloque externo de Syka, generado por scripts/import-motion-blocks.mjs desde usemosio/blocks.\n * Cabecera original del bloque (origen y licencia), sin cambios:\n *\n${header.split('\n').map(line => ` * ${line.replace(/^\s{0,2}/, '')}`.trimEnd()).join('\n')}\n *\n * Cambios de Syka: las tipografías de Google Fonts pasan a las incluidas en Syka (${fonts.join(', ') || 'ninguna'}), su #root\n * queda acotado por nombre y corre en una caja <html> llevada por el playhead (bloque-externo.tsx).${patch ? `\n * Además: ${patch.variables?.map(v => `variable \`${v.id}\``).join(', ')} (ver PATCHES en el importador).` : ''}\n */\n\nimport { BloqueExterno, type BloqueExternoProps } from "./bloque-externo";\n\nexport const ${component}Def = ${JSON.stringify({ name, duration, fonts, css, markup, script })};\n\n/** Variables (props.vars): ${vars.map(v => v.id).join(', ')}. */\nexport default function ${component}(props: BloqueExternoProps) {\n  return <BloqueExterno def={${component}Def} {...props} />;\n}\n`;
  writeFileSync(join(out, `${name}.tsx`), body);
  return { name, duration, fonts, vars, description: html.match(/<!--\s*\n\s*[^\n]+\n\s*\n\s*([^\n]+)/)?.[1]?.trim() ?? '', source: header.match(/https:\/\/github\.com\/[^\s]+/g) ?? [] };
}

mkdirSync(out, { recursive: true });
const done = [];
for (const name of names) {
  try { done.push(convert(name)); console.log(`ok  ${name}`); }
  catch (error) { console.error(`--  ${error.message}`); }
}
const index = join(out, 'importados.json');
const previous = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : [];
const merged = [...previous.filter(p => !done.some(d => d.name === p.name)), ...done].sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(index, JSON.stringify(merged, null, 1) + '\n');
console.log(`${done.length}/${names.length} importados; ${merged.length} en ${index}`);
