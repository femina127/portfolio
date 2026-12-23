// Home page motion — "Trace": one full-stack request, db → pixels.
// Each section acts out what it shows:
//
//   hero      the name renders through the stack: a JSON field (api) flies
//             into layout boxes (layout), then paints (paint). Scrolling away
//             peels it back to its wireframe and repaints on the way up; once
//             the name has left the screen, it renders again when it returns.
//   stack     pinned: a request drops through six layers, lighting each one
//             and its skills, then the response climbs back with 200 OK
//   work      a pinned horizontal run; each card tilts in while its console
//             acts out the failure that system survives (replayable)
//   rail      a fixed trace waterfall; each span fills as you read it
//   headings  words rise out of masks
//   ai        the equation (switch a term off) and a git graph that draws in
//             (agents branch, I merge); the selected step follows the scroll
//   path      the career staircase climbs step by step
//   contact   the closing line assembles; the footer rises and completes
//
// Two kinds of motion, both of which work in either scroll direction:
//   - scroll-linked (pins, the horizontal run, the hero peel): position
//     follows the scrollbar, so scrolling back simply runs it backwards;
//   - entrances (replay.js): they play whenever a block comes into view,
//     from below or from above, and rewind as it leaves on either edge.
// Under prefers-reduced-motion the page is static and fully usable.

import { gsap } from 'gsap';
import { pageReady } from './loader.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { $, $$, reducedMotion } from './dom.js';
import { sceneTimeline } from './motion.js';
import { splitWords, splitChars } from './split.js';
import { replay, onView, whenReady } from './replay.js';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, DrawSVGPlugin);

const RM = reducedMotion.matches;

/** The pinned element `el` sits in, if any. A trigger inside a pin must say so
    (pinnedContainer), or a refresh while scrolled past that pin — a deep link,
    a restored scroll, a resize — measures it a whole pin-length too far down. */
const pinnedIn = (el) => el.closest('.pin-spacer')?.firstElementChild || undefined;
const HZ_QUERY = '(min-width: 1024px) and (min-height: 620px)';
const pad = (n) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ */
/* 00 Hero — the name renders through the stack                        */
/* ------------------------------------------------------------------ */

