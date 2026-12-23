// Deep links into a page: /#work from a case study's header, or
// /projects/school-erp/#built from the home page. The browser jumps to the
// section as soon as it is parsed, but the page keeps changing above it while
// it starts: pins add their scroll length, and late fonts re-measure the work
// run. So the section is landed on again after every ScrollTrigger refresh,
// until the page has settled or the visitor scrolls on their own.

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pageReady } from './loader.js';

// Any of these means the visitor has taken over: stop correcting.
const HANDS_ON = ['wheel', 'touchstart', 'keydown', 'pointerdown'];

/** Puts `el` at the top of the viewport at once; the page's scroll-padding still keeps it clear of the header. */
function jumpTo(el) {
  const root = document.documentElement;
  const before = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  el.scrollIntoView({ block: 'start' });
  root.style.scrollBehavior = before;
}

export function initDeepLink() {
  let id = '';
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = id && id !== 'top' ? document.getElementById(id) : null;
  if (!target) return;
  // A reload or back/forward keeps the browser's own remembered position.
  const nav = performance.getEntriesByType?.('navigation')[0];
  if (nav && nav.type !== 'navigate') return;

  let done = false;
  const land = () => {
    if (!done) jumpTo(target);
  };
  const stop = () => {
    if (done) return;
    done = true;
    ScrollTrigger.removeEventListener('refresh', land);
    HANDS_ON.forEach((t) => window.removeEventListener(t, stop));
  };
  HANDS_ON.forEach((t) => window.addEventListener(t, stop, { passive: true }));
  ScrollTrigger.addEventListener('refresh', land);
  // The loading screen lifts once fonts are in; land under it, then keep
  // following late layout changes for a moment longer.
  pageReady.then(() => {
    land();
    window.setTimeout(stop, 1500);
  });
}
