// The home page: a short trailer for the portfolio. Each project is named in
// exactly one place (the work run); its whole story lives on its own page.
//
// Concept — "Trace": the page is one full-stack request. It opens with
// GET /femina-suma; every section is a span of that request, and a trace rail
// on the left shows where you are.
//
//   00 /          the request: the name renders through the stack
//   01 /stack     one engineer, the whole request — a packet drops through
//                 every layer she works in
//   02 /work      five projects on a horizontal run; each card acts out the
//                 failure that project was built to survive
//   03 /ai        AI × engineering — the equation and the git graph
//   04 /path      the career as a staircase, 2023 → now
//   05 /contact   close the connection
//
// The page is complete, semantic HTML without JavaScript.

import { profile, stats } from '../content/profile.js';
import { featured, moreWork } from '../content/work.js';
import { about, experience, workflow, stackLayers, path, contactPitch } from '../content/sections.js';
import { aiStatement, pipeline, aiExtras, equation } from '../content/ai.js';
import { icons } from './icons.js';
import { esc, list, when, pad } from './util.js';
import { vizSvg } from './viz.js';
import {
  projectHref, channels, header, MODEL_CLASS, statusClass, questionFor, tldrDialog, lightbox,
} from './parts.js';

const SPANS = [
  { id: 'top', path: '/', label: 'Request' },
  { id: 'about', path: '/stack', label: 'The whole request' },
  { id: 'work', path: '/work', label: 'Selected work' },
  { id: 'ai', path: '/ai', label: 'AI × Engineering' },
  { id: 'experience', path: '/path', label: 'Path' },
  { id: 'contact', path: '/contact', label: 'Close the connection' },
];

// Reading order of the work run, and the one fact each card leads with.
export const WORK_ORDER = ['desiticketwala', 'school-erp', 'codexp', 'servify', 'package-builder'];
const HOOK_FACT = { desiticketwala: 0, 'school-erp': 0, codexp: 2, servify: 0, 'package-builder': 0 };

const byId = Object.fromEntries(featured.map((p) => [p.id, p]));

/** Section header: a span line that fills as you read, then the title. */
function spanHead(i, title, lead = '', meta = '') {
  const s = SPANS[i];
  return `<header class="sh">
    <p class="sh-span mono" data-span-line><span class="sh-n">span ${pad(i)}</span><span class="sh-path">${esc(s.path)}</span><span class="sh-line" aria-hidden="true"><i></i></span>${when(meta, () => `<span class="sh-meta">${esc(meta)}</span>`)}</p>
    <h2 class="sh-title" id="${s.id}-title" data-split>${title}</h2>
    ${when(lead, () => `<p class="sh-lead">${esc(lead)}</p>`)}
  </header>`;
}

/* ------------------------------------------------------------------ */
/* 00 Request                                                          */
/* ------------------------------------------------------------------ */

const PIPE = ['db', 'api', 'layout', 'paint'];