function initHero() {
  const name = $('[data-hero-name]');
  if (!name) return;
  const chars = splitChars(name);
  const src = $('[data-hero-src]');
  const srcChars = splitChars($('[data-src-name]'));
  const box = $('[data-hero-box]');
  const pipe = $$('[data-hero-pipe] li');
  const setPipe = (k) => pipe.forEach((li, i) => {
    li.classList.toggle('is-on', i <= k);
    li.classList.toggle('is-now', i === k);
  });
  const sizeLabel = () => {
    const r = name.getBoundingClientRect();
    const out = $('[data-box-size]', box);
    if (out) out.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
  };
  sizeLabel();
  window.addEventListener('resize', sizeLabel, { passive: true });

  if (RM) return setPipe(3);

  const hero = name.closest('.hero');
  const ease = 'expo.out';

  let nameTl = null;
  // Scrolling away peels the painted name back to its layout boxes, and
  // repaints it on the way up. It drives its own variable (--peel), so it
  // runs all the time, alongside any intro.
  gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=55%',
      scrub: 0.6,
      onUpdate: (self) => {
        if (!nameTl?.isActive()) setPipe(self.progress > 0.7 ? 1 : self.progress > 0.15 ? 2 : 3);
      },
    },
  })
    .fromTo(chars, { '--peel': 0 }, { '--peel': 1, ease: 'none', duration: 0.6, stagger: { each: 0.03, from: 'edges' } }, 0)
    .fromTo(box, { '--box-peel': 0 }, { '--box-peel': 1, ease: 'none', duration: 0.2 }, 0.1);

  /** The name renders: the JSON field types in, each letter flies from its
      twin in the field into its layout box (FLIP), then paints. */
  const renderName = (tl, at) => {
    gsap.set(src, { opacity: 1 });
    gsap.set(chars, { x: 0, y: 0, scale: 1 });
    const from = chars.map((c, i) => {
      const a = c.getBoundingClientRect();
      const b = srcChars[i]?.getBoundingClientRect() || a;
      return {
        x: b.left + b.width / 2 - (a.left + a.width / 2),
        y: b.top + b.height / 2 - (a.top + a.height / 2),
        s: Math.max(0.05, b.height / a.height),
      };
    });
    gsap.set(chars, { '--paint': 0, opacity: 0 });
    gsap.set(srcChars, { opacity: 0 });
    tl.add(() => setPipe(0), at)
      // api: the field types in
      .fromTo($$('.hs-p, .hs-k', src), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.04 }, at)
      .to(srcChars, { opacity: 1, duration: 0.01, stagger: 0.03 }, at + 0.15)
      .add(() => setPipe(1), at + 0.15)
      // layout: letters fly from the field into their boxes
      .add(() => setPipe(2), at + 0.6)
      .fromTo(chars, {
        x: (i) => from[i].x, y: (i) => from[i].y, scale: (i) => from[i].s, opacity: 0,
      }, {
        x: 0, y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'expo.inOut', stagger: 0.035,
      }, at + 0.6)
      .to(srcChars, { opacity: 0, duration: 0.15, stagger: 0.035 }, at + 0.6)
      .to(src, { opacity: 0, duration: 0.3 }, at + 1.1)
      .fromTo(box, { '--box-in': 0, y: 6 }, { '--box-in': 1, y: 0, duration: 0.4 }, at + 0.85)
      // paint
      .add(() => setPipe(3), at + 1.4)
      .to(chars, { '--paint': 1, duration: 0.55, ease: 'power2.out', stagger: 0.03 }, at + 1.4)
      .to(box, { '--box-in': 0, duration: 0.4 }, at + 1.85);
    return tl;
  };

  // The rest of the hero: each block replays on its own when it comes back.
  const pipeTo = { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease };
  const reqTl = (tl) => tl
    .fromTo('[data-req] > *', { opacity: 0, x: -10 }, { opacity: 1, x: 0, stagger: 0.07, duration: 0.5, ease }, 0)
    .fromTo(pipe, { opacity: 0, y: -6 }, pipeTo, 0.05);
  const roleTl = (tl) => tl.fromTo('.hero-role', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease }, 0);
  const colsTl = (tl) => tl
    .fromTo('.hero-cols', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease }, 0)
    .fromTo('.resp-h > div', { opacity: 0, x: 14 }, { opacity: 1, x: 0, stagger: 0.05, duration: 0.55, ease }, 0.15)
    .fromTo('.hero-proof li', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.6, ease }, 0.3)
    .to('[data-status]', { duration: 0.6, scrambleText: { text: '200 OK', chars: '0123456789', speed: 0.7 } }, 0.1);
  let managed = false;
  const manage = (shown) => {
    if (managed) return;
    managed = true;
    replay($('[data-req]'), reqTl(gsap.timeline()), { shown, end: 'bottom top' });
    replay($('.hero-role'), roleTl(gsap.timeline()), { shown });
    replay($('.hero-cols'), colsTl(gsap.timeline()), { shown });
  };

  // The name renders again whenever it comes back into view after leaving it.
  let armed = true;
  const resetName = () => {
    armed = true;
    nameTl?.kill();
    nameTl = null;
    manage(true); // if the first intro was cut short, its blocks settle now
    gsap.set(chars, { opacity: 0, '--paint': 0, x: 0, y: 0, scale: 1 });
    gsap.set(src, { opacity: 0 });
    gsap.set(box, { '--box-in': 0 });
    setPipe(-1);
  };
  const playName = () => {
    if (!armed) return;
    armed = false;
    nameTl = renderName(gsap.timeline({ defaults: { ease } }), 0);
  };

  gsap.set(chars, { opacity: 0 });
  whenReady(() => {
    const inView = name.getBoundingClientRect().bottom > window.innerHeight * 0.12
      && name.getBoundingClientRect().top < window.innerHeight * 0.88;
    if (inView) {
      // First arrival: the whole hero plays as one choreography.
      armed = false;
      const tl = gsap.timeline({ delay: 0.2, defaults: { ease }, onComplete: () => manage(true) });
      reqTl(tl);
      renderName(tl, 0.15);
      tl.add(roleTl(gsap.timeline()), 1.3)
        .add(colsTl(gsap.timeline()), 1.45);
      nameTl = tl;
    } else {
      // Opened further down (a deep link, a restored scroll): everything waits.
      resetName();
    }
    ScrollTrigger.create({ trigger: name, start: 'top bottom', end: 'bottom top', onLeave: resetName, onLeaveBack: resetName });
    ScrollTrigger.create({ trigger: name, start: 'top 88%', end: 'bottom 12%', onEnter: playName, onEnterBack: playName });
  });
}

