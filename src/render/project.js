// A project page: the whole story of one product, at /projects/<id>/.
// The home page only teases each project; everything else lives here.
//
//   overview   title, role, the product's stack as a live slice, the facts
//   problem    what makes this product hard
//   break it   the failure it was built to survive, acted out (replayable)
//   how        the architecture as a flow you can step through
//   owned      what I did, and what changed because of it
//   built      School ERP only: how it was built — the agent workflow as a
//              git graph (agents branch, I merge)
//   calls      hard questions and their answers — or, for AI products,
//              where the model stops, read as a diff
//   decisions  the design decisions, numbered
//   screens    screenshots, when there are any
//   stack      everything it runs on
//
// Like the home page, it is complete HTML without JavaScript.

import { profile } from '../content/profile.js';
import { boundaries, builtWith, pipeline, aiExtras } from '../content/ai.js';
import { renderDiagram } from './diagram.js';
import { vizSvg } from './viz.js';
import { icons } from './icons.js';
import { esc, list, when, pad } from './util.js';
import { byId, header, statusClass, questionFor, tldrDialog, lightbox, MODEL_CLASS } from './parts.js';
import { WORK_ORDER, contactSection } from './home.js';

const BASE = '../../';

export function projectHead(id) {
  const p = byId[id];
  return {
    title: `${p.name} — ${p.kicker} · Case study by ${profile.name}`,
    description: `${p.oneLiner} ${p.role}, ${p.period}.`,
  };
}

/** The product's stack as layers, interface first; a request travels down and back. */
function stackSlice(p) {
  return `<figure class="slice" data-slice>
    <p class="slice-h mono"><span>request ↓</span><span>response ↑</span></p>
    <ol class="slice-layers" aria-label="${esc(p.name)} stack, from interface to deployment">
      ${list(p.layers, (l, i) => `<li class="sl sl--${l.k}" style="--k:${i}" data-sl><span class="sl-k mono">${esc(l.label)}</span><span class="sl-v">${esc(l.v)}</span></li>`)}
    </ol>
    <span class="slice-wire" aria-hidden="true"><i data-slice-pkt></i></span>
  </figure>`;
}

/** The boundary as a diff: what moved from the model to code, line by line. */
function diffLines(b) {
  const { before, after, items } = b;
  const note = (id) => items[id].note.replace(/^Now:\s*/, '');
  const out = [];
  Object.keys(items).forEach((id) => {
    const wasModel = before.model.includes(id);
    const isModel = after.model.includes(id);
    const wasCode = before.code.includes(id);
    const isCode = after.code.includes(id);
    const label = items[id].label;
    if (wasModel && isCode) {
      out.push({ sign: '-', owner: 'model', label });
      out.push({ sign: '+', owner: 'code', label, note: note(id) });
    } else if (isModel) out.push({ sign: ' ', owner: 'model', label, note: note(id) });
    else if (wasCode && isCode) out.push({ sign: ' ', owner: 'code', label });
    else if (isCode) out.push({ sign: '+', owner: 'code', label, note: note(id) });
  });
  return out;
}

