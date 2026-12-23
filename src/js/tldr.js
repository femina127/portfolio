// The 30-second summary, played every time it opens:
//
//   status     scrambles to 200 OK
//   name       sets itself letter by letter
//   proof      tiles rise in; each headline fact resolves out of noise
//   stack      the six layers fill in turn, like the request on the page
//   timer      a real 30-second bar; when it fills, the summary is "read"
//
// Under prefers-reduced-motion the card simply appears, with no timer.

import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { $, $$, reducedMotion } from './dom.js';
import { splitChars } from './split.js';

gsap.registerPlugin(ScrambleTextPlugin);

const SECONDS = 30;
let intro = null;
let timer = null;
let chars = null;

export function stopSummary() {
  intro?.kill();
  timer?.kill();
  intro = timer = null;
}

export function playSummary(dialog) {
  stopSummary();
  const card = $('[data-tl-card]', dialog);
  const bar = $('[data-tl-timer]', dialog);
  const left = $('[data-tl-left]', dialog);
  card.classList.remove('is-read');
  if (reducedMotion.matches) {
    card.classList.add('is-static');
    return;
  }
  chars ||= splitChars($('[data-tl-name]', dialog));
  const facts = $$('[data-tl-fact]', dialog);
  facts.forEach((f) => (f.dataset.v ??= f.textContent));
  const status = $('[data-tl-status]', dialog);

  intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
    .fromTo(card, { y: 28, scale: 0.965, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.7 }, 0)
    .to(status, { duration: 0.7, scrambleText: { text: '200 OK', chars: '0123456789', speed: 0.8 } }, 0.1)
    .fromTo(chars, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.035 }, 0.15)
    .fromTo($$('.tl-kicker, .tl-role, .tl-claim, .tl-who .tl-h, .tl-best li', dialog), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' }, 0.3)
    .fromTo($$('.tl-proof .tl-h, [data-tl-tile]', dialog), { y: 34, opacity: 0, rotateX: -14, transformPerspective: 900 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.35)
    .add(() => facts.forEach((f, i) => gsap.to(f, {
      duration: 0.9,
      delay: i * 0.08,
      scrambleText: { text: f.dataset.v, chars: /\d/.test(f.dataset.v) ? '0123456789' : 'upperCase', speed: 0.6 },
    })), 0.45)
    .fromTo($('.tl-stack .tl-h', dialog), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6)
    .fromTo($$('.tl-layers li', dialog), { '--f': 0 }, { '--f': 1, duration: 0.5, stagger: 0.08, ease: 'power2.inOut' }, 0.7)
    .fromTo($('.tl-foot', dialog), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.9);

  left.textContent = `${SECONDS}s`;
  timer = gsap.fromTo(bar, { scaleX: 0 }, {
    scaleX: 1,
    duration: SECONDS,
    delay: 0.4,
    ease: 'none',
    onUpdate() {
      left.textContent = `${Math.max(0, Math.ceil(SECONDS - this.time()))}s`;
    },
    onComplete() {
      card.classList.add('is-read');
      left.textContent = '✓ read';
    },
  });
}
