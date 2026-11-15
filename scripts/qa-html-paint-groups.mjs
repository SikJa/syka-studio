// node scripts/qa-html-paint-groups.mjs
// (SYKA_QA_ELECTRON=<path to another electron executable> checks that one instead of the installed one.)
//
// Checks the app's own Electron against the html-in-canvas failures that left `<html>` boxes empty, with no project
// and no window on screen: a hidden Electron draws small DOM fixtures through `drawElementImage` and the script
// counts which coloured layers reached the canvas.
//
// What it guards. Up to Chromium 150 (Electron 43) the paint record of a `<canvas layoutsubtree>` child came from a
// single compositor layer, and a nested group that ended in two or more layers was left out of it: a parent with
// partial opacity, a filter, a mask or a plain 2D `scale` (Chromium gives that one an effect node of its own) whose
// children did not merge, because they sit far apart or because of the LCD text rule. `drawElementImage` did not
// throw: it drew the box without that group, or with nothing but the last layer painted after it. Chromium 151.0.7875
// fixed it (crbug 519251256 and 522872457), so Syka needs Electron 44 or later.
//
// From Chromium 152 there is a different trap, covered by the last case: `backface-visibility: hidden` above such a
// group with a 3D-transformed child crashes the renderer. The editor's canvas must not carry it (see
// apps/web/src/engine/canvas.tsx) and the case below draws the same DOM without it.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const electron = process.env.SYKA_QA_ELECTRON || require('electron');
const port = 9400 + Math.floor(Math.random() * 400);

// Each layer has a colour of its own; `expect` lists the ones that must reach the canvas.
const W = 1280, H = 720;
const root = inner => `<div style="position:absolute;left:0;top:0;overflow:hidden;width:${W}px;height:${H}px"><div style="position:absolute;inset:0;background:#00ff00"></div>${inner}</div>`;
const group = (style, inner) => `<div style="${style}">${inner}</div>`;
const near = '<div style="transform:translateY(0px)"><div style="width:50px;height:50px;background:#ff0000"></div></div>';
const far = '<div style="height:20px;margin-left:100px;width:1000px;background:#800080"></div>';
const after = '<div style="position:absolute;left:400px;top:300px;width:60px;height:60px;background:#ffff00"></div>';
const title = '<div style="transform:translateY(0px)"><div style="margin-left:300px;font:40px Arial;color:#ffa500">Titulo sin fondo</div></div>';
const card = '<div style="transform:translateY(0px)"><div style="margin-left:700px;width:300px;background:#00ffff;font:40px Arial;color:#000">Tarjeta</div></div>';
const cases = [
  { name: 'scale parent, two children far apart', html: root(group('transform:scale(1.04)', near + far) + after), expect: ['ff0000', '800080', 'ffff00', '00ff00'] },
  { name: 'fading parent, child with its own transform', html: root(group('opacity:.999', near + far) + after), expect: ['ff0000', '800080', 'ffff00', '00ff00'] },
  { name: 'filtered parent, child with its own transform', html: root(group('filter:brightness(1)', near + far) + after), expect: ['ff0000', '800080', 'ffff00', '00ff00'] },
  { name: 'masked parent, child with its own transform', html: root(group('mask-image:linear-gradient(#000,#000)', near + far) + after), expect: ['ff0000', '800080', 'ffff00', '00ff00'] },
  { name: 'fading parent, text without background next to a card with text', html: root(group('opacity:.999', title + card + near)), expect: ['00ffff', 'ff0000', '00ff00'] },
  { name: 'group inside a group', html: root(group('opacity:.999', near + group('transform:scale(1.02)', near.replace('ff0000', '0000ff').replace('<div style="transform:translateY(0px)">', '<div style="transform:translateY(200px)">') + far))), expect: ['ff0000', '0000ff', '800080', '00ff00'] },
  { name: 'scale parent with a 3D child (canvas without backface-visibility)', html: root(group('transform:scale(1.04)', '<div style="transform:rotateX(20deg);width:300px;height:200px;background:#ff0000"></div>' + far)), expect: ['ff0000', '800080', '00ff00'] },
];