function reviewPanel(b) {
  const lines = diffLines(b);
  const adds = lines.filter((l) => l.sign === '+').length;
  const dels = lines.filter((l) => l.sign === '-').length;
  return `<div class="rv-panel" data-rv-panel>
    <p class="rv-file mono"><span class="rv-path">${esc(b.id)}/boundary.diff</span><span class="rv-stat"><b class="rv-add">+${adds}</b> <b class="rv-del">−${dels}</b></span></p>
    <ol class="rv-lines mono">
      <li class="rv-hunk">@@ ${esc(b.before.label)} → ${esc(b.after.label)} @@</li>
      ${list(lines, (l) => `<li class="rv-l rv-l--${l.sign === '+' ? 'add' : l.sign === '-' ? 'del' : 'ctx'}" data-rv-line>
        <span class="rv-s" aria-hidden="true">${l.sign === '-' ? '−' : l.sign === '+' ? '+' : ''}</span>
        <span class="rv-o rv-o--${l.owner}">${l.owner}</span>
        <span class="rv-t">${esc(l.label)}${l.sign === '-' ? '<span class="sr-only"> (removed)</span>' : l.sign === '+' ? '<span class="sr-only"> (added)</span>' : ''}</span>
        ${when(l.note, () => `<span class="rv-n"># ${esc(l.note)}</span>`)}
      </li>`)}
    </ol>
    ${when(b.quote, () => `<figure class="rv-comment"><span class="rv-av mono" aria-hidden="true">${esc(profile.initials)}</span><blockquote><p>${esc(b.quote)}</p></blockquote><figcaption class="mono">${esc(profile.firstName)} · review note — ${esc(b.quoteSource)}</figcaption></figure>`)}
    <div class="rv-term mono">
      <p class="rv-out rv-out--bad"><span>✗ ${esc(b.before.label)}</span>${esc(b.before.outcome)}</p>
      <p class="rv-out rv-out--ok"><span>✓ ${esc(b.after.label)}</span>${esc(b.after.outcome)}</p>
    </div>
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

/** Section heading with the case-study span line, like the home page's. */
function pjHead(n, path, title, lead = '') {
  return `<header class="sh pj-sh">
    <p class="sh-span mono" data-span-line><span class="sh-n">${pad(n)}</span><span class="sh-path">${esc(path)}</span><span class="sh-line" aria-hidden="true"><i></i></span></p>
    <h2 class="sh-title" data-split>${title}</h2>
    ${when(lead, () => `<p class="sh-lead">${esc(lead)}</p>`)}
  </header>`;
}

export function renderProject(id, { dev = false } = {}) {
  const p = byId[id];
  const i = WORK_ORDER.indexOf(id);
  const next = byId[WORK_ORDER[(i + 1) % WORK_ORDER.length]];
  const q = questionFor(id);
  const b = boundaries.find((x) => x.id === id);
  const isAi = Boolean(p.ai);
  const built = builtWith.project === id;

  // The sections this project has, in order; the trace rail follows them.
  const spans = [
    { id: 'overview', path: '/overview', label: 'Overview' },
    { id: 'problem', path: '/problem', label: 'The problem' },
    { id: 'break-it', path: '/break-it', label: 'Try to break it' },
    { id: 'how', path: '/how', label: 'How it works' },
    { id: 'owned', path: '/owned', label: 'What I owned' },
    ...(built ? [{ id: 'built', path: '/built', label: 'How it was built' }] : []),
    isAi ? { id: 'model', path: '/model', label: 'Where the model stops' } : { id: 'calls', path: '/calls', label: 'Hard calls' },
    { id: 'decisions', path: '/decisions', label: 'Decisions' },
    ...(p.gallery ? [{ id: 'screens', path: '/screens', label: 'Screens' }] : []),
    { id: 'stack', path: '/stack', label: 'Stack' },
  ];
  const n = (sid) => spans.findIndex((s) => s.id === sid);
  const span = (sid) => `id="${sid}" data-span="${n(sid)}" aria-labelledby="${sid}-h"`;
  const heading = (sid, title, lead) => pjHead(n(sid), spans[n(sid)].path, title, lead).replace('<h2 class="sh-title"', `<h2 class="sh-title" id="${sid}-h"`);

  const sections = {
    overview: `<section class="pj-hero" ${span('overview')}>
      <div class="wrap pj-hero-grid">
        <div class="pj-hero-copy">
          <a class="pj-back mono" href="${BASE}#work">${icons.arrowRight(14)}<span>All work</span></a>
          <p class="pj-meta mono"><span>Case study ${pad(i + 1)} / ${pad(WORK_ORDER.length)}</span><span class="status ${statusClass(p.status)}">${esc(p.status)}</span><span>${esc(p.period)}</span></p>
          <h1 class="pj-title" id="overview-h" data-pj-title>${esc(p.name)}</h1>
          <p class="pj-kicker">${esc(p.kicker)}</p>
          <p class="pj-one">${esc(p.oneLiner)}</p>
          <dl class="pj-role">
            <div><dt class="mono">Role</dt><dd>${esc(p.role)}</dd></div>
            <div><dt class="mono">Period</dt><dd>${esc(p.period)}</dd></div>
            ${when(p.url, () => `<div><dt class="mono">Live</dt><dd><a class="pj-live" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.url.replace(/^https?:\/\//, ''))}${icons.arrowUpRight(14)}<span class="sr-only"> (opens in a new tab)</span></a></dd></div>`)}
          </dl>
        </div>
        ${stackSlice(p)}
      </div>
      <div class="wrap">
        <dl class="pj-facts" data-pj-facts>
          ${list(p.facts, (f) => `<div class="pj-fact"><dd data-fact>${esc(f.value)}</dd><dt>${esc(f.label)}</dt></div>`)}
        </dl>
      </div>
      <span class="pj-ghost" aria-hidden="true">${pad(i + 1)}</span>
    </section>`,

    problem: `<section class="sec pj-sec" ${span('problem')}>
      <div class="wrap pj-narrow">
        ${heading('problem', 'Why this is <em>hard.</em>')}
        <p class="pj-problem" data-pj-quote>${esc(p.problem)}</p>
        <p class="pj-summary">${esc(p.summary)}</p>
      </div>
    </section>`,

    'break-it': `<section class="sec pj-sec pj-sec--break" ${span('break-it')}>
      <div class="wrap">
        ${heading('break-it', 'Try to <em>break it.</em>', 'The failure this system was designed to survive. Inject it and watch what the code does.')}
        <div class="inc" data-inc>
          <div class="inc-side">
            <p class="inc-q">${esc(q.q)}</p>
            <button class="inc-inject js-only" type="button" data-inject>
              <span class="inc-sw" aria-hidden="true"><i></i></span>
              <span><span class="mono">inject failure</span>${esc(q.inject)}</span>
            </button>
            <p class="inc-a"><span class="mono">handled</span>${esc(q.a)}</p>
          </div>
          <div class="inc-stage">
            <p class="inc-top mono"><span class="wc-led" aria-hidden="true"></span><span>${esc(p.name.toLowerCase())} · failure injection</span></p>
            <div class="inc-viz">${vizSvg(q.viz)}</div>
          </div>
        </div>
      </div>
    </section>`,

    how: `<section class="sec pj-sec" ${span('how')}>
      <div class="wrap">
        ${heading('how', 'How it <em>works.</em>', 'Step through it, or let it play: each component lights up as the request reaches it.')}
        ${renderDiagram(p.diagram, p.id, p.flow)}
      </div>
    </section>`,

    owned: `<section class="sec pj-sec" ${span('owned')}>
      <div class="wrap">
        ${heading('owned', 'What I <em>owned.</em>')}
        <div class="pj-owned">
          <ol class="pj-list">${list(p.ownership, (o, k) => `<li data-pj-item><span class="mono">${pad(k + 1)}</span><p>${esc(o)}</p></li>`)}</ol>
          <div class="pj-impact">
            <h3 class="mono">What changed</h3>
            <ul>${list(p.impact, (t) => `<li data-pj-item><span class="pj-check" aria-hidden="true">${icons.check(14)}</span>${esc(t)}</li>`)}</ul>
          </div>
        </div>
      </div>
    </section>`,

    built: built ? `<section class="sec pj-sec pj-sec--built" ${span('built')}>
      <div class="wrap">
        ${heading('built', 'How it was <em>built.</em>', builtWith.lead)}
        ${gitFlow()}
        <p class="ai-tools mono"><span>In my hands daily</span>${list(aiExtras.tools, (t) => `<b>${esc(t)}</b>`)}</p>
      </div>
    </section>` : '',

    calls: !isAi ? `<section class="sec pj-sec" ${span('calls')}>
      <div class="wrap">
        ${heading('calls', 'The hard <em>calls.</em>', 'Questions this system had to answer before it could be trusted.')}
        <ol class="pj-calls">
          ${list(p.challenges, (c, k) => `<li class="call" data-pj-item>
            <span class="call-n mono">${pad(k + 1)}</span>
            <p class="call-q">${esc(c.q)}</p>
            <p class="call-a"><span class="mono">answer</span>${esc(c.a)}</p>
          </li>`)}
        </ol>
      </div>
    </section>` : '',

    model: isAi ? `<section class="sec pj-sec" ${span('model')}>
      <div class="wrap">
        ${heading('model', 'Where the model <em>stops.</em>', b ? `${b.title}. Read it as a diff: what moved from the model to code.` : '')}
        <div class="pj-model">
          <div class="pj-trust">
            <div class="pj-trust-col"><h3 class="mono"><span aria-hidden="true">~</span> The model is trusted to</h3><ul>${list(p.ai.model, (t) => `<li data-pj-item>${esc(t)}</li>`)}</ul></div>
            <div class="pj-trust-line" aria-hidden="true"><span>trust boundary</span></div>
            <div class="pj-trust-col pj-trust-col--code"><h3 class="mono"><span aria-hidden="true">=</span> Code guarantees</h3><ul>${list(p.ai.code, (t) => `<li data-pj-item>${esc(t)}</li>`)}</ul></div>
          </div>
          ${when(b, () => `<div class="rv" data-rv>${reviewPanel(b)}</div>`)}
          <p class="pj-lesson"><span class="mono">lesson</span>${esc(p.ai.lesson)}</p>
        </div>
      </div>
    </section>` : '',

    decisions: `<section class="sec pj-sec" ${span('decisions')}>
      <div class="wrap">
        ${heading('decisions', 'Decisions, <em>and why.</em>')}
        <ol class="pj-decisions">
          ${list(p.decisions, (d, k) => `<li class="dc" data-pj-item>
            <span class="dc-n mono">${pad(k + 1)}</span>
            <h3 class="dc-t">${esc(d.title)}</h3>
            <p class="dc-b">${esc(d.body)}</p>
          </li>`)}
        </ol>
      </div>
    </section>`,

    screens: p.gallery ? `<section class="sec pj-sec" ${span('screens')}>
      <div class="wrap">
        ${heading('screens', 'The <em>screens.</em>', 'From the working proof of concept, with fictional demo data.')}
        <div class="pj-shots">
          ${list(p.gallery, (g, gi) => `<button class="shot" type="button" data-lightbox data-src="${BASE}${esc(g.src)}" data-alt="${esc(g.alt)}" aria-label="Enlarge screenshot: ${esc(g.caption)}" data-pj-item>
            <span class="shot-frame"><img src="${BASE}${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async" width="1400" height="875" /></span>
            <span class="shot-caption"><span class="mono">${pad(gi + 1)}</span>${esc(g.caption)}${icons.expand(14)}</span>
          </button>`)}
        </div>
      </div>
    </section>` : '',

    stack: `<section class="sec pj-sec" ${span('stack')}>
      <div class="wrap">
        ${heading('stack', 'What it <em>runs on.</em>')}
        <div class="pj-stack">
          <div><h3 class="mono">Stack</h3><ul class="pj-chips">${list(p.stack, (s) => `<li data-chip>${esc(s)}</li>`)}</ul></div>
          ${when(p.integrations?.length, () => `<div><h3 class="mono">Integrations</h3><ul class="pj-chips pj-chips--alt">${list(p.integrations, (s) => `<li data-chip>${esc(s)}</li>`)}</ul></div>`)}
        </div>
        <a class="pj-next" href="${BASE}projects/${next.id}/" style="--next:var(--hue-${next.hue})" data-pj-next>
          <span class="mono">Next case study</span>
          <span class="pj-next-name">${esc(next.name)}</span>
          <span class="pj-next-k">${esc(next.kicker)}</span>
          <span class="pj-next-i" aria-hidden="true">${icons.arrowRight(28)}</span>
        </a>
      </div>
    </section>`,
  };

  const rail = `<nav class="rail js-only" aria-label="Case study sections" data-rail>
    <p class="rail-h mono" aria-hidden="true">case ${pad(i + 1)}</p>
    <ol>
      ${list(spans, (s, k) => `<li><a href="#${s.id}" data-trace-link="${s.id}" style="--i:${k}">
        <span class="rail-bar" aria-hidden="true"><i></i></span>
        <span class="rail-t mono"><b>${esc(s.path)}</b>${esc(s.label)}</span>
      </a></li>`)}
    </ol>
  </nav>`;

  return `${header({ base: BASE })}
  ${rail}
  <main id="main" class="pj" style="--case:var(--hue-${p.hue});--case-soft:var(--hue-${p.hue}-soft)" data-project="${esc(p.id)}">
    ${list(spans, (s) => sections[s.id])}
    ${contactSection(dev, { base: BASE, span: false, top: '#overview', current: id })}
  </main>
  ${tldrDialog({ base: BASE })}
  ${lightbox()}`;
}
