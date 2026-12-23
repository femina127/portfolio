// Tiny DOM helpers shared by the enhancement modules.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const pad = (n) => String(n).padStart(2, '0');

/** Run a callback once when an element first becomes visible. */
export function onceVisible(el, cb, options = { threshold: 0.2 }) {
  if (!('IntersectionObserver' in window)) return cb();
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      cb();
    }
  }, options);
  io.observe(el);
}

/** rAF-throttled scroll + resize listener. */
export function onScroll(cb) {
  let ticking = false;
  const run = () => {
    ticking = false;
    cb();
  };
  const schedule = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(run);
    }
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  cb();
}