/* ------------------------------------------------------------------ */

function initRail() {
  const rail = $('[data-rail]');
  const spans = $$('[data-span]');
  if (!rail || !spans.length) return;
  const links = $$('[data-trace-link]', rail);
  spans.forEach((sec, i) => {
    const link = links[i];
    if (!link) return;
    // The last span can never reach 'bottom 55%' (the page ends first), so it
    // completes at the very bottom of the page instead.
    const last = i === spans.length - 1;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: last ? 'bottom bottom' : 'bottom 55%',
      onUpdate: (self) => link.style.setProperty('--p', self.progress.toFixed(3)),
      onToggle: (self) => {
        link.classList.toggle('is-active', self.isActive);
        if (self.isActive) rail.classList.toggle('is-dark', sec.hasAttribute('data-dark'));
      },
      onLeave: () => link.style.setProperty('--p', '1'),
      onLeaveBack: () => link.style.setProperty('--p', '0'),
    });
  });
}

function initSpanLines() {
  $$('[data-span-line]').forEach((line) => {
    const sec = line.closest('section');
    if (RM) return line.style.setProperty('--p', '1');
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 80%',
      end: 'bottom bottom',
      pinnedContainer: pinnedIn(line),
      onUpdate: (self) => line.style.setProperty('--p', self.progress.toFixed(3)),
    });
  });
}

function initHeadings() {
  if (RM) return;
  // Headings: words rise out of their masks, whichever way they arrive.
  $$('[data-split]').forEach((h) => {
    const words = splitWords(h);
    const tl = gsap.timeline()
      .fromTo(words, { yPercent: 108, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 0.95, ease: 'expo.out', stagger: 0.06 });
    replay(h, tl, { pinnedContainer: pinnedIn(h), start: 'top 90%', end: 'bottom 10%' });
  });
  // Body blocks: a gentle rise.
  $$('.path-meta, .certs-row, .ai-tools, .contact-lead, .contact-reach').forEach((el) => {
    const tl = gsap.timeline()
      .fromTo(el, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' });
    replay(el, tl, { pinnedContainer: pinnedIn(el) });
  });
}

/* ------------------------------------------------------------------ */
/* 01 Stack — a request drops through every layer                      */
/* ------------------------------------------------------------------ */

function initStack() {
  const stk = $('[data-stk]');
  if (!stk) return;
  const sec = stk.closest('section');
  const layers = $$('[data-stl]', stk);
  const wire = $('.stk-wire', stk);
  const pkt = $('[data-stk-pkt]', stk);
  const trail = $('[data-stk-trail]', stk);
  const status = $('[data-stk-status]', stk);
  const foot = $('.stk-foot', stk);
  const n = layers.length;
  if (RM) {
    stk.classList.add('is-static');
    return;
  }
  // Distance from the top of the wire to the middle of a layer.
  const yOf = (l) => l.getBoundingClientRect().top - wire.getBoundingClientRect().top + l.offsetHeight / 2;
  const say = (t) => { if (status.textContent !== t) status.textContent = t; };

  const stacked = () => {
    stk.classList.add('is-stacked');
    layers.forEach((l) => {
      const tl = gsap.timeline()
        .fromTo(l, { '--lit': 0, '--act': 0 }, { '--lit': 1, '--act': 1, duration: 0.6, ease: 'power2.out' }, 0)
        .fromTo($$('.stl-skills li', l), { y: 6, opacity: 0.2 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.35, ease: 'power2.out' }, 0.2);
      replay(l, tl, { start: 'top 86%', end: 'bottom 14%' });
    });
    return () => stk.classList.remove('is-stacked');
  };

  const mm = gsap.matchMedia();
  mm.add(HZ_QUERY, () => {
    // The whole tower must fit while pinned, or it stacks like on phones.
    if (sec.offsetHeight > window.innerHeight + 4) return stacked();
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 1.7)}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: () => {
          const t = tl.time();
          if (t < 0.5) say('GET /femina-suma');
          else if (t < n + 0.2) say(`→ ${$('.stl-k', layers[Math.min(n - 1, Math.floor(t - 0.3))]).textContent.toLowerCase()}`);
          else say('← 200 OK');
        },
      },
    });
    tl.fromTo(pkt, { y: 0, opacity: 0 }, { opacity: 1, duration: 0.2 }, 0);
    layers.forEach((l, k) => {
      tl.to(pkt, { y: () => yOf(l), duration: 0.8, ease: 'power1.inOut' }, k + 0.2)
        .to(trail, { scaleY: () => yOf(l) / wire.offsetHeight, duration: 0.8, ease: 'power1.inOut' }, k + 0.2)
        .fromTo(l, { '--lit': 0, '--act': 0 }, { '--lit': 1, '--act': 1, duration: 0.35 }, k + 0.85)
        .fromTo($$('.stl-skills li', l), { y: 8, opacity: 0.2 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.3, ease: 'power2.out' }, k + 0.9);
      // The request moves on: the last layer keeps its fill, loses the spotlight.
      if (k) tl.to(layers[k - 1], { '--act': 0, duration: 0.35 }, k + 0.85);
    });
    // The response travels back up, every layer answering on the way.
    tl.to(stk, { '--resp': 1, duration: 0.25 }, n + 0.3)
      .to(pkt, { y: 0, duration: 1.1, ease: 'power2.inOut' }, n + 0.35)
      .to(trail, { scaleY: 0, duration: 1.1, ease: 'power2.inOut' }, n + 0.35)
      .to(layers, { '--act': 1, duration: 0.2, stagger: { each: 0.16, from: 'end' } }, n + 0.4)
      .fromTo(foot, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, n + 1.2);
    return () => gsap.set([pkt, trail, stk, ...layers], { clearProps: 'all' });
  });
  mm.add(`not all and ${HZ_QUERY}`, stacked);
}

