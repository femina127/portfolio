// GSAP-powered layer: header theme over dark screens, the expanding work
// gallery, case files that open out of their gallery card, the highlights
// rail, and scroll-linked motion. Every effect has a purpose; all of it is
// skipped under prefers-reduced-motion (the behaviour still works).

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { $, $$, reducedMotion, finePointer } from './dom.js';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, MotionPathPlugin);

/* ------------------------------------------------------------------ */
/* Header turns dark while it floats over a dark screen                */
/* ------------------------------------------------------------------ */

export function initHeaderTheme() {
  const header = $('[data-header]');
  const darks = $$('[data-dark]');
  if (!header || !darks.length) return;
  const active = new Set();
  darks.forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 44px',
      end: 'bottom 44px',
      onToggle: (self) => {
        self.isActive ? active.add(el) : active.delete(el);
        header.classList.toggle('theme-dark', active.size > 0);
      },
    });
  });

  // Tabs, accordions and the case overlay change the page height; keep
  // every trigger's start and end in step with the new layout.
  let t = 0;
  let last = document.body.scrollHeight;
  new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - last) < 2) return;
    last = h;
    window.clearTimeout(t);
    t = window.setTimeout(() => ScrollTrigger.refresh(), 180);
  }).observe(document.body);
}

/* ------------------------------------------------------------------ */
/* Work gallery                                                        */
/* ------------------------------------------------------------------ */

export function initGallery() {
  const row = $('[data-gallery]');
  if (!row) return;
  const panels = $$('[data-gx]', row);
  const activate = (panel) => {
    if (panel.classList.contains('is-active')) return;
    panels.forEach((p) => p.classList.toggle('is-active', p === panel));
  };
  panels.forEach((panel) => {
    panel.addEventListener('click', (e) => {
      if (!panel.classList.contains('is-active')) {
        e.preventDefault();
        activate(panel);
      }
    });
    panel.addEventListener('focusin', () => activate(panel));
    if (finePointer.matches) {
      let t = 0;
      panel.addEventListener('pointerenter', () => {
        t = window.setTimeout(() => activate(panel), 90);
      });
      panel.addEventListener('pointerleave', () => window.clearTimeout(t));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Case files — a full-screen sheet that grows out of the card         */
/* ------------------------------------------------------------------ */

export function initCaseFiles() {
  const box = $('[data-case-files]');
  if (!box) return;
  document.body.appendChild(box); // outside <main>, so the page can go inert
  const cases = $$('[data-case]', box);
  const background = [$('main'), $('[data-header]'), $('.site-footer')].filter(Boolean);
  let opener = null;
  let current = null;

  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');

  const cardFor = (id) => $(`[data-gallery] [data-open-case="${id}"]`)?.closest('[data-gx]');
  const insetFrom = (el) => {
    if (!el) return 'inset(12% 8% 12% 8% round 26px)';
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) return 'inset(12% 8% 12% 8% round 26px)';
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, vw - r.right)}px ${Math.max(0, vh - r.bottom)}px ${Math.max(0, r.left)}px round 26px)`;
  };

  const show = (id) => {
    const target = cases.find((c) => c.id === `case-${id}`);
    if (!target) return false;
    cases.forEach((c) => c.classList.toggle('is-current', c === target));
    box.setAttribute('aria-labelledby', `${id}-title`);
    current = id;
    box.scrollTop = 0;
    return true;
  };

  const open = (id, from) => {
    if (!show(id)) return;
    opener = from || document.activeElement;
    box.classList.add('is-open');
    document.documentElement.classList.add('has-case');
    background.forEach((el) => (el.inert = true));
    history.replaceState(null, '', `#case-${id}`);
    const close = $('.is-current [data-cf-close]', box);
    if (!reducedMotion.matches) {
      gsap.fromTo(box, { clipPath: insetFrom(cardFor(id)) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.85, ease: 'expo.inOut', clearProps: 'clipPath' });
      gsap.from($('.is-current .case-sheet', box), { y: 60, opacity: 0, duration: 0.9, delay: 0.25, ease: 'expo.out' });
    }
    close?.focus({ preventScroll: true });
    ScrollTrigger.refresh();
  };

  const closeBox = () => {
    if (!box.classList.contains('is-open')) return;
    const done = () => {
      box.classList.remove('is-open');
      document.documentElement.classList.remove('has-case');
      background.forEach((el) => (el.inert = false));
      history.replaceState(null, '', '#work');
      opener?.focus?.({ preventScroll: true });
    };
    if (reducedMotion.matches) return done();
    gsap.to(box, { clipPath: insetFrom(cardFor(current)), duration: 0.6, ease: 'expo.inOut', onComplete: () => { done(); gsap.set(box, { clearProps: 'clipPath' }); } });
  };

  // Any link to a case — gallery, matrix, questions, summary, next-case — opens it.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#case-"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href').slice(6);
    if (!cases.some((c) => c.id === `case-${id}`)) return;
    e.preventDefault();
    if (box.classList.contains('is-open')) {
      if (!reducedMotion.matches) gsap.fromTo($('.case-sheet', $(`#case-${id}`)), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' });
      show(id);
      history.replaceState(null, '', `#case-${id}`);
      $('.is-current [data-cf-close]', box)?.focus({ preventScroll: true });
    } else {
      open(id, a);
    }
  });
  $$('[data-cf-close]', box).forEach((b) => b.addEventListener('click', closeBox));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.classList.contains('is-open')) closeBox();
  });
  if (location.hash.startsWith('#case-')) open(location.hash.slice(6));
}

