// Enhancements for the Phase-3 chapters: the hero product deck, the AI
// statement, the trust-boundary lab, the delivery pipeline, the highlights
// filter and the systems map. Every piece is readable without JavaScript.

import { $, $$, reducedMotion, finePointer, onceVisible, onScroll, clamp } from './dom.js';

/* ------------------------------------------------------------------ */
/* Tabs (WAI-ARIA tabs pattern, manual activation on click/Enter,      */
/* automatic on arrow keys).                                           */
/* ------------------------------------------------------------------ */

function setupTabs(tablist, { onSelect } = {}) {
  const tabs = $$('[role="tab"]', tablist);
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

  const select = (index, { focus = false } = {}) => {
    tabs.forEach((t, i) => {
      const on = i === index;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (panels[i]) {
        panels[i].hidden = !on;
        panels[i].removeAttribute('data-hidden-tab');
      }
    });
    if (focus) tabs[index].focus();
    onSelect?.(index, panels[index]);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select((next + tabs.length) % tabs.length, { focus: true });
    });
  });

  const initial = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  select(initial);
  return { select, tabs, panels };
}

/* ------------------------------------------------------------------ */
/* Case files — How it works / Hard calls / Decisions                  */
/* ------------------------------------------------------------------ */

export function initCaseViews() {
  $$('[data-views]').forEach((views) => {
    const tablist = $('[role="tablist"]', views);
    if (tablist) setupTabs(tablist);
  });
}

/* ------------------------------------------------------------------ */
/* Hero product deck                                                   */
/* ------------------------------------------------------------------ */

export function initDeck() {
  const deck = $('[data-deck]');
  if (!deck) return;
  const cards = $$('[data-deck-card]', deck);
  const dots = $$('[data-deck-dot]', deck);
  if (cards.length < 2) return;
  deck.classList.add('is-stacked');

  let front = 0;
  let timer = 0;
  let paused = false;
  let visible = true;

  const render = () => {
    cards.forEach((card, i) => {
      const pos = (i - front + cards.length) % cards.length;
      card.style.setProperty('--pos', pos);
      card.classList.toggle('is-front', pos === 0);
      const link = $('a', card);
      link.tabIndex = pos === 0 ? 0 : -1;
      if (pos === 0) link.removeAttribute('aria-hidden');
      else link.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, i) => {
      if (i === front) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  };

  const show = (i) => {
    front = (i + cards.length) % cards.length;
    render();
  };

  const stop = () => window.clearInterval(timer);
  const start = () => {
    stop();
    if (reducedMotion.matches || paused || !visible) return;
    timer = window.setInterval(() => show(front + 1), 4500);
  };

  dots.forEach((d, i) =>
    d.addEventListener('click', () => {
      show(i);
      start();
    }),
  );

  // A back card brings itself forward instead of navigating.
  cards.forEach((card, i) => {
    $('a', card).addEventListener('click', (e) => {
      if (i !== front) {
        e.preventDefault();
        show(i);
        start();
      }
    });
  });

  deck.addEventListener('pointerenter', () => { paused = true; stop(); });
  deck.addEventListener('pointerleave', () => { paused = false; start(); });
  deck.addEventListener('focusin', () => { paused = true; stop(); });
  deck.addEventListener('focusout', (e) => {
    if (!deck.contains(e.relatedTarget)) { paused = false; start(); }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      visible ? start() : stop();
    }).observe(deck);
  }

  render();
  start();
}

/* ------------------------------------------------------------------ */
/* AI statement — "AI can generate code." types on scroll              */
/* ------------------------------------------------------------------ */

export function initStatement() {
  const st = $('[data-statement]');
  if (!st) return;
  const typed = $('[data-typed]', st);
  const text = typed?.dataset.typed || '';

  if (reducedMotion.matches) {
    st.classList.add('is-judged', 'is-led', 'is-typed');
    return;
  }
  st.classList.add('is-scrolly');

  let lastN = -1;
  onScroll(() => {
    const r = st.getBoundingClientRect();
    const vh = window.innerHeight;
    const span = vh * 0.5 + Math.max(1, r.height - vh);
    const p = clamp((vh * 0.5 - r.top) / span, 0, 1);
    const n = Math.round(clamp(p / 0.34, 0, 1) * text.length);
    if (n !== lastN && typed) {
      typed.textContent = text.slice(0, n);
      lastN = n;
    }
    st.classList.toggle('is-typed', n >= text.length);
    st.classList.toggle('is-judged', p > 0.4);
    st.classList.toggle('is-led', p > 0.52);
  });
}

/* ------------------------------------------------------------------ */
/* Trust-boundary lab                                                  */
/* ------------------------------------------------------------------ */

function setupBoundary(bd) {
  const states = { before: JSON.parse(bd.dataset.before), after: JSON.parse(bd.dataset.after) };
  const zones = { model: $('[data-zone="model"]', bd), code: $('[data-zone="code"]', bd) };
  const items = Object.fromEntries($$('[data-item]', bd).map((el) => [el.dataset.item, el]));
  const buttons = $$('[data-bd-state]', bd);
  let current = bd.dataset.state || 'after';
  let touched = false;

  const apply = (name, animate) => {
    const state = states[name];
    const first = new Map(Object.entries(items).map(([k, el]) => [k, el.hidden ? null : el.getBoundingClientRect()]));

    const placed = new Set();
    for (const zone of ['model', 'code']) {
      for (const key of state[zone]) {
        const el = items[key];
        if (!el) continue;
        zones[zone].appendChild(el);
        el.hidden = false;
        placed.add(key);
      }
    }
    Object.entries(items).forEach(([k, el]) => {
      if (!placed.has(k)) el.hidden = true;
    });
    for (const zone of ['model', 'code']) {
      zones[zone].toggleAttribute('data-empty', state[zone].length === 0);
    }

    bd.dataset.state = name;
    current = name;
    buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.bdState === name)));

    if (!animate || reducedMotion.matches) return;
    Object.entries(items).forEach(([k, el]) => {
      if (el.hidden) return;
      const last = el.getBoundingClientRect();
      const from = first.get(k);
      el.getAnimations().forEach((a) => a.cancel());
      if (from) {
        const dx = from.left - last.left;
        const dy = from.top - last.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        const crossed = Math.abs(dx) > 40;
        el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            ...(crossed ? [{ transform: `translate(${dx / 2}px, ${dy / 2 - 18}px) scale(1.04)`, offset: 0.5 }] : []),
            { transform: 'none' },
          ],
          { duration: crossed ? 820 : 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
        if (crossed) el.classList.add('is-crossing'), window.setTimeout(() => el.classList.remove('is-crossing'), 1400);
      } else {
        el.animate([{ opacity: 0, transform: 'translateY(10px) scale(0.96)' }, { opacity: 1, transform: 'none' }], {
          duration: 520,
          delay: 260,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        });
      }
    });
  };

  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      touched = true;
      if (b.dataset.bdState !== current) apply(b.dataset.bdState, true);
    }),
  );
  // Radio-group arrow keys.
  buttons.forEach((b, i) =>
    b.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const next = buttons[(i + 1) % buttons.length];
      next.focus();
      next.click();
    }),
  );

  // Reserve the taller of the two states so the page never shifts when the
  // line moves (measured only while the panel is rendered).
  const stage = $('.bd-stage', bd);
  const lockHeight = () => {
    if (!bd.offsetParent) return;
    const keep = current;
    stage.style.minHeight = '';
    apply('before', false);
    const a = stage.offsetHeight;
    apply('after', false);
    const b = stage.offsetHeight;
    apply(keep, false);
    stage.style.minHeight = `${Math.max(a, b)}px`;
  };
  bd.lockHeight = lockHeight;
  let rt = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(rt);
    rt = window.setTimeout(lockHeight, 150);
  });

  // First view: start at "before" and let the line move by itself.
  if (!reducedMotion.matches) {
    apply('before', false);
    // Scrolled into view, the line moves to its final place; scroll back
    // above the lab and it returns, so the story replays in reverse.
    let timer = 0;
    new IntersectionObserver(
      ([e]) => {
        if (touched) return;
        window.clearTimeout(timer);
        if (e.isIntersecting && current === 'before') timer = window.setTimeout(() => apply('after', true), 700);
        else if (!e.isIntersecting && e.boundingClientRect.top > 0 && current === 'after') apply('before', true);
      },
      { threshold: 0.45 },
    ).observe(bd);
  } else {
    apply('after', false);
  }
  lockHeight();
}

