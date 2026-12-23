// Motion for a project page. Each piece acts out what it shows:
//
//   title      the name sets itself letter by letter
//   slice      a request keeps travelling down the product's stack and back
//   facts      each fact resolves out of noise
//   problem    the problem statement is "read" word by word
//   break it   the failure plays when you arrive; inject it again any time
//   lists      owned work, hard calls and decisions rise in
//   model      the trust boundary draws, then the diff applies line by line
//   built      (School ERP) the git graph draws step by step; the selected
//              step follows the scroll, or the one you point at
//   next       the next project's name slides in, ready to be opened
//
// Every entrance plays whenever its block comes into view, from below or
// from above, and rewinds as it leaves (see replay.js). Under
// prefers-reduced-motion everything is shown in its final state.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { $, $$, reducedMotion } from './dom.js';
import { sceneTimeline } from './motion.js';
import { splitChars, splitWords } from './split.js';
import { replay, onView, whenReady } from './replay.js';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

const RM = reducedMotion.matches;
const pad = (n) => String(n).padStart(2, '0');

/** The stack slice: layers settle, then a request runs down and back, again and again. */
function sliceLoop(slice) {
  const layers = $$('[data-sl]', slice);
  const pkt = $('[data-slice-pkt]', slice);
  if (!layers.length || !pkt) return;
  const mid = (layers.length - 1) / 2;
  replay(slice, gsap.timeline().fromTo(layers, {
    y: (k) => (k - mid) * 22, x: (k) => (k % 2 ? 26 : -26), opacity: 0,
  }, {
    y: 0, x: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.06,
  }, 0.3));
  const n = layers.length;
  const run = gsap.timeline({ repeat: -1, repeatDelay: 1.4, delay: 1.4, defaults: { ease: 'none' } });
  run.fromTo(pkt, { top: '0%', opacity: 0 }, { top: '100%', opacity: 1, duration: 1.1 }, 0)
    .to(pkt, { top: '0%', duration: 1.1, '--resp': 1 }, 1.25)
    .set(pkt, { opacity: 0, '--resp': 0 }, 2.4);
  layers.forEach((l, k) => {
    const down = ((k + 0.5) / n) * 1.1;
    const up = 1.25 + ((n - k - 0.5) / n) * 1.1;
    run.to(l, { '--hit': 1, duration: 0.08 }, down).to(l, { '--hit': 0, duration: 0.3 }, down + 0.08)
      .to(l, { '--hit': 1, duration: 0.08 }, up).to(l, { '--hit': 0, duration: 0.3 }, up + 0.08);
  });
  // Only run while it can be seen.
  ScrollTrigger.create({ trigger: slice, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? run.play() : run.pause()) });
}

function initHero() {
  const title = $('[data-pj-title]');
  if (!title) return;
  const chars = splitChars(title);
  const slice = $('.pj-hero [data-slice]');
  const rest = $$('.pj-back, .pj-meta, .pj-kicker, .pj-one, .pj-role > div');
  if (RM) return;
  replay(title, gsap.timeline()
    .fromTo(chars, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.035 }, 0.15));
  rest.forEach((el, i) => replay(el, gsap.timeline()
    .fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.3 + i * 0.07), { end: 'bottom top' }));
  if (slice) sliceLoop(slice);
  // The giant index number drifts as you leave the hero.
  gsap.to('.pj-ghost', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.pj-hero', start: 'top top', end: 'bottom top', scrub: true } });
}

function initFacts() {
  const wrap = $('[data-pj-facts]');
  if (!wrap || RM) return;
  const tl = gsap.timeline()
    .fromTo($$('.pj-fact', wrap), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, 0);
  $$('[data-fact]', wrap).forEach((f, i) => {
    const text = f.textContent;
    tl.to(f, { duration: 0.9, scrambleText: { text, chars: /\d/.test(text) ? '0123456789' : 'lowerCase', speed: 0.6 } }, 0.1 + i * 0.08);
  });
  replay(wrap, tl);
}

/** The problem is read word by word. */
function initProblem() {
  const q = $('[data-pj-quote]');
  if (!q || RM) return;
  const words = splitWords(q);
  replay(q, gsap.timeline()
    .fromTo(words, { opacity: 0.16 }, { opacity: 1, duration: 0.5, ease: 'power1.out', stagger: 0.045 }), { start: 'top 80%', end: 'bottom 20%' });
}

/** Try to break it: the failure plays on arrival; inject it again whenever. */
function initIncident() {
  const inc = $('[data-inc]');
  if (!inc) return;
  const svg = $('.viz', inc);
  const scene = svg ? sceneTimeline(svg) : gsap.timeline();
  const answer = $('.inc-a', inc);
  const btn = $('[data-inject]', inc);
  scene.pause(0);
  if (RM) {
    scene.progress(1);
    return;
  }
  const fire = () => {
    inc.classList.add('is-firing');
    btn?.setAttribute('aria-pressed', 'true');
    gsap.fromTo(answer, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, delay: scene.duration() * 0.85, overwrite: true });
    scene.restart();
    gsap.delayedCall(scene.duration(), () => {
      inc.classList.remove('is-firing');
      btn?.setAttribute('aria-pressed', 'false');
    });
  };
  btn?.addEventListener('click', fire);
  gsap.set(answer, { opacity: 0 });
  onView(inc, fire, () => {
    scene.reverse();
    gsap.to(answer, { opacity: 0, duration: 0.3, overwrite: true });
  }, { start: 'top 66%', end: 'bottom 25%' });
}