/* ------------------------------------------------------------------ */
/* Highlights rail                                                     */
/* ------------------------------------------------------------------ */

export function initHighlightsRail() {
  const rail = $('[data-hl-grid]');
  if (!rail) return;
  const step = () => {
    const card = $('.hl', rail);
    return card ? (card.offsetWidth + 14) * Math.max(1, Math.floor(rail.clientWidth / (card.offsetWidth + 14))) : 320;
  };
  $('[data-hl-prev]')?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reducedMotion.matches ? 'auto' : 'smooth' }));
  $('[data-hl-next]')?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reducedMotion.matches ? 'auto' : 'smooth' }));
  // A filter brings its first match into view.
  $$('[data-hl-filter]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const tag = btn.dataset.hlFilter;
      const first = tag === 'all' ? $('.hl', rail) : $(`.hl[data-hl-tag="${CSS.escape(tag)}"]`, rail);
      if (first) rail.scrollTo({ left: first.offsetLeft - rail.offsetLeft - 2, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }),
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-linked motion — every piece is scrubbed or toggled both ways, */
/* so scrolling back up plays it in reverse.                            */
/* ------------------------------------------------------------------ */

const GLYPHS = '01{}<>/=+*[];_';

// The five engineering questions, each acted out by its own scene.
export function sceneTimeline(svg) {
  const q = (sel) => svg.querySelector(sel);
  const qa = (sel) => svg.querySelectorAll(sel);
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
  const show = (el, at, d = 0.3) => tl.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: d }, at);
  switch (svg.dataset.viz) {
    case 'dedupe': {
      tl.set([q('.v-p1'), q('.v-p2')], { x: 0, opacity: 1 }, 0);
      tl.to(q('.v-p1'), { x: 118, duration: 1 }, 0);
      tl.to(q('.v-p1'), { opacity: 0, duration: 0.2 }, 1);
      show(q('.v-ok'), 1);
      show(q('.v-n1'), 1.1);
      tl.to(q('.v-p2'), { x: 100, duration: 0.9, ease: 'power1.in' }, 1.3);
      tl.to(q('.v-p2'), { x: 74, y: -16, opacity: 0, duration: 0.5, ease: 'power2.out' }, 2.2);
      show(q('.v-bad'), 2.2);
      break;
    }
    case 'lock': {
      const [w1, w2] = qa('.v-wire');
      tl.fromTo(q('.v-pa'), { x: 0, y: 0 }, { motionPath: { path: w1, align: w1, alignOrigin: [0.5, 0.5], end: 1 }, duration: 1 }, 0);
      tl.fromTo(q('.v-lock'), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3 }, 1);
      tl.fromTo(q('.v-pb'), { x: 0, y: 0 }, { motionPath: { path: w2, align: w2, alignOrigin: [0.5, 0.5], end: 0.78 }, duration: 1 }, 0.55);
      show(q('.v-bad'), 1.55);
      tl.to(q('.v-pb'), { opacity: 0, duration: 0.4 }, 1.8);
      break;
    }
    case 'reconcile': {
      tl.fromTo(q('.v-cb'), { x: 0, opacity: 1 }, { x: -64, duration: 0.8, ease: 'none' }, 0);
      tl.to(q('.v-cb'), { opacity: 0, duration: 0.3 }, 0.6);
      show(q('.v-lost'), 0.7);
      tl.fromTo(q('.v-cron'), { rotate: 0 }, { rotate: 360, svgOrigin: '38 84', duration: 1 }, 1.1);
      tl.fromTo(q('.v-draw'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 }, 1.5);
      show(q('.v-fetch'), 1.7);
      show(q('.v-ok'), 2.5);
      break;
    }
    case 'confirm': {
      tl.fromTo(q('.v-sugg'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
      tl.fromTo(q('.v-strike'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4 }, 0.5);
      tl.fromTo(q('.v-cb'), { x: 0, opacity: 1 }, { x: 40, duration: 0.7 }, 0.9);
      tl.to(q('.v-cb'), { x: 0, duration: 0.6 }, 1.6);
      show(q('.v-ok'), 1.7);
      break;
    }
    case 'reprice': {
      tl.fromTo(q('.v-tag1'), { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }, 0);
      show(q('.v-sugg'), 0.4);
      tl.fromTo(q('.v-strike'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5 }, 1);
      tl.to(q('.v-tag1'), { opacity: 0.35, duration: 0.3 }, 1.4);
      tl.fromTo(q('.v-tag2'), { x: -56, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }, 1.5);
      show(q('.v-ok'), 2.3);
      break;
    }
    case 'tenants': {
      tl.fromTo(q('.v-q'), { x: 0, opacity: 1 }, { x: 56, duration: 1, ease: 'power1.in' }, 0);
      tl.fromTo(q('.v-wall'), { opacity: 0.45 }, { opacity: 1, duration: 0.2 }, 1);
      tl.fromTo(q('.v-wall'), { attr: { 'stroke-width': 1.5 } }, { attr: { 'stroke-width': 4 }, duration: 0.25 }, 1);
      show(q('.v-bad'), 1.1);
      tl.to(q('.v-q'), { x: 0, opacity: 0, duration: 0.7 }, 1.3);
      break;
    }
    default:
  }
  return tl;
}

