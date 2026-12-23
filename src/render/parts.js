// Shared building blocks: header, dialogs and structured data, used by the
// home page (home.js) and the project pages (project.js). `base` is the path
// back to the site root: '' on the home page, '../../' on a project page.

import { profile, tldr } from '../content/profile.js';
import { MONOGRAM } from './mark.js';
import { featured } from '../content/work.js';
import { about, stackLayers } from '../content/sections.js';
import { icons } from './icons.js';
import { esc, list, when, pad } from './util.js';

export const byId = Object.fromEntries(featured.map((p) => [p.id, p]));

/** The failure each project was built to survive (acted out by its scene). */
export const questionFor = (id) => about.questions.find((q) => q.ref === id);

/** Every project has its own page. */
export const projectHref = (id, base = '') => `${base}projects/${id}/`;

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'ai', label: 'AI × Engineering' },
  { id: 'experience', label: 'Experience' },
];


/** Contact channels that are actually configured. */
export function channels() {
  const c = profile.contact;
  return [
    c.email && { href: `mailto:${c.email}`, label: c.email, kind: 'Email', icon: icons.mail(20), copy: c.email },
    c.linkedin && { href: c.linkedin, label: c.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), kind: 'LinkedIn', icon: icons.linkedin(20), external: true },
  ].filter(Boolean);
}

export function header({ base = '' } = {}) {
  return `<header class="site-header" data-header>
    <div class="container header-inner">
      <a class="brand" href="${base}#top" aria-label="${esc(profile.name)} — back to top">
        <span class="brand-mark" aria-hidden="true">${MONOGRAM}</span>
        <span class="brand-text"><span class="brand-name">${esc(profile.name)}</span><span class="brand-role">${esc(profile.role)}</span></span>
      </a>
      <nav class="nav" aria-label="Primary">
        <ul class="nav-list">
          ${list(NAV, (n) => `<li><a class="nav-link" href="${base}#${n.id}" data-nav="${n.id}">${esc(n.label)}</a></li>`)}
        </ul>
      </nav>
      <div class="header-actions">
        <button class="theme-toggle js-only" type="button" aria-label="Switch to dark theme" aria-pressed="false" data-theme-toggle>
          <svg class="tt" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <mask id="tt-mask"><rect width="24" height="24" fill="#fff"/><circle class="tt-bite" cx="24" cy="4" r="7" fill="#000"/></mask>
            <circle class="tt-core" cx="12" cy="12" r="5" fill="currentColor" mask="url(#tt-mask)"/>
            <g class="tt-rays" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"/></g>
          </svg>
        </button>
        <button class="btn btn--small btn--quiet js-only" type="button" data-tldr-open aria-label="Open the 30-second summary">${icons.clock(15)}<span>30-sec summary</span></button>
        <a class="btn btn--small btn--ghost header-cta" href="${base}#contact">Contact</a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
          <span class="sr-only" data-menu-label>Open menu</span>${icons.menu(22)}
        </button>
      </div>
    </div>
    <div class="scroll-progress" aria-hidden="true"><span data-progress></span></div>
  </header>
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <nav aria-label="Mobile">
      <ul>
        ${list([...NAV, { id: 'contact', label: 'Contact' }], (n, i) => `<li style="--d:${i}"><a href="${base}#${n.id}" data-menu-link><span class="mm-index mono">${pad(i + 1)}</span>${esc(n.label)}</a></li>`)}
      </ul>
      <button class="btn btn--ghost mm-tldr js-only" type="button" data-tldr-open>${icons.clock(16)} Read the 30-second summary</button>
    </nav>
  </div>`;
}

/** "~1,200" → count-up markup that still reads correctly without JS. */
export function countUp(value) {
  const m = String(value).match(/^([^\d]*)([\d,]+)(.*)$/);
  if (!m) return esc(value);
  const n = Number(m[2].replace(/,/g, ''));
  return `<span class="count" data-count="${n}" data-prefix="${esc(m[1])}" data-suffix="${esc(m[3])}">${esc(value)}</span>`;
}

export const MODEL_CLASS = { Opus: 'opus', Sonnet: 'sonnet', Haiku: 'haiku' };

export const statusClass = (status) =>
  ({ Production: 'is-live', 'In development': 'is-building', 'Proof of concept': 'is-poc', 'Hosted proof of concept': 'is-poc' })[status] || '';

