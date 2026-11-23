/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Turns what a website shows (its colours by how much area they cover, its fonts, its title) into a brand kit:
// the background and text colours, a main colour and an accent, the fonts of titles and body, and a name.
// No Electron here, so it can be tested on plain samples.

export type Rgb = [number, number, number];
export type WebSample = {
  url: string;
  title: string;
  siteName?: string;
  description?: string;
  themeColor?: string;
  background?: string;
  text?: string;
  /** Colours of buttons, links, headers and blocks, weighted by the area they cover on the first screen. */
  swatches: { color: string; weight: number }[];
  fonts: { titles?: string; body?: string };
};
export type WebBrand = {
  url: string;
  name: string;
  description: string;
  colors: { rol: 'principal' | 'acento' | 'fondo' | 'texto'; hex: string }[];
  fonts: { rol: 'títulos' | 'texto'; family: string }[];
};

const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace',
  '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'roboto', 'helvetica neue', 'helvetica', 'arial', 'noto sans', 'apple color emoji',
  'segoe ui emoji', 'segoe ui symbol', 'noto color emoji', 'emoji', 'math', 'inherit', 'initial']);

/** `rgb(…)`, `rgba(…)` or `#rgb`/`#rrggbb` as numbers; transparent or unreadable colours are null. */
export function parseColor(value: string | undefined): Rgb | null {
  if (!value) return null;
  const text = value.trim().toLowerCase();
  const hex = text.match(/^#([\da-f]{3}|[\da-f]{6})$/);
  if (hex) {
    const digits = hex[1]!.length === 3 ? [...hex[1]!].map(digit => digit + digit).join('') : hex[1]!;
    return [0, 2, 4].map(at => parseInt(digits.slice(at, at + 2), 16)) as Rgb;
  }
  const rgb = text.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (!rgb) return null;
  const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
  if (alpha < 0.6) return null;
  return [rgb[1], rgb[2], rgb[3]].map(part => Math.max(0, Math.min(255, Math.round(parseFloat(part!))))) as Rgb;
}
export const toHex = (color: Rgb) => `#${color.map(part => part.toString(16).padStart(2, '0')).join('')}`.toUpperCase();

function saturationLightness([r, g, b]: Rgb): { s: number; l: number } {
  const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return { s, l };
}
const distance = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The first real family of a CSS font stack, without quotes; generic and system fonts do not count. */
export function firstFamily(stack: string | undefined): string | null {
  for (const part of (stack ?? '').split(',')) {
    const family = part.trim().replace(/^["']|["']$/g, '').trim();
    if (family && !GENERIC.has(family.toLowerCase()) && !family.startsWith('__')) return family;
  }
  return null;
}

/** The brand's name: the site name, else the part of the title that looks like the domain, else its first part. */
export function brandName(sample: Pick<WebSample, 'url' | 'title' | 'siteName'>): string {
  if (sample.siteName?.trim()) return sample.siteName.trim().slice(0, 100);
  const host = new URL(sample.url).hostname.replace(/^www\./, '');
  const root = host.split('.').slice(-2, -1)[0] ?? host;
  const parts = sample.title.split(/\s[|–—·:-]\s/).map(part => part.trim()).filter(Boolean);
  const simple = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, '');
  const match = parts.find(part => simple(part).includes(simple(root)) || simple(root).includes(simple(part)));
  const name = match ?? parts[0] ?? root;
  return (name || root).slice(0, 100);
}

export function pickBrand(sample: WebSample): WebBrand {
  const colors: WebBrand['colors'] = [];
  const background = parseColor(sample.background) ?? [255, 255, 255];
  const text = parseColor(sample.text);
  // Saturated colours, merged when they look the same, ranked by how much of the screen they cover.
  const groups: { color: Rgb; weight: number }[] = [];
  const add = (color: Rgb | null, weight: number) => {
    if (!color || weight <= 0) return;
    const { s, l } = saturationLightness(color);
    if (s < 0.28 || l < 0.12 || l > 0.92) return;
    const near = groups.find(group => distance(group.color, color) < 40);
    if (near) near.weight += weight; else groups.push({ color, weight });
  };
  for (const swatch of sample.swatches) add(parseColor(swatch.color), swatch.weight);
  // The colour the site declares for the browser's bar counts like a large block.
  add(parseColor(sample.themeColor), Math.max(1, ...sample.swatches.map(swatch => swatch.weight)) * 0.6);
  groups.sort((a, b) => b.weight - a.weight);
  const main = groups[0];
  if (main) colors.push({ rol: 'principal', hex: toHex(main.color) });
  const accent = groups.find(group => main && distance(group.color, main.color) > 90);
  if (accent) colors.push({ rol: 'acento', hex: toHex(accent.color) });
  colors.push({ rol: 'fondo', hex: toHex(background) });
  if (text && distance(text, background) > 120) colors.push({ rol: 'texto', hex: toHex(text) });

  const fonts: WebBrand['fonts'] = [];
  const titles = firstFamily(sample.fonts.titles), body = firstFamily(sample.fonts.body);
  if (titles) fonts.push({ rol: 'títulos', family: titles });
  if (body && body !== titles) fonts.push({ rol: 'texto', family: body });
  else if (body && !titles) fonts.push({ rol: 'texto', family: body });

  return { url: sample.url, name: brandName(sample), description: (sample.description ?? '').trim().slice(0, 600), colors, fonts };
}