/* ------------------------------------------------------------------ */
/* 02 Work — each card acts out its failure                            */
/* ------------------------------------------------------------------ */

/** A card's incident: the question, the failure acted out, then the fix.
    It plays in real time whenever the card is in view (see replay.js). */
function incident(card, where) {
  const box = $('[data-incident]', card);
  const tl = gsap.timeline();
  if (!box) {
    const rows = $$('[data-log]', card);
    if (!rows.length) return null;
    tl.fromTo(rows, { y: 26, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power2.out' });
    return replay(where.trigger, tl, where);
  }
  const svg = $('.viz', box);
  const scene = svg ? sceneTimeline(svg) : gsap.timeline();
  tl.fromTo(box, { '--done': 0 }, { '--done': 0, duration: 0.01 }, 0)
    .fromTo($('.wc-q', box), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
    .add(scene, 0.35)
    .fromTo($('.wc-a', box), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }, '>-0.15')
    .to(box, { '--done': 1, duration: 0.25 }, '<');
  $('[data-replay]', box)?.addEventListener('click', () => tl.timeScale(1).play(0));
  return replay(where.trigger, tl, where);
}

function initWork() {
  const hz = $('[data-hz]');
  const track = hz && $('[data-hz-track]', hz);
  if (!track) return;
  const panels = $$('[data-hp]', track);
  let mm;

  const vertical = () => {
    if (RM) return;
    panels.forEach((p) => {
      const tl = gsap.timeline()
        .fromTo(p, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' });
      replay(p, tl, { start: 'top 92%', end: 'bottom 8%' });
      incident(p, { trigger: p, start: 'top 70%', end: 'bottom 30%' });
    });
  };

  // Every panel must fit the viewport, or nothing is cut: stack them instead.
  const fits = () => panels.every((p) => p.scrollHeight <= p.clientHeight + 2);

  const setup = () => {
    mm = gsap.matchMedia();
    mm.add(HZ_QUERY, () => {
      // Reduced motion: no pinned run, so the panels stack and all stay reachable.
      if (RM) {
        hz.classList.add('hz-stack');
        return () => hz.classList.remove('hz-stack');
      }
      hz.classList.remove('hz-stack');
      if (!fits()) {
        hz.classList.add('hz-stack');
        vertical();
        return () => hz.classList.remove('hz-stack');
      }
      const distance = () => track.scrollWidth - window.innerWidth;
      // Panels already on screen when the run starts (the first one, maybe the
      // edge of the second) never cross "left 100%" inside the run, so their
      // entrance is driven by the vertical scroll that brings the section in.
      const startX = panels.map((p) => p.getBoundingClientRect().left - track.getBoundingClientRect().left);
      const run = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: hz,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => gsap.set('[data-hz-bar]', { scaleX: self.progress }),
        },
      });
      // No scale in either entrance: every card reads at the same size.
      const incidents = panels.map((p, k) => {
        if (startX[k] < window.innerWidth * 0.9) {
          gsap.fromTo(p, { x: k ? 0 : 140, rotateY: -6, transformPerspective: 1600, opacity: 0.35 }, {
            x: 0, rotateY: 0, opacity: 1, ease: 'power2.out',
            scrollTrigger: { trigger: p, start: 'top 98%', end: 'top 30%', scrub: 0.6, pinnedContainer: hz },
          });
        } else {
          gsap.fromTo(p, { rotateY: -6, transformPerspective: 1600, opacity: 0.55 }, {
            rotateY: 0, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: p, containerAnimation: run, start: 'left 100%', end: 'left 45%', scrub: true },
          });
        }
        // Only a card that is already mostly on screen when the run starts
        // plays from the vertical scroll; a card peeking at the right edge
        // waits until the run carries it to the middle.
        if (startX[k] < window.innerWidth * 0.5) {
          return incident(p, {
            trigger: p, start: 'top 70%', pinnedContainer: hz,
            end: () => run.scrollTrigger.start + startX[k] + p.offsetWidth - window.innerWidth * 0.15,
          });
        }
        return incident(p, { trigger: p, containerAnimation: run, start: 'left 62%', end: 'right 15%' });
      }).filter(Boolean);
      // Leaving the whole section resets the cards, so coming back to it
      // (from below, onto the last card) plays the one in view again.
      // The section starts before the pin, so GSAP does not add the pin's
      // length to its end: count the end from where the pin lets go.
      const sec = hz.closest('section') || hz;
      onView(sec, () => incidents.forEach((c) => c.st.isActive && c.play()), () => incidents.forEach((c) => c.tl.pause(0)), {
        start: 'top bottom', shown: true,
        end: () => run.scrollTrigger.end + sec.getBoundingClientRect().bottom - hz.getBoundingClientRect().top,
      });
      return () => gsap.set(track, { clearProps: 'x' });
    });
    mm.add(`not all and ${HZ_QUERY}`, vertical);
  };
  setup();

  // Re-decide when the fit may have changed: web fonts arriving (different
  // metrics than the fallback) or the window getting shorter or taller.
  const redo = () => {
    mm.revert();
    setup();
    ScrollTrigger.refresh();
  };
  const stacked = () => hz.classList.contains('hz-stack');
  document.fonts?.ready.then(() => {
    if (RM || !window.matchMedia(HZ_QUERY).matches) return;
    const was = stacked();
    hz.classList.remove('hz-stack');
    const ok = fits();
    hz.classList.toggle('hz-stack', was);
    if (ok === was) redo();
  });
  let h = window.innerHeight;
  let w = window.innerWidth;
  let t = 0;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (Math.abs(window.innerHeight - h) < 60 && Math.abs(window.innerWidth - w) < 120) return;
      h = window.innerHeight;
      w = window.innerWidth;
      redo();
    }, 300);
  }, { passive: true });
}

