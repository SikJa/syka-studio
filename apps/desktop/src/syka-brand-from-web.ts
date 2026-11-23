/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Reads a brand from a website: Syka opens the page in a hidden window of its own (no cookies of the person, no
// permissions, no downloads, no pop-ups), looks at what the first screen shows and takes the logo. Everything stays
// on this computer; the only request is to the site the person typed.

import { BrowserWindow, session } from 'electron';
import { pickBrand, type WebBrand, type WebSample } from './brand-web-pick';
import { validateAsset } from './syka-brand-kit-store';
import { READ_PAGE, renderSvgLogo } from './brand-web-page';

export type WebBrandRead = WebBrand & { logo?: { name: string; data: Buffer }; icon?: { name: string; data: Buffer } };
type Candidate = { src?: string; svg?: boolean; rect: { x: number; y: number; width: number; height: number } };
type PageRead = WebSample & { logos: Candidate[]; icons: { href: string; size: number }[] };

const PARTITION = 'syka-brand-web';
const LOAD_TIMEOUT = 25_000;
const MAX_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/svg+xml': '.svg' };

/** Downloads an image of the site and keeps it only if Syka's asset rules accept it. */
async function download(fetcher: typeof fetch, href: string, name: string): Promise<{ name: string; data: Buffer } | null> {
  try {
    const response = await fetcher(href, { redirect: 'follow' });
    if (!response.ok) return null;
    const extension = EXTENSIONS[(response.headers.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase()];
    if (!extension || Number(response.headers.get('content-length') ?? 0) > MAX_BYTES) return null;
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length > MAX_BYTES) return null;
    validateAsset(`${name}${extension}`, data);
    return { name: `${name}${extension}`, data };
  } catch { return null; }
}

/** The address as typed, made a website address: «marca.com» becomes https://marca.com. */
export function webAddress(raw: string): URL {
  const text = raw.trim();
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { throw new Error('Esa dirección no parece una web.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.hostname.includes('.')) throw new Error('Usá la dirección de una web, sin usuario ni contraseña.');
  return url;
}

export async function readBrandFromWeb(raw: string): Promise<WebBrandRead> {
  const url = webAddress(raw);
  const web = session.fromPartition(PARTITION, { cache: false });
  web.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
  web.setPermissionCheckHandler(() => false);
  web.removeAllListeners('will-download');
  web.on('will-download', event => event.preventDefault());
  const window = new BrowserWindow({ show: false, width: 1440, height: 900, paintWhenInitiallyHidden: true,
    webPreferences: { partition: PARTITION, sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
  window.webContents.setAudioMuted(true);
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  try {
    let timer: NodeJS.Timeout | undefined;
    await Promise.race([
      window.loadURL(url.href).catch(error => { if (!/^https?:/.test(window.webContents.getURL())) throw error; }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('La web tardó demasiado en cargar.')), LOAD_TIMEOUT); }),
    ]).catch(error => {
      if (!/^https?:/.test(window.webContents.getURL())) throw new Error(`No se pudo abrir ${url.hostname}: ${(error as Error).message}`);
    }).finally(() => clearTimeout(timer));
    // Web fonts and late scripts settle before reading.
    await window.webContents.executeJavaScript('document.fonts ? document.fonts.ready.then(() => true) : true', true).catch(() => true);
    await new Promise(resolve => setTimeout(resolve, 1200));
    const page = await window.webContents.executeJavaScript(READ_PAGE, true) as PageRead;
    const brand = pickBrand(page);
    const fetcher = web.fetch.bind(web) as typeof fetch;
    let logo: WebBrandRead['logo'];
    for (const [index, candidate] of page.logos.entries()) {
      if (candidate.src && /^https?:/.test(candidate.src)) logo = await download(fetcher, candidate.src, 'logo') ?? undefined;
      if (logo) break;
      // An inline SVG is drawn again, four times larger, with the colours the page gives it.
      if (candidate.svg) {
        const url = await window.webContents.executeJavaScript(renderSvgLogo(index, 4), true).catch(() => null) as string | null;
        const data = url?.startsWith('data:image/png;base64,') ? Buffer.from(url.slice(url.indexOf(',') + 1), 'base64') : null;
        if (data && data.length > 200) { try { validateAsset('logo.png', data); logo = { name: 'logo.png', data }; break; } catch { /* next way */ } }
      }
      // Last resort (a logo made of CSS, or one the browser will not redraw): a capture of how the page shows it.
      const { x, y, width, height } = candidate.rect;
      const image = await window.webContents.capturePage({ x: Math.max(0, Math.floor(x)), y: Math.max(0, Math.floor(y)), width: Math.ceil(width), height: Math.ceil(height) });
      if (!image.isEmpty()) { logo = { name: 'logo.png', data: image.toPNG() }; break; }
    }
    let icon: WebBrandRead['icon'];
    for (const candidate of page.icons) { icon = await download(fetcher, candidate.href, 'icono') ?? undefined; if (icon) break; }
    return { ...brand, ...(logo ? { logo } : {}), ...(icon ? { icon } : {}) };
  } finally {
    window.destroy();
    await web.clearStorageData().catch(() => undefined);
  }
}
