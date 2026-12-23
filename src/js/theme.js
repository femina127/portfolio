// Light / dark theme. The inline script in index.html applies the saved (or
// system) theme before first paint; this module wires the header switch.
// Where the View Transitions API exists, the new theme spreads out from the
// switch as a circle; otherwise (and under reduced motion) it swaps at once.

import { $, reducedMotion } from './dom.js';

const COLORS = { light: '#ececf3', dark: '#16161e' };

export function initTheme() {
  const btn = $('[data-theme-toggle]');
  if (!btn) return;
  const root = document.documentElement;
  const meta = $('meta[data-theme-color]');

  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    meta?.setAttribute('content', COLORS[dark ? 'dark' : 'light']);
  };

  const apply = (theme) => {
    root.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* private mode: the choice lasts for this page only */
    }
    sync();
  };

  sync();

  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reducedMotion.matches) return apply(next);
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => apply(next));
    vt.ready
      .then(() => root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
      ))
      .catch(() => {});
  });

  // Follow the system setting until the visitor makes a choice.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {
      /* ignore */
    }
    if (saved) return;
    root.dataset.theme = e.matches ? 'dark' : 'light';
    sync();
  });
}