function hero() {
  const headers = [
    ['x-role', 'Full-stack Software Engineer · strong backend core'],
    ['x-stack', 'React · Next.js <i>⇄</i> Laravel · FastAPI <i>⇄</i> MySQL · PostgreSQL'],
    ['x-built', 'Ticketing &amp; payments <i>·</i> multi-tenant SaaS <i>·</i> AI products'],
    ['x-clients', 'US <i>·</i> Canada <i>·</i> UK'],
    ['x-now', esc(profile.currently)],
  ];
  return `<section class="hero" id="top" aria-labelledby="top-title" data-span="0">
    <div class="wrap">
      <div class="hero-top">
        <p class="req mono" data-req><span class="req-m">GET</span> <span class="req-p">/femina-suma</span> <span class="req-v">HTTP/2</span> <span class="req-tls" title="Served over HTTPS: HTTP/2 on TLS 1.3, with HSTS">${icons.lock(12)}<span>TLS 1.3</span></span></p>
        <ol class="hero-pipe mono js-only" aria-hidden="true" data-hero-pipe>${list(PIPE, (p) => `<li>${p}</li>`)}</ol>
      </div>
      <h1 class="hero-h" id="top-title">
        <span class="hero-stage">
          <span class="hero-src mono js-only" aria-hidden="true" data-hero-src><span class="hs-p">{ </span><span class="hs-k">"name"</span><span class="hs-p">: "</span><span class="hs-v" data-src-name>${esc(profile.name)}</span><span class="hs-p">" }</span></span>
          <span class="hero-name" data-hero-name>${esc(profile.firstName)} <em>${esc(profile.lastName)}</em></span>
          <span class="hero-box mono js-only" aria-hidden="true" data-hero-box><b>h1</b>.name <span data-box-size></span></span>
        </span>
        <span class="hero-role">${esc(profile.role)} — interface to database, backend at the core, AI in the loop.</span>
      </h1>
      <div class="hero-cols">
        <div class="hero-copy" data-hero-copy>
          <p class="hero-claim">I build the parts of a product that <mark>can’t afford to be wrong.</mark></p>
          ${when(stats.length, () => `<ul class="hero-proof" aria-label="Track record">
            ${list(stats, (st) => `<li><b>${esc(st.value)}</b><span>${esc(st.label)}</span></li>`)}
          </ul>`)}
          <div class="hero-cta">
            <a class="btn btn--primary" href="#work" data-magnetic><span>See the work</span>${icons.arrowDown(18)}</a>
            ${when(profile.resume, () => `<a class="btn btn--ghost" href="${esc(profile.resume)}" download data-magnetic>${icons.download(16)} <span>Résumé</span></a>`)}
            <button class="btn btn--ghost hero-tldr js-only" type="button" data-tldr-open data-magnetic>${icons.clock(16)} <span>30-second summary</span></button>
          </div>
        </div>
        <div class="resp mono" data-resp>
          <p class="resp-status"><span class="resp-v">HTTP/2</span> <strong data-status>200 OK</strong></p>
          <dl class="resp-h">
            ${list(headers, ([k, v]) => `<div><dt>${esc(k)}:</dt><dd>${v}</dd></div>`)}
          </dl>
        </div>
      </div>
      <a class="hero-scroll mono js-only" href="#about" aria-label="Scroll to the next section"><span>scroll</span><i aria-hidden="true"></i></a>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 01 Stack — one engineer, the whole request                          */
/* ------------------------------------------------------------------ */

function stackSection() {
  const lede = about.lede.split(' — so I learned to own both.')[0].split('. ').pop();
  return `<section class="sec sec--stack" id="about" aria-labelledby="about-title" data-span="1">
    <div class="wrap stk" data-stk>
      <div class="stk-copy">
        ${spanHead(1, 'One engineer, <em>the whole request.</em>', '', `${stackLayers.length} layers`)}
        <p class="stk-lede">${esc(lede)} — so I learned to own both. Follow one request through everything I build with.</p>
      </div>
      <figure class="stk-tower" data-stk-tower>
        <p class="stk-h mono" aria-hidden="true"><span>request <b>↓</b></span><span class="stk-status" data-stk-status>GET /femina-suma</span></p>
        <ol class="stk-layers">
          ${list(stackLayers, (l, i) => `<li class="stl stl--${l.k}" style="--k:${i}" data-stl>
            <span class="stl-n mono" aria-hidden="true">${pad(i + 1)}</span>
            <div class="stl-body">
              <h3 class="stl-k">${esc(l.label)}</h3>
              <p class="stl-line">${esc(l.line)}</p>
              <ul class="stl-skills" aria-label="${esc(l.label)} skills">${list(l.skills, (s) => `<li>${esc(s)}</li>`)}</ul>
            </div>
          </li>`)}
        </ol>
        <span class="stk-wire" aria-hidden="true"><i class="stk-trail" data-stk-trail></i><i class="stk-pkt" data-stk-pkt></i></span>
        <figcaption class="stk-foot mono"><b>200 OK</b> <span>every layer, one engineer</span></figcaption>
      </figure>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 02 Work — five projects on a horizontal run                         */
/* ------------------------------------------------------------------ */

function workCard(p, i, total) {
  const q = questionFor(p.id);
  const fact = p.facts[HOOK_FACT[p.id] ?? 0];
  const ask = q.q.replace(/^What if /, '');
  return `<article class="hp wc" style="--case:var(--hue-${p.hue});--case-soft:var(--hue-${p.hue}-soft)" aria-labelledby="wc-${p.id}" data-hp>
    <div class="wc-copy">
      <p class="hp-meta mono"><span>${pad(i + 1)} / ${pad(total)}</span><span class="status ${statusClass(p.status)}">${esc(p.status)}</span><span>${esc(p.period)}</span></p>
      <h3 class="wc-name" id="wc-${p.id}">${esc(p.name)}</h3>
      <p class="hp-kicker">${esc(p.kicker)}</p>
      <p class="wc-line">${esc(p.oneLiner)}</p>
      <p class="wc-fact"><b>${esc(fact.value)}</b><span>${esc(fact.label)}</span></p>
      <p class="wc-stack mono">${list(p.stack.slice(0, 4), (t, k) => `${k ? '<i aria-hidden="true">·</i>' : ''}<span>${esc(t)}</span>`)}</p>
      <a class="wc-open" href="${projectHref(p.id)}" data-magnetic><span>Read the case study</span><span class="wc-open-i" aria-hidden="true">${icons.arrowRight(18)}</span></a>
    </div>
    <figure class="wc-inc" data-incident>
      <p class="wc-inc-h mono"><span class="wc-led" aria-hidden="true"></span><span>what if…</span><button class="wc-replay js-only" type="button" data-replay aria-label="Replay: ${esc(q.q)}">${icons.replay(14)} replay</button></p>
      <p class="wc-q">${esc(ask.charAt(0).toUpperCase() + ask.slice(1))}</p>
      <div class="wc-viz">${vizSvg(q.viz)}</div>
      <figcaption class="wc-a"><span class="mono">handled</span>${esc(q.a)}</figcaption>
    </figure>
  </article>`;
}

function shippedPanel(n, total) {
  return `<article class="hp hp--log" aria-labelledby="hp-log" data-hp>
    <p class="hp-meta mono"><span>+ / ${pad(total)}</span><span>More projects</span></p>
    <h3 class="wc-name wc-name--sm" id="hp-log">Also shipped</h3>
    <p class="log-lead">Smaller scopes, same standards.</p>
    <ol class="log">
      ${list(moreWork, (w) => `<li data-log>
        <span class="log-y mono">${esc(w.year)}</span>
        <div><h4>${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">${esc(w.name)}${icons.arrowUpRight(13)}<span class="sr-only"> (live site, opens in a new tab)</span></a>` : esc(w.name)}</h4><p class="log-s mono">${esc(w.stack)}</p></div>
        <span class="log-tags mono">${list(w.tags, (t) => `<i>${esc(t)}</i>`)}</span>
      </li>`)}
    </ol>
  </article>`;
}

function workSection() {
  const items = WORK_ORDER.map((id) => byId[id]);
  return `<section class="sec sec--work" id="work" aria-labelledby="work-title" data-span="2">
    <div class="wrap">
      ${spanHead(2, 'Selected work. <em>Each one built to survive something.</em>', 'Every card acts out the failure that system was designed for. Open any one for the whole story — the architecture, the hard calls, the decisions.', `${items.length} case studies`)}
    </div>
    <div class="hz" data-hz>
      <div class="hz-track" data-hz-track>
        ${list(items, (p, i) => workCard(p, i, items.length))}
        ${shippedPanel(items.length + 1, items.length)}
      </div>
      <div class="hz-progress js-only" aria-hidden="true"><i data-hz-bar></i></div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 03 AI × Engineering                                                 */
/* ------------------------------------------------------------------ */

/** Judgement + Engineering + AI = … — switch a term off to see the result. */
function equationBlock() {
  const all = equation.results.all;
  return `<div class="eq" data-eq data-results='${esc(JSON.stringify(equation.results))}'>
    <p class="eq-h mono"><span>the equation</span><span class="js-only">switch a term off</span></p>
    <div class="eq-line">
      ${list(equation.terms, (t, i) => `${i ? '<span class="eq-op" aria-hidden="true">+</span>' : ''}<button class="eq-t" type="button" aria-pressed="true" data-eq-term="${t.id}"><span class="eq-k mono">${esc(t.k)}</span><span class="eq-l">${esc(t.label)}</span><span class="eq-x" aria-hidden="true"></span></button>`)}
      <span class="eq-op eq-op--eq" aria-hidden="true">=</span>
      <output class="eq-out" data-eq-out aria-live="polite">${esc(all.out)}</output>
    </div>
    <p class="eq-why" data-eq-why>${esc(all.why)}</p>
  </div>`;
}

/** How a feature ships: agents work on a branch; only my call merges to main. */
function gitFlow() {
  return `<div class="gf" data-gf>
    <p class="gf-legend mono" aria-hidden="true"><span class="gf-lg gf-lg--ai">agents/* · volume</span><span class="gf-lg gf-lg--main">main · my call + proof</span></p>
    <ol class="gf-steps">
      ${list(pipeline, (st, i) => `<li class="gf-step${st.agents.length ? '' : ' gf-step--solo'}" style="--i:${i}" data-gf-step="${i}" tabindex="0">
        <div class="gf-agents">${st.agents.length
          ? list(st.agents, (a) => `<span class="gf-agent m-${MODEL_CLASS[a.model] || 'none'}">${esc(a.name)}${a.model ? ` <em>${esc(a.model)}</em>` : ''}</span>`)
          : '<span class="gf-agent gf-agent--none">no agents — by design</span>'}</div>
        <div class="gf-graph" aria-hidden="true" data-gf-graph>
          <svg viewBox="0 0 100 60" preserveAspectRatio="none">
            ${st.agents.length ? '<path class="gf-branch" d="M0 46 C 16 46, 14 12, 32 12 L 68 12 C 86 12, 84 46, 100 46"/>' : ''}
            <path class="gf-main" d="M0 46 L100 46"/>
          </svg>
          ${st.agents.length ? '<i class="gf-dot"></i>' : ''}
          <i class="gf-gate"></i>
        </div>
        <p class="gf-stage"><span class="mono">${pad(i + 1)}</span>${esc(st.title)}</p>
        <p class="gf-me"><span class="mono">my call</span>${esc(st.me)}</p>
        <p class="gf-proof mono">${esc(st.proof)}</p>
        <p class="gf-ai"><span class="mono">what the agents do</span>${esc(st.ai)}</p>
      </li>`)}
    </ol>
    <p class="gf-detail js-only" aria-live="polite" data-gf-detail></p>
  </div>`;
}

function aiSection() {
  return `<section class="sec sec--ai" id="ai" aria-labelledby="ai-title" data-span="3">
    <div class="wrap">
      ${spanHead(3, `${esc(aiStatement.generated)} <em>${esc(aiStatement.judged)}</em>`, aiStatement.lead, `${workflow.agents.length} agents · ${pipeline.length} gates`)}
      ${equationBlock()}
      <div class="ai-sub">
        <h3 class="sub-h" data-split>How a feature ships: <em>agents branch, I merge.</em></h3>
        <p>My AI-assisted delivery workflow, from spec to hand-off. Agents do the volume on their branch; nothing reaches main without my call and the code’s proof.</p>
      </div>
      ${gitFlow()}
      <p class="ai-tools mono"><span>In my hands daily</span>${list(aiExtras.tools, (t) => `<b>${esc(t)}</b>`)}</p>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 04 Path                                                             */
/* ------------------------------------------------------------------ */

function pathSection() {
  const x = experience;
  return `<section class="sec sec--path" id="experience" aria-labelledby="experience-title" data-span="4">
    <div class="wrap">
      ${spanHead(4, 'From first feature <em>to technical lead.</em>', `${x.title} at ${x.org} since ${profile.since} — each year, a wider slice of the system.`, `${profile.since} — now`)}
      <ol class="path" data-path>
        ${list(path, (s, i) => `<li class="ps${i === path.length - 1 ? ' ps--now' : ''}" style="--i:${i}" data-ps>
          <span class="ps-rise" aria-hidden="true"></span><span class="ps-tread" aria-hidden="true"></span>
          <span class="ps-y mono">${esc(s.year)}${i === path.length - 1 ? ' <em>now</em>' : ''}</span>
          <h3 class="ps-t">${esc(s.title)}</h3>
          <p class="ps-b">${esc(s.body)}</p>
        </li>`)}
      </ol>
      <div class="path-meta">
        ${list(x.meta, (m) => `<p><span class="mono">${esc(m.k)}</span><strong>${esc(m.v)}</strong>${when(m.note, () => `<small>${esc(m.note)}</small>`)}</p>`)}
      </div>
      ${list(workflow.certifications, (g) => `<div class="certs-row">
        <h3 class="mono">${icons.badge(15)} ${esc(g.issuer)}</h3>
        <ul>
          ${list(g.items, (c) => `<li>
            <span>${esc(c.title)}</span><span class="mono">${esc(c.date)}</span>
            ${when(c.url, () => `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="Verify certificate: ${esc(c.title)} (opens in a new tab)">verify ${icons.arrowUpRight(12)}</a>`)}
          </li>`)}
        </ul>
      </div>`)}
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* 05 Close the connection                                             */
/* ------------------------------------------------------------------ */

// The page is one request: the footer is where it completes. Nothing here
// repeats the sections above (no case-study list, no nav, no name block).
function siteFooter({ top, year }) {
  return `<footer class="site-footer" data-footer>
    <p class="ft-line mono"><span class="ft-m">GET</span><span>/femina-suma</span><span class="ft-trace" aria-hidden="true"><i data-ft-trace></i></span><span class="ft-done" data-ft-done>request complete</span></p>
    <p class="ft-status" aria-hidden="true"><span class="ft-v mono">HTTP/2 · TLS 1.3</span><span class="ft-code" data-ft-code>200 <em>OK</em></span></p>
    <div class="ft-bar mono">
      <span class="ft-copy">© ${year} ${esc(profile.name)}</span>
      <a class="to-top" href="${top}">Back to the top ${icons.arrowUp(14)}</a>
    </div>
  </footer>`;
}

export function contactSection(dev, { base = '', span = true, top = '#top', current = '' } = {}) {
  const ch = channels();
  const year = new Date().getFullYear();
  return `<section class="sec sec--contact theme-dark" id="contact" aria-labelledby="contact-title"${span ? ' data-span="5"' : ''} data-dark>
    <div class="wrap">
      <p class="sh-span mono" data-span-line><span class="sh-n">span 05</span><span class="sh-path">/contact</span><span class="sh-line" aria-hidden="true"><i></i></span><span class="sh-meta">connection: keep-alive</span></p>
      <div class="contact-grid">
        <div class="contact-ask">
          <h2 class="contact-big" id="contact-title" data-contact-big>Let’s build it <em>right.</em></h2>
          <p class="contact-lead">${esc(contactPitch.lead)}</p>
          <div class="contact-reach">
          ${when(dev && !ch.length, () => `<p class="dev-notice" role="note"><strong>Visible only in development:</strong> no contact channels are set. Add <code>contact.email</code> and/or <code>contact.linkedin</code> in <code>src/content/profile.js</code>.</p>`)}
          ${ch.length || profile.resume
            ? `<ul class="channels">
              ${list(ch, (c) => `<li class="channel">
                <a href="${esc(c.href)}"${c.external ? ' target="_blank" rel="noopener noreferrer"' : ''} data-magnetic>
                  <span class="channel-icon">${c.icon}</span>
                  <span class="channel-text"><span class="channel-kind mono">${esc(c.kind)}</span><span class="channel-label">${esc(c.label)}</span></span>
                  <span class="channel-arrow">${icons.arrowUpRight(18)}</span>
                  ${c.external ? '<span class="sr-only">(opens in a new tab)</span>' : ''}
                </a>
                ${when(c.copy, () => `<button class="copy-btn js-only" type="button" data-copy="${esc(c.copy)}" aria-label="Copy email address">${icons.copy(16)}<span data-copy-label>Copy</span></button>`)}
              </li>`)}
              ${when(profile.resume, () => `<li class="channel"><a href="${base}${esc(profile.resume)}" download><span class="channel-icon">${icons.download(20)}</span><span class="channel-text"><span class="channel-kind mono">Résumé</span><span class="channel-label">Download PDF</span></span><span class="channel-arrow">${icons.arrowDown(18)}</span></a></li>`)}
            </ul>`
            : `<p class="contact-fallback">Reach me through the channel where you found this portfolio, or the details on my résumé.</p>`}
          </div>
        </div>
        <div class="contact-proof">
          <p class="contact-label mono">${esc(contactPitch.label)}</p>
          <ol class="contact-bring">
            ${list(contactPitch.bring, (b, i) => {
              const p = byId[b.ref];
              const here = current === b.ref;
              return `<li style="--case:var(--hue-${p.hue});--case-soft:var(--hue-${p.hue}-soft)"><a href="${projectHref(b.ref, base)}"${here ? ' aria-current="page"' : ''}>
                <span class="cb-n mono">${pad(i + 1)}</span>
                <span class="cb-body"><b class="cb-t">${esc(b.title)}</b><span class="cb-l">${esc(b.line)}</span></span>
                <span class="cb-ref mono"><i aria-hidden="true"></i>${esc(p.name)}${here ? ' <small>this page</small>' : ''}<span class="cb-go" aria-hidden="true">${icons.arrowRight(16)}</span></span>
              </a></li>`;
            })}
          </ol>
        </div>
      </div>
      ${siteFooter({ top, year })}
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Trace rail                                                          */
/* ------------------------------------------------------------------ */

function traceRail() {
  return `<nav class="rail js-only" aria-label="Page trace" data-rail>
    <p class="rail-h mono" aria-hidden="true">trace</p>
    <ol>
      ${list(SPANS, (s, i) => `<li><a href="#${s.id}" data-trace-link="${s.id}" style="--i:${i}">
        <span class="rail-bar" aria-hidden="true"><i></i></span>
        <span class="rail-t mono"><b>${esc(s.path)}</b>${esc(s.label)}</span>
      </a></li>`)}
    </ol>
  </nav>`;
}

export function renderHome({ dev = false } = {}) {
  return `${header()}
  ${traceRail()}
  <main id="main">
    ${hero()}
    ${stackSection()}
    ${workSection()}
    ${aiSection()}
    ${pathSection()}
    ${contactSection(dev)}
  </main>
  ${tldrDialog()}
  ${lightbox()}`;
}