export function tldrDialog({ base = '' } = {}) {
  const ch = channels();
  const cta = ch.length
    ? `<a class="btn btn--primary" href="${esc(ch[0].href)}"${ch[0].external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${ch[0].icon}<span>${esc(ch[0].kind === 'Email' ? 'Email me' : `Message me on ${ch[0].kind}`)}</span></a>`
    : `<a class="btn btn--primary" href="${base}#contact" data-dialog-close><span>Get in touch</span>${icons.arrowRight(16)}</a>`;
  return `<dialog class="tl" data-tldr aria-labelledby="tldr-title">
    <div class="tl-card" data-tl-card>
      <header class="tl-bar mono">
        <span class="tl-status"><b data-tl-status>200 OK</b><span>30-second summary</span></span>
        <span class="tl-timer js-only" aria-hidden="true"><i data-tl-timer></i></span>
        <span class="tl-left js-only" aria-hidden="true" data-tl-left>30s</span>
        <button class="dialog-close" type="button" data-dialog-close aria-label="Close summary">${icons.close(18)}</button>
      </header>
      <div class="tl-grid">
        <section class="tl-who">
          <p class="tl-kicker mono">GET /femina-suma <span>· the short answer</span></p>
          <h2 class="tl-name" id="tldr-title" data-tl-name>${esc(profile.firstName)} <em>${esc(profile.lastName)}</em></h2>
          <p class="tl-role">${esc(tldr.who)}</p>
          <p class="tl-claim">I build the parts of a product that <mark>can’t afford to be wrong.</mark></p>
          <h3 class="tl-h mono">Best at</h3>
          <ul class="tl-best">${list(tldr.bestAt, (b) => `<li><span class="tl-tick" aria-hidden="true">${icons.check(12)}</span>${esc(b)}</li>`)}</ul>
        </section>
        <section class="tl-proof" aria-labelledby="tl-proof-h">
          <h3 class="tl-h mono" id="tl-proof-h">Proof <span>· open any case study</span></h3>
          <ol class="tl-tiles">
            ${list(tldr.proof, (p, k) => {
              const pr = byId[p.ref];
              const f = pr.facts[p.fact ?? 0];
              return `<li class="tl-tile" style="--case:var(--hue-${pr.hue});--case-soft:var(--hue-${pr.hue}-soft)" data-tl-tile>
              <a href="${projectHref(p.ref, base)}">
                <span class="tl-t-top mono"><span>${pad(k + 1)}</span><span>${esc(pr.status)}</span></span>
                <span class="tl-t-fact"><b data-tl-fact>${esc(f.value)}</b><span>${esc(f.label)}</span></span>
                <span class="tl-t-name">${esc(pr.name)}</span>
                <span class="tl-t-line">${esc(p.v)}</span>
                <span class="tl-t-go mono">Read the case study ${icons.arrowRight(14)}</span>
              </a>
            </li>`;
            })}
          </ol>
        </section>
        <section class="tl-stack" aria-labelledby="tl-stack-h">
          <h3 class="tl-h mono" id="tl-stack-h">Owns the whole request <span>· interface to deploy</span></h3>
          <ol class="tl-layers">${list(stackLayers, (l, k) => `<li style="--k:${k}"><b>${esc(l.label)}</b><span>${esc(l.skills.slice(0, 3).join(' · '))}</span></li>`)}</ol>
        </section>
      </div>
      <footer class="tl-foot">
        <p class="tl-now"><span class="tl-dot" aria-hidden="true"></span>${esc(profile.currently)}</p>
        <div class="tl-actions">
          ${cta}
          ${when(profile.resume, () => `<a class="btn btn--ghost" href="${base}${esc(profile.resume)}" download>${icons.download(16)}<span>Résumé</span></a>`)}
          <a class="btn btn--ghost" href="${base}#work" data-dialog-close>See the work</a>
        </div>
      </footer>
    </div>
  </dialog>`;
}

export function lightbox() {
  return `<dialog class="lightbox theme-dark" data-lightbox-dialog aria-label="Screenshot preview">
    <button class="dialog-close lightbox-close" type="button" data-dialog-close aria-label="Close preview">${icons.close(22)}</button>
    <figure><img alt="" data-lightbox-img /><figcaption data-lightbox-caption></figcaption></figure>
  </dialog>`;
}

/** Structured data for search engines (schema.org Person). */
export function renderJsonLd(page = 'home') {
  const sameAs = [profile.contact.linkedin].filter(Boolean);
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: profile.intro,
    knowsAbout: ['Software engineering', 'Backend development', 'Full-stack development', 'Laravel', 'PHP', 'Python', 'FastAPI', 'PostgreSQL', 'MySQL', 'Software architecture', 'Payment integrations', 'Multi-tenant SaaS', 'Cloud engineering', 'Docker', 'Applied AI', 'AI-assisted software development'],
    ...(profile.employer ? { worksFor: { '@type': 'Organization', name: profile.employer } } : {}),
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Sardar Vallabhbhai Patel Institute of Technology' },
    award: '4× Performer of the Quarter, AtliQ',
    ...(sameAs.length ? { sameAs } : {}),
  };
  const p = byId[page];
  const data = p
    ? { '@context': 'https://schema.org', '@type': 'CreativeWork', name: `${p.name} — case study`, description: p.summary, keywords: p.stack.join(', '), author: { '@type': 'Person', name: profile.name } }
    : person;
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