const app = mkdtempSync(join(tmpdir(), 'syka-qa-paint-'));
writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'syka-qa-paint', main: 'main.js' }));
writeFileSync(join(app, 'page.html'), '<!doctype html><meta charset="utf-8"><title>syka-qa-paint</title><body style="margin:0">');
writeFileSync(join(app, 'main.js'), `const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('enable-blink-features', 'CanvasDrawElement');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('remote-debugging-port', '${port}');
app.setPath('userData', require('path').join(__dirname, 'data'));
app.whenReady().then(() => new BrowserWindow({ show: false, width: 960, height: 720, focusable: false, skipTaskbar: true, webPreferences: { backgroundThrottling: false } }).loadFile(require('path').join(__dirname, 'page.html')));
app.on('window-all-closed', () => app.quit());`);

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const child = spawn(electron, [app], { env, stdio: 'ignore', windowsHide: true });
const stop = () => {
  try { process.platform === 'win32' ? execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }) : child.kill('SIGKILL'); } catch { /* already gone */ }
  try { rmSync(app, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the folder is in the system temp dir */ }
};

async function connect() {
  for (let attempt = 0; attempt < 80; attempt++) {
    await new Promise(r => setTimeout(r, 250));
    try {
      const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.title === 'syka-qa-paint');
      if (!target) continue;
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
      let id = 0, crashed = false;
      const pending = new Map();
      ws.onmessage = ev => {
        const m = JSON.parse(ev.data);
        if (m.method === 'Inspector.targetCrashed') { crashed = true; for (const p of pending.values()) p.rej(Error('the renderer crashed')); pending.clear(); }
        const p = pending.get(m.id); if (!p) return; pending.delete(m.id);
        m.error ? p.rej(Error(JSON.stringify(m.error))) : p.res(m.result);
      };
      const send = (method, params = {}) => new Promise((res, rej) => { if (crashed) return rej(Error('the renderer crashed')); pending.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
      await send('Inspector.enable');
      return async expression => {
        const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
        return r.result.value;
      };
    } catch { /* not up yet */ }
  }
  throw Error('Electron did not open its debugging port');
}

/** In the page: mounts `html` under a capture-style canvas, waits for its paint and returns the colours drawn. */
const draw = html => `(async () => {
  const canvas = document.createElement('canvas');
  canvas.width = ${W}; canvas.height = ${H};
  // The same placement the capture canvas has in apps/web/src/engine/capture.ts.
  canvas.style.cssText = 'position:fixed;left:0;top:0;z-index:-9999;opacity:0;will-change:opacity;pointer-events:none;';
  document.body.appendChild(canvas);
  canvas.toggleAttribute('layoutsubtree', true);
  const holder = document.createElement('div'); holder.innerHTML = ${JSON.stringify(html)};
  const root = holder.firstElementChild; canvas.appendChild(root);
  await new Promise(res => { const done = () => { canvas.removeEventListener('paint', done); res(); }; canvas.addEventListener('paint', done); setTimeout(done, 3000); canvas.requestPaint(); });
  const ctx = canvas.getContext('2d');
  let error = null;
  try { ctx.drawElementImage(root, 0, 0, ${W}, ${H}); } catch (e) { error = String(e); }
  const data = ctx.getImageData(0, 0, ${W}, ${H}).data, seen = {};
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 250) { const key = (data[i] << 16 | data[i + 1] << 8 | data[i + 2]).toString(16).padStart(6, '0'); seen[key] = (seen[key] ?? 0) + 1; }
  canvas.remove();
  return { error, version: navigator.userAgent.match(/Chrome\\/([\\d.]+)/)?.[1], seen: Object.fromEntries(Object.entries(seen).filter(([, n]) => n > 120)) };
})()`;

let failures = 0;
try {
  const evaluate = await connect();
  assert.equal(await evaluate("'drawElementImage' in CanvasRenderingContext2D.prototype && 'requestPaint' in HTMLCanvasElement.prototype"), true, 'this Electron has no html-in-canvas');
  for (const test of cases) {
    let line;
    try {
      const result = await evaluate(draw(test.html));
      const missing = test.expect.filter(colour => !result.seen[colour]);
      if (result.error) line = `FAIL  ${test.name}: ${result.error}`;
      else if (missing.length) line = `FAIL  ${test.name}: missing layers ${missing.map(c => `#${c}`).join(', ')} (Chromium ${result.version})`;
      else line = `ok    ${test.name}`;
    } catch (error) { line = `FAIL  ${test.name}: ${error.message}`; }
    if (line.startsWith('FAIL')) failures++;
    console.log(line);
  }
  console.log(failures ? `${failures} of ${cases.length} failed: <html> boxes will lose content in this Electron` : `${cases.length} cases drawn whole (Chromium ${await evaluate("navigator.userAgent.match(/Chrome\\/([\\d.]+)/)[1]")})`);
} finally {
  stop();
}
process.exit(failures ? 1 : 0);
