// Builds the résumé PDFs from resume/resume.html with headless Chrome. No dependencies.
//
//   npm run resume
//
//   public/Femina-Suma-Resume.pdf   the website's copy: no phone number (published)
//   Femina Suma Full Stack.pdf      the private copy with the phone number, built only
//                                   when resume/private.json exists (both are git-ignored):
//                                   { "phone": { "display": "+91-…", "href": "tel:+91…" } }
//
// Chrome is found at its macOS path; set CHROME=/path/to/chrome to use another one.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MAX_PAGES = 2;

const PHONE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="#121212"/></svg>';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Prints an HTML string to a PDF buffer through the DevTools protocol. */
async function printPdf(html) {
  const work = mkdtempSync(join(tmpdir(), 'resume-'));
  const file = join(work, 'resume.html');
  writeFileSync(file, html);
  const port = 9600 + Math.floor(Math.random() * 300);
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${join(work, 'profile')}`,
    '--no-first-run', '--no-default-browser-check', 'about:blank',
  ], { stdio: 'ignore' });
  let ws;
  try {
    for (let i = 0; i < 60 && !ws; i++) {
      try {
        const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
        if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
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
    const loaded = new Promise((r) => events.set('Page.loadEventFired', r));
    await send('Page.navigate', { url: pathToFileURL(file).href });
    await loaded;
    await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
    const { data } = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
    return Buffer.from(data, 'base64');
  } finally {
    ws?.close();
    chrome.kill();
    await sleep(200);
    rmSync(work, { recursive: true, force: true });
  }
}

const pageCount = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) || []).length;

async function build(label, html, out) {
  const pdf = await printPdf(html);
  writeFileSync(out, pdf);
  const pages = pageCount(pdf);
  const warn = pages > MAX_PAGES ? `  ⚠ runs to ${pages} pages, trim it back to ${MAX_PAGES}` : '';
  console.log(`  ${label.padEnd(8)} ${out.replace(ROOT + '/', '')} (${pages} page${pages === 1 ? '' : 's'})${warn}`);
}

const source = readFileSync(join(HERE, 'resume.html'), 'utf8');
if (!source.includes('<!--phone-->')) throw new Error('resume.html lost its <!--phone--> marker.');

console.log('Building the résumé:');
await build('public', source.replace('<!--phone-->', ''), join(ROOT, 'public', 'Femina-Suma-Resume.pdf'));

const privateFile = join(HERE, 'private.json');
if (existsSync(privateFile)) {
  const { phone } = JSON.parse(readFileSync(privateFile, 'utf8'));
  const tag = `<a href="${esc(phone.href)}">${PHONE_ICON}${esc(phone.display)}</a>`;
  await build('private', source.replace('<!--phone-->', tag), join(ROOT, 'Femina Suma Full Stack.pdf'));
} else {
  console.log('  private  skipped: add resume/private.json to build the copy with your phone number');
}
