// The 404 page, served by the host for any path that does not exist.
//
// Concept — the same "Trace" as the rest of the site: a request that went
// through DNS, TCP and TLS and was answered, but matched no route. The
// waterfall shows the real timings of this very request (filled in by
// src/js/notfound.js from the Navigation Timing API), and the route table
// lists every path that does resolve, with a "did you mean" for near misses.
//
// It can be served at any depth (/a/b/c), so every link here is absolute
// (BASE = '/'), and the build rewrites its asset URLs to absolute too.

import { profile } from '../content/profile.js';
import { featured } from '../content/work.js';
import { icons } from './icons.js';
import { esc, list, when } from './util.js';
import { header, tldrDialog } from './parts.js';
import { WORK_ORDER } from './home.js';

const BASE = '/';

export const notFoundHead = () => ({
  title: `404 — Not Found · ${profile.name}`,
  description: `This path does not exist on ${profile.name}’s portfolio. Every route that does is listed here.`,
});

/** Every route that resolves, in reading order. `keys` feed "did you mean". */
function routes() {
  const byId = Object.fromEntries(featured.map((p) => [p.id, p]));
  return [
    { path: '/', label: 'Home', note: 'The whole request, start to finish', keys: ['home', 'index', 'femina-suma', 'about', 'stack', 'experience'] },
    { path: '/#work', label: 'Selected work', note: 'Five case studies on one run', keys: ['work', 'projects', 'portfolio', 'case-studies'] },
    ...WORK_ORDER.map((id) => ({ path: `/projects/${id}/`, label: byId[id].name, note: byId[id].kicker, keys: [`projects/${id}`, id] })),
    { path: '/#contact', label: 'Contact', note: 'Close the connection', keys: ['contact', 'hire', 'email'] },
    ...(profile.resume
      ? [{ path: `/${profile.resume}`, label: 'Résumé', note: 'PDF, two pages', keys: ['resume', 'cv', 'resume.pdf'], download: true }]
      : []),
  ];
}

// The waterfall's phases. Without JavaScript the bars keep these nominal
// spans and no timings are shown; with it, they are measured.
const PHASES = [
  { k: 'dns', label: 'dns', note: 'resolved', x: 0, w: 10 },
  { k: 'tcp', label: 'tcp', note: 'connected', x: 10, w: 16 },
  { k: 'tls', label: 'tls', note: 'TLS 1.3', x: 26, w: 22 },
  { k: 'route', label: 'route', note: 'no match', x: 48, w: 52, bad: true },
];

export function renderNotFound() {
  const year = new Date().getFullYear();
  const rs = routes();
  return `${header({ base: BASE })}
  <main id="main" class="nf" data-nf>
    <section class="nf-hero" aria-labelledby="nf-title">
      <div class="wrap">
        <p class="req mono nf-req"><span class="req-m">GET</span> <span class="req-p nf-path" data-nf-path>/…</span> <span class="req-v" data-nf-proto>HTTP/2</span> <span class="req-tls" title="Served over HTTPS: HTTP/2 on TLS 1.3, with HSTS">${icons.lock(12)}<span>TLS 1.3</span></span></p>
        <h1 class="nf-h" id="nf-title"><span class="nf-code" data-nf-code>404 <em>Not Found</em></span></h1>

        <div class="nf-cols">
          <div class="nf-copy">
            <p class="nf-lead">Everything worked — <mark>except the address.</mark></p>
            <p class="nf-body">DNS resolved, TLS&nbsp;1.3 secured the connection and the server answered in milliseconds. There is just nothing at this path. Every case study here acts out the failure it was built to survive; this one is the site’s own, and it is handled.</p>
            <p class="nf-suggest" data-nf-suggest hidden><span class="mono">did you mean</span><a href="/" data-nf-suggest-link><span class="mono" data-nf-suggest-path>/</span><span data-nf-suggest-label></span>${icons.arrowRight(16)}</a></p>
            <div class="hero-cta nf-cta">
              <a class="btn btn--primary" href="/" data-magnetic>${icons.arrowRight(18)}<span>Back to the home page</span></a>
              <a class="btn btn--ghost" href="/#work" data-magnetic><span>See the work</span></a>
            </div>
          </div>

          <figure class="resp mono nf-card" aria-label="Trace of this request">
            <p class="nf-card-h"><span>trace</span><span class="nf-card-proto" data-nf-hop>h2</span><span class="nf-total" data-nf-total></span><button class="nf-replay js-only" type="button" data-nf-replay aria-label="Replay the trace" title="Replay the trace">${icons.replay(15)}</button></p>
            <ol class="nf-wf" data-nf-wf>
              ${list(PHASES, (p, i) => `<li class="nf-ph${p.bad ? ' is-bad' : ''}" style="--i:${i};--x:${p.x}%;--w:${p.w}%" data-nf-ph="${p.k}">
                <span class="nf-ph-k">${esc(p.label)}</span>
                <span class="nf-ph-track" aria-hidden="true"><i></i></span>
                <span class="nf-ph-st">${p.bad ? '<b>✗</b> 404' : '<b>✓</b>'} <span class="nf-ms" data-nf-ms></span></span>
                <span class="nf-ph-note">${esc(p.note)}</span>
              </li>`)}
            </ol>
            <p class="resp-status nf-status"><span class="resp-v" data-nf-proto>HTTP/2</span> <strong>404 Not Found</strong></p>
            <dl class="resp-h nf-headers">
              <div><dt>x-route:</dt><dd>no match</dd></div>
              <div><dt>x-handled:</dt><dd>true <i>·</i> nothing crashed</dd></div>
              <div><dt>x-try:</dt><dd data-nf-try>/ <i>·</i> /#work <i>·</i> /projects/*</dd></div>
            </dl>
          </figure>
        </div>
      </div>
    </section>

    <section class="nf-routes-sec" aria-labelledby="nf-routes-h">
      <div class="wrap">
        <p class="sh-span mono"><span class="sh-n">routes</span><span class="sh-path" id="nf-routes-h">Paths that resolve</span><span class="sh-line" aria-hidden="true"><i></i></span><span class="sh-meta">${rs.length} × 200 OK</span></p>
        <ol class="nf-routes">
          ${list(rs, (r) => `<li data-nf-route="${esc(r.path)}" data-keys="${esc(r.keys.join(' '))}">
            <a href="${esc(r.path)}"${r.download ? ' download' : ''}>
              <span class="nf-r-m mono">GET</span>
              <span class="nf-r-p mono">${esc(r.path)}</span>
              <span class="nf-r-l"><b>${esc(r.label)}</b><span>${esc(r.note)}</span></span>
              <span class="nf-r-s mono">200</span>
              ${r.download ? icons.download(16) : icons.arrowRight(16)}
            </a>
          </li>`)}
        </ol>
      </div>
    </section>

    <footer class="nf-foot mono">
      <div class="wrap">
        <span>© ${year} ${esc(profile.name)}</span>
        ${when(profile.contact.email, () => `<a href="mailto:${esc(profile.contact.email)}">Report a broken link ${icons.arrowUpRight(13)}</a>`)}
      </div>
    </footer>
  </main>
  ${tldrDialog({ base: BASE })}`;
}