export function initQuestionScenes() {
  const scenes = $$('.viz[data-viz]');
  if (!scenes.length) return;
  const master = gsap.timeline({ paused: true });
  scenes.forEach((svg, i) => master.add(sceneTimeline(svg), i * 0.12));
  if (reducedMotion.matches) {
    master.progress(1);
    return;
  }
  ScrollTrigger.create({
    trigger: '.questions',
    start: 'top 82%',
    end: 'bottom 38%',
    scrub: 0.8,
    animation: master,
  });
}

export function initMotion() {
  if (reducedMotion.matches) return;

  // Headings rise line by line out of a mask — and sink back when you
  // scroll above them again.
  document.fonts.ready.then(() => {
    $$('.section-title, .sub-title, .contact-title').forEach((el) => {
      if (el.closest('.case-files')) return;
      el.classList.remove('reveal');
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
          }),
      });
    });
    ScrollTrigger.refresh();
  });

  // The headline compiles: each word decodes out of code glyphs.
  $$('.hero-title .wi').forEach((el, i) => {
    const text = el.textContent;
    gsap.to(el, { duration: 1.1, delay: 0.2 + i * 0.07, scrambleText: { text, chars: GLYPHS, speed: 0.5, revealDelay: 0.25 }, ease: 'none' });
  });

  // Leaving the hero: the lines slide apart like a diff, and slide back.
  $$('.hero-title .hl-line').forEach((line, i) => {
    gsap.to(line, {
      xPercent: i % 2 ? 9 : -7,
      opacity: 0.18,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: 0.5 },
    });
  });
  gsap.to('.hero-intro, .hero-actions, .hero-now, .stats', {
    y: -40,
    opacity: 0,
    stagger: 0.04,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom 25%', scrub: 0.5 },
  });

  // Dark screens power on: they grow from inset cards to the full frame.
  $$('.ai.theme-dark, .contact.theme-dark').forEach((screen) => {
    gsap.fromTo(
      screen,
      { scale: 0.94, opacity: 0.6 },
      { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: screen, start: 'top bottom', end: 'top 35%', scrub: true } },
    );
  });

  // The three products are dealt out of one stack as you scroll in.
  const gallery = $('[data-gallery]');
  if (gallery && window.innerWidth > 960) {
    const cards = $$('[data-gx]', gallery);
    gsap.fromTo(
      cards,
      { x: (i, el) => -(el.offsetLeft - cards[0].offsetLeft) * 0.9, rotate: (i) => -i * 2.5, y: (i) => i * 14 },
      {
        x: 0,
        rotate: 0,
        y: 0,
        ease: 'none',
        immediateRender: true,
        scrollTrigger: { trigger: gallery, start: 'top 92%', end: 'top 40%', scrub: 0.7, invalidateOnRefresh: true },
      },
    );
  }

  // "Let's build it right" moves with the scroll, not on a timer.
  const track = $('.contact .kinetic-track');
  if (track) {
    gsap.fromTo(track, { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  }

  // Highlights fan in from the right, card by card, tied to the scroll.
  gsap.fromTo('.beyond .hl', { x: (i) => 80 + i * 26 }, {
    x: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.beyond .hl-grid', start: 'top 100%', end: 'top 45%', scrub: 0.6 },
  });

  // Experience: a progress line draws through the years and lights each.
  const line = $('.timeline--h');
  const bar = $('.tl-progress');
  if (line && bar) {
    const items = $$('.tl-item', line);
    gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: line,
        start: 'top 78%',
        end: 'bottom 60%',
        scrub: 0.5,
        onUpdate: (self) => items.forEach((it, i) => it.classList.toggle('is-lit', self.progress >= i / items.length + 0.02)),
      },
    });
  }
}