/** Lists rise in from whichever side they arrive and sink out the side they leave. */
function initItems() {
  const items = $$('[data-pj-item], [data-chip]');
  if (!items.length || RM) return;
  gsap.set(items, { opacity: 0, y: 28 });
  const show = (dir) => (b) => whenReady(() => gsap.fromTo(b, { opacity: 0, y: 28 * dir }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true }));
  const hide = (dir) => (b) => gsap.to(b, { opacity: 0, y: 28 * dir, duration: 0.4, ease: 'power2.in', stagger: 0.03, overwrite: true });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    end: 'bottom 10%',
    onEnter: show(1),
    onEnterBack: show(-1),
    onLeave: hide(-1),
    onLeaveBack: hide(1),
  });
}

/** The boundary as a diff, applied line by line. */
function diffTimeline(panel) {
  const tl = gsap.timeline({ paused: true });
  $$('[data-rv-line]', panel).forEach((l, k) => {
    const at = k * 0.08;
    tl.from(l, { opacity: 0, x: l.classList.contains('rv-l--add') ? 10 : -6, duration: 0.3, ease: 'power2.out' }, at);
    if (l.classList.contains('rv-l--del')) tl.fromTo(l, { '--strike': 0 }, { '--strike': 1, duration: 0.35, ease: 'power2.inOut' }, at + 0.25);
    if (l.classList.contains('rv-l--add')) tl.fromTo(l, { '--fill': 0 }, { '--fill': 1, duration: 0.45, ease: 'power2.out' }, at + 0.1);
  });
  const end = tl.duration();
  const comment = $('.rv-comment', panel);
  if (comment) tl.from(comment, { y: 14, opacity: 0, duration: 0.45 }, end - 0.1);
  tl.from($$('.rv-out', panel), { opacity: 0, x: -8, duration: 0.35, stagger: 0.25 }, end);
  return tl;
}

function initModel() {
  const trust = $('.pj-trust');
  const panel = $('[data-rv-panel]');
  if (RM) return;
  if (trust) {
    replay(trust, gsap.timeline()
      .fromTo('.pj-trust-line', { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: 'expo.inOut' }, 0)
      .fromTo('.pj-trust-col', { x: (i) => (i ? 30 : -30), opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.2), { start: 'top 78%', end: 'bottom 22%' });
  }
  if (panel) {
    replay(panel, diffTimeline(panel), { start: 'top 72%', end: 'bottom 25%' });
  }
}

function initNext() {
  const next = $('[data-pj-next]');
  if (!next || RM) return;
  const name = $('.pj-next-name', next);
  const chars = splitChars(name);
  replay(next, gsap.timeline()
    .fromTo(chars, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.03 }), { start: 'top 92%' });
}

/** How it was built: agents branch, I merge. */
function initGitFlow() {
  const gf = $('[data-gf]');
  if (!gf) return;
  const steps = $$('[data-gf-step]', gf);
  const detail = $('[data-gf-detail]', gf);
  const n = steps.length;
  let current = -1;
  let auto = 0;

  // Every step's detail sits in the same grid cell, so the strip's height is
  // the tallest one and never changes while scrolling (no layout shift).
  const details = steps.map((st, i) => {
    const p = document.createElement('p');
    const label = document.createElement('span');
    label.className = 'mono';
    label.textContent = `${pad(i + 1)} · ${$('.gf-stage', st)?.lastChild?.textContent || ''} — what the agents do`;
    p.append(label, $('.gf-ai', st)?.lastChild?.textContent || '');
    detail?.append(p);
    return p;
  });

  const set = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      s.classList.toggle('is-past', k < i);
    });
    details.forEach((p, k) => p.classList.toggle('is-on', k === i));
    if (!RM && detail) gsap.fromTo(details[i], { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, clearProps: 'opacity,transform' });
  };
  set(0);
  steps.forEach((s, i) => {
    s.addEventListener('pointerenter', () => set(i));
    s.addEventListener('pointermove', () => set(i));
    s.addEventListener('focus', () => set(i));
    s.addEventListener('click', () => set(i));
  });

  if (RM) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    // Scrolling moves the selection only when it reaches a new step, so a
    // step the visitor hovered stays selected.
    ScrollTrigger.create({
      trigger: gf,
      start: 'top 78%',
      end: 'bottom 62%',
      onUpdate: (self) => {
        const i = Math.min(n - 1, Math.floor(self.progress * n));
        if (i !== auto) set((auto = i));
      },
    });
    const tl = gsap.timeline();
    steps.forEach((s, i) => {
      const at = i * 0.22;
      tl.fromTo($('[data-gf-graph]', s), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.inOut' }, at)
        .fromTo($$('.gf-dot, .gf-gate', s), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.1, ease: 'back.out(3)' }, at + 0.2)
        .fromTo($$('.gf-agent', s), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }, at + 0.05)
        .fromTo($$('.gf-stage, .gf-me, .gf-proof', s), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' }, at + 0.2);
    });
    replay(gf, tl, { start: 'top 82%', end: 'bottom 18%' });
  });
  mm.add('(max-width: 1023px)', () => {
    steps.forEach((s) => replay(s, gsap.timeline()
      .fromTo(s, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' })));
  });
}

export function initProject() {
  if (!$('[data-project]')) return;
  initHero();
  initFacts();
  initProblem();
  initIncident();
  initItems();
  initModel();
  initGitFlow();
  initNext();
}