/* ------------------------------------------------------------------ */
/* 03 AI × Engineering                                                 */
/* ------------------------------------------------------------------ */

function initEquation() {
  const eq = $('[data-eq]');
  if (!eq) return;
  const results = JSON.parse(eq.dataset.results);
  const out = $('[data-eq-out]', eq);
  const why = $('[data-eq-why]', eq);
  const terms = $$('[data-eq-term]', eq);

  const update = () => {
    const off = terms.filter((t) => t.getAttribute('aria-pressed') === 'false').map((t) => t.dataset.eqTerm);
    const r = off.length === 0 ? results.all : off.length === 1 ? results[off[0]] : results.many;
    eq.classList.toggle('is-broken', off.length > 0);
    if (RM) {
      out.textContent = r.out;
      why.textContent = r.why;
      return;
    }
    gsap.to(out, { duration: 0.7, scrambleText: { text: r.out, chars: 'abcdefghijklmnopqrstuvwxyz', speed: 0.6 } });
    gsap.fromTo(why, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, onStart: () => { why.textContent = r.why; } });
  };

  terms.forEach((t) => t.addEventListener('click', () => {
    t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
    update();
  }));

  if (RM) return;
  const tl = gsap.timeline()
    .fromTo($$('.eq-t, .eq-op, .eq-out', eq), { y: 34, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.7, ease: 'power3.out' });
  replay(eq, tl);
}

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

