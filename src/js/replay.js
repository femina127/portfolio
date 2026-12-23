// Entrances that run every time something comes into view: from below while
// scrolling down, and from above while scrolling back up. As it leaves, on
// either edge, the entrance runs backwards (a little faster), so it is ready
// to play again the next time. Nothing plays behind the loading screen:
// whatever is already in view starts the moment the screen lifts, which also
// covers deep links like /#work.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pageReady } from './loader.js';

gsap.registerPlugin(ScrollTrigger);

let ready = false;
const pending = [];
pageReady.then(() => {
  ready = true;
  requestAnimationFrame(() => pending.splice(0).forEach((check) => check()));
});

/** Run `fn` now if the loading screen has lifted, otherwise as it lifts. */
export function whenReady(fn) {
  if (ready) fn();
  else pageReady.then(() => requestAnimationFrame(fn));
}

/**
 * Call `enter` whenever `trigger` comes into view (from either edge) and
 * `leave` when it goes out (on either edge). Options: start, end,
 * pinnedContainer, containerAnimation (horizontal: positions use left/right)
 * and shown (it is already showing, so the first thing to happen is a leave).
 */
export function onView(trigger, enter, leave, o = {}) {
  const x = Boolean(o.containerAnimation);
  let on = Boolean(o.shown);
  const enterIf = () => {
    if (on || !ready) return;
    on = true;
    enter();
  };
  const leaveIf = () => {
    if (!on) return;
    on = false;
    leave();
  };
  let end = o.end || (x ? 'right 15%' : 'bottom 12%');
  const pinned = o.pinnedContainer;
  if (!x && pinned && typeof end === 'string') {
    // GSAP adds a pin's duration only to triggers that *start* during the pin.
    // A block in a pinned section starts before the pin and leaves after it,
    // so its end is counted from the pin's end: from there the section moves
    // with the page (pins here start at 'top top').
    const plain = end;
    const at = parseFloat(plain.split(' ')[1]) / 100;
    end = () => {
      const pin = ScrollTrigger.getAll().find((t) => t.pin === pinned);
      if (!pin) return plain;
      return pin.end + trigger.getBoundingClientRect().bottom - pinned.getBoundingClientRect().top - at * window.innerHeight;
    };
  }
  const st = ScrollTrigger.create({
    trigger,
    start: o.start || (x ? 'left 85%' : 'top 88%'),
    end,
    refreshPriority: pinned ? -1 : 0, // after the pin it depends on
    pinnedContainer: pinned,
    containerAnimation: o.containerAnimation,
    onEnter: enterIf,
    onEnterBack: enterIf,
    onLeave: leaveIf,
    onLeaveBack: leaveIf,
  });
  const check = () => (st.isActive ? enterIf() : leaveIf());
  if (ready) check();
  else pending.push(check);
  return st;
}

/** Tie a timeline holding an entrance to `trigger` being on screen. */
export function replay(trigger, tl, o = {}) {
  if (o.shown) tl.progress(1).pause();
  else tl.pause(0);
  const play = () => tl.timeScale(1).play();
  // Rewinds take at most ~0.6s, however long the entrance is.
  const rewind = () => tl.timeScale(Math.max(1.6, tl.duration() / 0.6)).reverse();
  const st = onView(trigger, play, rewind, o);
  return { tl, st, play };
}