export function initLab() {
  const lab = $('[data-lab]');
  if (!lab) return;
  const tablist = $('[role="tablist"]', lab);
  const tabs = setupTabs(tablist, {
    onSelect: (i, panel) => $('[data-boundary]', panel)?.lockHeight?.(),
  });
  $$('[data-boundary]', lab).forEach(setupBoundary);

  const selectById = (id) => {
    const i = tabs.panels.findIndex((p) => p?.id === `ai-${id}`);
    if (i >= 0) tabs.select(i);
    return i >= 0;
  };

  // Any link to #ai-<id> (matrix, questions, deck, summary) opens that tab first.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#ai-"]');
    if (a) selectById(a.getAttribute('href').slice(4));
  });
  const fromHash = () => {
    if (location.hash.startsWith('#ai-')) selectById(location.hash.slice(4));
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
}

/* ------------------------------------------------------------------ */
/* Delivery pipeline                                                   */
/* ------------------------------------------------------------------ */

export function initPipeline() {
  const pipe = $('[data-pipe]');
  if (!pipe) return;
  const rail = $('[role="tablist"]', pipe);
  setupTabs(rail, {
    onSelect: (i) => rail.style.setProperty('--step', i),
  });
}

/* ------------------------------------------------------------------ */
/* Highlights filter — dims, never hides, so the index keeps its shape */
/* ------------------------------------------------------------------ */

export function initHighlights() {
  const buttons = $$('[data-hl-filter]');
  const grid = $('[data-hl-grid]');
  if (!buttons.length || !grid) return;
  const items = $$('[data-hl-tag]', grid);

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      const tag = btn.dataset.hlFilter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      grid.classList.toggle('is-filtered', tag !== 'all');
      items.forEach((it) => it.classList.toggle('is-match', tag === 'all' || it.dataset.hlTag === tag));
    }),
  );
  items.forEach((it) => it.classList.add('is-match'));
}

/* ------------------------------------------------------------------ */
/* Systems map — light up one project's services                       */
/* ------------------------------------------------------------------ */

export function initSystems() {
  const map = $('[data-systems]');
  if (!map) return;
  const buttons = $$('[data-sys-project]', map);
  const items = $$('[data-sys-by]', map);
  let pinned = null;

  const light = (id) => {
    map.classList.toggle('is-focused', Boolean(id));
    items.forEach((it) => it.classList.toggle('is-on', Boolean(id) && it.dataset.sysBy.split(' ').includes(id)));
    buttons.forEach((b) => b.classList.toggle('is-lit', b.dataset.sysProject === id));
  };

  buttons.forEach((b) => {
    const id = b.dataset.sysProject;
    b.addEventListener('click', () => {
      pinned = pinned === id ? null : id;
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.sysProject === pinned)));
      light(pinned);
    });
    if (finePointer.matches) {
      b.addEventListener('pointerenter', () => light(id));
      b.addEventListener('pointerleave', () => light(pinned));
    }
  });
}
