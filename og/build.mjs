// Builds the link-preview image, public/og-image.jpg (1200×630), from og/card.html
// with headless Chrome. No dependencies.
//
//   npm run og
//
// After changing the image, bump the ?v= on og:image and twitter:image in
// index.html so apps that cached the old preview fetch the new one.
// Chrome is found at its macOS path; set CHROME=/path/to/chrome to use another one.

import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { stats } from '../src/content/profile.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const OUT = join(ROOT, 'public', 'og-image.jpg');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1200;
const H = 630;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const proof = stats.map((s) => `<li><b>${esc(s.value)}</b><span>${esc(s.label)}</span></li>`).join('');
// Written next to card.html so its relative font URLs resolve.
const page = join(HERE, '.card.build.html');
writeFileSync(page, readFileSync(join(HERE, 'card.html'), 'utf8').replace('<!--proof-->', proof));

const work = mkdtempSync(join(tmpdir(), 'og-'));
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, 'profile')}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

let ws;
try {
  for (let i = 0; i < 60 && !ws; i++) {
    try {
      const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page');
      if (t) ws = new WebSocket(t.webSocketDebuggerUrl);
    } catch { await sleep(150); }
  }
  if (!ws) throw new Error(`Chrome did not start (looked for it at ${CHROME}).`);
  await new Promise((r, j) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', j, { once: true }); });
  let id = 0;
  const pending = new Map();
  const events = new Map();
  ws.addEventListener('message', ({ data }) => {
    const m = JSON.parse(data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method && events.has(m.method)) events.get(m.method)();
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const n = ++id;
    pending.set(n, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const loaded = new Promise((r) => events.set('Page.loadEventFired', r));
  await send('Page.navigate', { url: pathToFileURL(page).href });
  await loaded;
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  const { result } = await send('Runtime.evaluate', { expression: 'document.body.scrollHeight', returnByValue: true });
  if (result.value > H) console.warn(`  ! The card is ${result.value}px tall: its content is cut off at ${H}px.`);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  writeFileSync(OUT, Buffer.from(data, 'base64'));
  console.log(`  ✓ public/og-image.jpg (${W}×${H})`);
} finally {
  ws?.close();
  chrome.kill();
  await sleep(200);
  rmSync(work, { recursive: true, force: true });
  rmSync(page, { force: true });
}
