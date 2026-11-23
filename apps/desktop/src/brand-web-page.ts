/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The script Syka runs inside a website's page to read its brand: colours by the area they cover on the first
// screen (buttons and links count more), the fonts of the title and the body, the names and where the logo is.
// Plain JavaScript in a string because it runs in the page, not in Node; it returns the shape of PageRead.

export const READ_PAGE = String.raw`(() => {
  const meta = selector => { const element = document.querySelector(selector); return (element && element.content && element.content.trim()) || undefined; };
  const style = element => element ? getComputedStyle(element) : null;
  const visible = rect => rect.width > 4 && rect.height > 4 && rect.bottom > 0 && rect.top < innerHeight * 1.5 && rect.right > 0 && rect.left < innerWidth;
  const swatches = [];
  const elements = document.querySelectorAll('button, a, header, nav, section, [class*="btn"], [class*="button"], [class*="hero"], [class*="badge"], [class*="cta"], h1, h2, h3, strong, span, div');
  for (const element of Array.from(elements).slice(0, 4000)) {
    const rect = element.getBoundingClientRect();
    if (!visible(rect)) continue;
    const css = getComputedStyle(element);
    if (css.visibility === 'hidden' || css.opacity === '0') continue;
    const area = Math.min(rect.width * rect.height, innerWidth * innerHeight) / (innerWidth * innerHeight);
    const interactive = /^(BUTTON|A)$/.test(element.tagName) || /btn|button|cta/i.test(String(element.className));
    swatches.push({ color: css.backgroundColor, weight: area * (interactive ? 6 : 1) });
    const text = element.firstChild && element.firstChild.nodeType === 3 && element.textContent ? element.textContent.trim() : '';
    if (text) {
      const size = parseFloat(css.fontSize) || 14;
      swatches.push({ color: css.color, weight: (interactive ? 0.02 : 0.004) * (size / 16) * Math.min(1, text.length / 20) });
    }
  }
  const logos = [];
  const marks = document.querySelectorAll('header img, header svg, nav img, nav svg, a[href="/"] img, a[href="/"] svg, [class*="logo" i] img, [class*="logo" i] svg, img[alt*="logo" i], img[src*="logo" i], svg[class*="logo" i], img[class*="logo" i]');
  for (const element of Array.from(marks)) {
    const rect = element.getBoundingClientRect();
    if (!visible(rect) || rect.top > 260 || rect.width < 16 || rect.height < 10 || rect.width > 520) continue;
    const src = element instanceof HTMLImageElement ? (element.currentSrc || element.src) : undefined;
    element.setAttribute('data-syka-logo', String(logos.length));
    logos.push(Object.assign(src ? { src } : {}, { svg: element instanceof SVGSVGElement, rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } }));
    if (logos.length >= 4) break;
  }
  const icons = Array.from(document.querySelectorAll('link[rel~="apple-touch-icon"], link[rel~="icon"]'))
    .map(link => ({ href: link.href, size: Math.max(0, ...((link.sizes && link.sizes.value) || '0').split(/\s+/).map(size => parseInt(size, 10) || 0)) }))
    .filter(icon => /^https?:/.test(icon.href)).sort((a, b) => b.size - a.size);
  const heading = document.querySelector('h1') || document.querySelector('h2');
  const background = [style(document.body), style(document.documentElement)].map(css => css && css.backgroundColor)
    .find(color => color && !/rgba\(0, 0, 0, 0\)|transparent/.test(color));
  return {
    url: location.href, title: document.title,
    siteName: meta('meta[property="og:site_name"]') || meta('meta[name="application-name"]'),
    description: meta('meta[name="description"]') || meta('meta[property="og:description"]'),
    themeColor: meta('meta[name="theme-color"]'), background, text: document.body ? getComputedStyle(document.body).color : undefined,
    swatches, fonts: { titles: heading ? getComputedStyle(heading).fontFamily : undefined, body: document.body ? getComputedStyle(document.body).fontFamily : undefined },
    logos, icons,
  };
})()`;

/**
 * An inline SVG logo as a sharp PNG: a copy with the colours the page gives it written in, drawn on a canvas at
 * `scale` times its size. Resolves to a data URL, or null when the browser cannot draw it.
 */
export const renderSvgLogo = (index: number, scale: number) => String.raw`(async () => {
  const source = document.querySelector('[data-syka-logo="${index}"]');
  if (!(source instanceof SVGSVGElement)) return null;
  const rect = source.getBoundingClientRect();
  const copy = source.cloneNode(true);
  const originals = [source, ...source.querySelectorAll('*')];
  const copies = [copy, ...copy.querySelectorAll('*')];
  originals.forEach((element, at) => {
    const css = getComputedStyle(element), target = copies[at];
    for (const property of ['fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-opacity', 'color']) {
      const value = css.getPropertyValue(property);
      if (value) target.style.setProperty(property, value);
    }
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(rect.width * ${scale}));
  copy.setAttribute('height', String(rect.height * ${scale}));
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  try { await image.decode(); } catch { return null; }
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(rect.width * ${scale}); canvas.height = Math.round(rect.height * ${scale});
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
})()`;
