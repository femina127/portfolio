// The 404 page: show the path that was asked for, the real timings of this
// very request (Navigation Timing), and the closest route that does exist.
// Every value is written with textContent, never as HTML.

import { $, $$, reducedMotion } from './dom.js';

const PROTO = { h2: 'HTTP/2', h3: 'HTTP/3', 'http/1.1': 'HTTP/1.1', 'http/1.0': 'HTTP/1.0' };

/** Edit distance, for "did you mean". */
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

const norm = (p) => p.toLowerCase().replace(/\/index\.html?$/, '').replace(/^\/+|\/+$/g, '');

/** The route whose keys are nearest the requested path, if any is near enough. */
function closest(path, routes) {
  const want = norm(path);
  const last = want.split('/').pop();
  if (!want) return null;
  let best = null;
  routes.forEach((li) => {
    li.dataset.keys.split(' ').forEach((key) => {
      const tail = key.split('/').pop();
      const d = Math.min(distance(want, key), distance(last, tail));
      // "/sch" → school-erp, "/servify-demo" → servify, "/projects/codexp/x" → codexp.
      const prefix = (last.length >= 3 && tail.startsWith(last)) || (tail.length >= 4 && last.startsWith(tail)) || want.startsWith(`${key}/`);
      const near = d <= Math.max(1, Math.floor(tail.length / 4));
      const ok = near || prefix;
      // A typo match beats a prefix match; between prefixes, the longer key wins.
      const score = near ? d : 5 - key.length / 100;
      if (ok && (!best || score < best.score)) best = { li, score };
    });
  });
  return best?.li || null;
}

/** "/a/very/long/path…" stays readable on one line. */
const shorten = (p, max = 42) => (p.length > max ? `${p.slice(0, max - 13)}…${p.slice(-12)}` : p);

function timings() {
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  if (!nav) return null;
  const ms = (a, b) => Math.max(0, b - a);
  const tlsStart = nav.secureConnectionStart > 0 ? nav.secureConnectionStart : 0;
  const phases = {
    dns: [nav.domainLookupStart, ms(nav.domainLookupStart, nav.domainLookupEnd)],
    tcp: [nav.connectStart, ms(nav.connectStart, tlsStart || nav.connectEnd)],
    tls: [tlsStart || nav.connectEnd, tlsStart ? ms(tlsStart, nav.connectEnd) : 0],
    route: [nav.requestStart, ms(nav.requestStart, nav.responseStart)],
  };
  return { phases, start: nav.startTime, end: nav.responseStart, hop: nav.nextHopProtocol, secure: tlsStart > 0 };
}

function fillTrace(root) {
  const t = timings();
  if (!t) return;
  const span = Math.max(1, t.end - t.start);
  const fmt = (v) => (v < 1 ? (v === 0 ? '0 ms' : '<1 ms') : `${Math.round(v)} ms`);
  $$('[data-nf-ph]', root).forEach((li) => {
    const k = li.dataset.nfPh;
    const [at, dur] = t.phases[k];
    const out = $('[data-nf-ms]', li);
    // A reused connection skips dns/tcp/tls: say so instead of "0 ms".
    if (k !== 'route' && dur === 0) {
      out.textContent = k === 'tls' && !t.secure && location.protocol !== 'https:' ? 'local' : 'reused';
    } else out.textContent = fmt(dur);
    const x = Math.min(96, Math.max(0, ((at - t.start) / span) * 100));
    li.style.setProperty('--x', `${x}%`);
    li.style.setProperty('--w', `${Math.max(3, Math.min(100 - x, (dur / span) * 100))}%`);
  });
  const total = $('[data-nf-total]', root);
  if (total) total.textContent = `${Math.round(span)} ms`;
  if (t.hop) {
    $$('[data-nf-hop]', root).forEach((el) => { el.textContent = t.hop; });
    if (PROTO[t.hop]) $$('[data-nf-proto]', root).forEach((el) => { el.textContent = PROTO[t.hop]; });
  }
}

function suggest(root, path) {
  const routes = $$('[data-nf-route]', root);
  const match = closest(path, routes);
  if (!match) return;
  const route = match.dataset.nfRoute;
  match.classList.add('is-match');
  const box = $('[data-nf-suggest]', root);
  const link = $('[data-nf-suggest-link]', root);
  link.href = route;
  $('[data-nf-suggest-path]', root).textContent = route;
  $('[data-nf-suggest-label]', root).textContent = $('b', match)?.textContent || '';
  if (/\.pdf$/.test(route)) link.setAttribute('download', '');
  box.hidden = false;
  const tryEl = $('[data-nf-try]', root);
  if (tryEl) tryEl.textContent = route;
}

export function initNotFound() {
  const root = $('[data-nf]');
  if (!root) return;

  let path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) { /* keep it encoded */ }
  $$('[data-nf-path]', root).forEach((el) => {
    el.textContent = shorten(path);
    el.title = path;
  });
  const report = $('a[href^="mailto:"]', root.querySelector('.nf-foot') || root);
  if (report) report.href += `?subject=${encodeURIComponent(`Broken link: ${path}`)}`;

  suggest(root, path);
  fillTrace(root);

  // The trace plays in once (CSS); "Replay" runs it again.
  const run = () => {
    root.classList.remove('is-run');
    void root.offsetWidth;
    root.classList.add('is-run');
  };
  if (reducedMotion.matches) root.classList.add('is-run', 'is-still');
  else requestAnimationFrame(() => requestAnimationFrame(run));
  $('[data-nf-replay]', root)?.addEventListener('click', run);
}