/* ------------------------------------------------------------------ */
/* 04 Path — the career climbs                                         */
/* ------------------------------------------------------------------ */

function initPath() {
  const path = $('[data-path]');
  if (!path || RM) return;
  const stepTl = (tl, s, at) => tl
    .fromTo($('.ps-rise', s), { scaleY: 0 }, { scaleY: 1, duration: 0.3, ease: 'power2.in' }, at)
    .fromTo($('.ps-tread', s), { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power2.out' }, at + 0.3)
    .fromTo([$('.ps-y', s), $('.ps-t', s), $('.ps-b', s)], { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.55, ease: 'power3.out' }, at + 0.25);
  const steps = $$('[data-ps]', path);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 641px)', () => {
    const tl = gsap.timeline();
    steps.forEach((s, i) => stepTl(tl, s, i * 0.4));
    replay(path, tl, { start: 'top 80%', end: 'bottom 20%' });
  });
  mm.add('(max-width: 640px)', () => {
    steps.forEach((s) => replay(s, stepTl(gsap.timeline(), s, 0)));
  });
}

/* ------------------------------------------------------------------ */
/* Footer: the trailer rises in and the request line completes          */
/* ------------------------------------------------------------------ */

function initFooter() {
  const footer = $('[data-footer]');
  if (!footer || RM) return;
  // The request completes as the page ends: the trace draws, the status fills
  // in from the left and, at the very bottom, the line reads "request complete".
  const code = $('[data-ft-code]', footer);
  const done = $('[data-ft-done]', footer);
  gsap.timeline({
    scrollTrigger: {
      trigger: footer, start: 'top 92%', end: 'bottom bottom', scrub: 0.6,
      onUpdate: (self) => {
        const complete = self.progress > 0.995;
        if (footer.classList.contains('is-done') === complete) return;
        footer.classList.toggle('is-done', complete);
        done.textContent = complete ? 'request complete' : 'receiving…';
      },
    },
  })
    .fromTo($('[data-ft-trace]', footer), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
    .fromTo(code, { '--fill': '0%' }, { '--fill': '100%', ease: 'none' }, 0);
  done.textContent = 'receiving…';
  replay(footer, gsap.timeline()
    .fromTo(code, { yPercent: 24, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out' })
    .fromTo($$('.ft-line, .ft-bar', footer), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, 0.1),
  { start: 'top 96%', end: 'bottom top' });
}

/* ------------------------------------------------------------------ */
/* 05 Contact                                                          */
/* ------------------------------------------------------------------ */

function initContact() {
  initFooter();
  const big = $('[data-contact-big]');
  if (!big) return;
  const chars = splitChars(big);
  if (RM) return;
  replay(big, gsap.timeline()
    .fromTo(chars, { yPercent: 100, opacity: 0, rotate: 8 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 0.9, ease: 'expo.out', stagger: 0.035 }), { start: 'top 92%' });
  // The proof: each case slides in and draws its colour along the top.
  const bring = $('.contact-bring');
  if (bring) {
    const rows = $$('a', bring);
    replay(bring, gsap.timeline()
      .fromTo($('.contact-label'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0)
      .fromTo(rows, { x: 40, opacity: 0, '--draw': 0 }, { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.1)
      .to(rows, { '--draw': 1, duration: 0.7, ease: 'power2.inOut', stagger: 0.12 }, 0.35), { start: 'top 90%', end: 'bottom 10%' });
  }
}

/* ------------------------------------------------------------------ */

export function initSite() {
  // Pinned sections first, top to bottom: later triggers measure with their spacing.
  // Each part runs on its own, so one failure never stops the rest.
  [initStack, initWork, initRail, initSpanLines, initHeadings, initEquation, initGitFlow, initPath, initContact, initHero].forEach((init) => {
    try {
      init();
    } catch (err) {
      console.error(`[portfolio] ${init.name} failed`, err);
    }
  });

  // Layout changes (tabs, details, fonts) must keep pins and triggers true.
  let t = 0;
  let last = document.body.scrollHeight;
  new ResizeObserver(() => {
    const h = document.body.scrollHeight;
    if (Math.abs(h - last) < 2) return;
    last = h;
    window.clearTimeout(t);
    t = window.setTimeout(() => ScrollTrigger.refresh(), 160);
  }).observe($('main'));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
