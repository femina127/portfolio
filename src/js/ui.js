// Interface behaviour: header, navigation, rail, menu, dialogs, the expertise
// matrix and copy-to-clipboard.

import { $, $$, onScroll, reducedMotion } from './dom.js';
import { playSummary, stopSummary } from './tldr.js';

export function initHeader() {
  const header = $('[data-header]');
  const bar = $('[data-progress]');
  if (!header) return;
  onScroll(() => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar?.style.setProperty('--progress', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
  });

  // The logo links to the home page. On another page that is a normal link;
  // on the home page itself it scrolls back to the top and leaves the address
  // clean (no #top, and no leftover #work from an earlier jump).
  const brand = $('.brand', header);
  brand?.addEventListener('click', (e) => {
    if (new URL(brand.href).pathname !== location.pathname) return;
    e.preventDefault();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
}

/** Highlights the current chapter in the header nav and the side rail. */
export function initActiveNav() {
  const navLinks = $$('[data-nav]');
  const railLinks = $$('[data-rail-link]');
  if (!('IntersectionObserver' in window)) return;
  const ids = [...new Set([...railLinks.map((l) => l.dataset.railLink), ...navLinks.map((l) => l.dataset.nav)])];
  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
  const visible = new Map();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      let best = null;
      let bestRatio = 0;
      visible.forEach((ratio, id) => {
        if (ratio > bestRatio) {
          best = id;
          bestRatio = ratio;
        }
      });
      if (!best) return;
      navLinks.forEach((l) => {
        const on = l.dataset.nav === best;
        l.classList.toggle('is-active', on);
        if (on) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
      const at = railLinks.findIndex((l) => l.dataset.railLink === best);
      railLinks.forEach((l, k) => {
        l.classList.toggle('is-active', k === at);
        l.classList.toggle('is-passed', at >= 0 && k < at);
        if (k === at) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      });
      // Fill the wire up to the current node once its label has opened.
      const ol = railLinks[0]?.closest('ol');
      if (ol && at >= 0) {
        window.setTimeout(() => {
          const a = railLinks[at];
          if (a.offsetParent) ol.style.setProperty('--fill', `${Math.max(0, a.offsetParent.offsetLeft + 13 - 18)}px`);
        }, 60);
      }
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] },
  );
  sections.forEach((s) => io.observe(s));

  // The dock appears once the visitor has left the hero.
  const rail = $('[data-rail]');
  const hero = document.getElementById('top');
  if (rail && hero) {
    onScroll(() => rail.classList.toggle('is-shown', window.scrollY > hero.offsetHeight * 0.6));
  }
}

export function initMobileMenu() {
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  if (!toggle || !menu) return;
  const label = $('[data-menu-label]', toggle);

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu)?.focus();
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('[data-menu-link], [data-tldr-open]', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

/** Shared modal behaviour: backdrop click, close buttons, focus return. */
function setupDialog(dialog) {
  let opener = null;
  let navigating = false;

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  $$('[data-dialog-close]', dialog).forEach((el) =>
    el.addEventListener('click', () => {
      navigating = el.tagName === 'A';
      dialog.close();
    }),
  );
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('has-dialog');
    if (navigating) {
      navigating = false;
      return; // the link's own navigation takes focus where it needs to go
    }
    opener?.focus({ preventScroll: true });
  });

  return (from) => {
    opener = from;
    document.documentElement.classList.add('has-dialog');
    dialog.showModal();
  };
}

export function initDialogs() {
  const tldr = $('[data-tldr]');
  if (tldr && typeof tldr.showModal === 'function') {
    const open = setupDialog(tldr);
    $$('[data-tldr-open]').forEach((btn) => btn.addEventListener('click', () => {
      open(btn);
      playSummary(tldr);
    }));
    tldr.addEventListener('close', stopSummary);
  }

  const lightbox = $('[data-lightbox-dialog]');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const open = setupDialog(lightbox);
    const img = $('[data-lightbox-img]', lightbox);
    const caption = $('[data-lightbox-caption]', lightbox);
    $$('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.src;
        img.alt = btn.dataset.alt;
        caption.textContent = btn.dataset.alt;
        open(btn);
      });
    });
  }
}

export function initMatrix() {
  const table = $('[data-matrix]');
  if (!table) return;

  $$('[data-mx-toggle]', table).forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = btn.closest('[data-mx-row]');
      const detail = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      row.classList.toggle('is-open', open);
      detail?.classList.toggle('is-open', open);
    });
  });

  // Column highlight follows the pointer.
  table.addEventListener('pointerover', (e) => {
    const cell = e.target.closest('[data-col]');
    if (cell) table.dataset.hoverCol = cell.dataset.col;
    else delete table.dataset.hoverCol;
  });
  table.addEventListener('pointerleave', () => delete table.dataset.hoverCol);
}

/** Floating preview card that follows the cursor over the case index. */
export function initCopy() {
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const label = $('[data-copy-label]', btn);
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        if (label) label.textContent = 'Copied';
      } catch {
        if (label) label.textContent = 'Press ⌘C';
      }
      window.setTimeout(() => label && (label.textContent = 'Copy'), 1800);
    });
  });
}
