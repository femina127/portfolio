// Motion: reveals, count-ups, scroll-scrubbed text, magnetic buttons, tilt,
// and the approach section's clip reveal + sticky code stage.

import { $, $$, reducedMotion, finePointer, clamp, pad, onceVisible, onScroll } from './dom.js';

export function initReveals() {
  const items = $$('.reveal');
  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        // In on the way down; out again only when it drops below the
        // viewport (scrolling back up), so the motion plays in reverse.
        if (e.isIntersecting) e.target.classList.add('is-in');
        else if (e.boundingClientRect.top > 0) e.target.classList.remove('is-in');
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
  );
  items.forEach((el) => io.observe(el));
}

export function initCountUps() {
  if (reducedMotion.matches) return;
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const final = el.textContent;
    const fmt = (n) => `${prefix}${Math.round(n).toLocaleString('en-US')}${suffix}`;
    el.textContent = fmt(0);
    onceVisible(
      el,
      () => {
        const t0 = performance.now() + 250;
        const dur = 1600;
        const frame = (now) => {
          const t = clamp((now - t0) / dur, 0, 1);
          const k = 1 - Math.pow(2, -10 * t);
          el.textContent = t >= 1 ? final : fmt(target * k);
          if (t < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      },
      { threshold: 0.35 },
    );
  });
}

export function initScrub() {
  const blocks = $$('[data-scrub]');
  if (!blocks.length) return;
  if (reducedMotion.matches) {
    blocks.forEach((b) => $$('.sw', b).forEach((w) => w.classList.add('is-lit')));
    return;
  }
  const sets = blocks.map((b) => ({ el: b, words: $$('.sw', b), lit: -1 }));
  onScroll(() => {
    const vh = window.innerHeight;
    sets.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      const progress = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.38), 0, 1);
      const lit = Math.round(progress * s.words.length);
      if (lit === s.lit) return;
      s.lit = lit;
      s.words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
    });
  });
}

export function initMagnetic() {
  if (!finePointer.matches || reducedMotion.matches) return;
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.setProperty('--mx', `${(dx * 0.22).toFixed(1)}px`);
      el.style.setProperty('--my', `${(dy * 0.32).toFixed(1)}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  });
}

export function initTilt() {
  if (!finePointer.matches || reducedMotion.matches) return;
  $$('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}

export function initApproach() {
  const section = $('[data-approach]');
  if (!section) return;
  const inner = $('.approach-inner', section);
  const principles = $$('[data-principle]', section);
  const list = $('.principles', section);
  const windows = $$('[data-code-stage] .code-window', section);
  const indexEl = $('[data-code-index]', section);

  // The light panel opens out to full width as it arrives.
  if (!reducedMotion.matches) {
    onScroll(() => {
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh * 0.9), 0, 1);
      const inset = (1 - p) * Math.min(48, window.innerWidth * 0.04);
      inner.style.setProperty('--inset', `${inset.toFixed(1)}px`);
      inner.style.setProperty('--inset-r', `${((1 - p) * 32).toFixed(1)}px`);
    });
  }

  // Inspector: pick a principle (click, hover on fine pointers, keyboard focus)
  // and the code stage shows its sketch.
  let current = -1;
  const activate = (i) => {
    if (i === current) return;
    current = i;
    principles.forEach((p, k) => {
      p.classList.toggle('is-active', k === i);
      $('[data-principle-btn]', p)?.setAttribute('aria-expanded', String(k === i));
    });
    windows.forEach((w, k) => w.classList.toggle('is-active', k === i));
    list.classList.add('has-active');
    if (indexEl) indexEl.textContent = pad(i + 1);
  };
  principles.forEach((p, k) => {
    const btn = $('[data-principle-btn]', p);
    btn?.addEventListener('click', () => activate(k));
    btn?.addEventListener('focus', () => activate(k));
    if (finePointer.matches) p.addEventListener('pointerenter', () => activate(k));
  });
  activate(0);
}
