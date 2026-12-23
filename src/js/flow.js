// Architecture diagrams: hover/focus inspection plus a narrated flow player
// that walks a packet through the system one step at a time.

import { $, $$, reducedMotion, pad } from './dom.js';

const STEP_MS = 2800;
const SVG_NS = 'http://www.w3.org/2000/svg';

function centerOf(node) {
  const m = node.transform.baseVal.consolidate()?.matrix;
  const box = node.querySelector('.dg-box').getBBox();
  return { x: (m?.e ?? 0) + box.width / 2, y: (m?.f ?? 0) + box.height / 2 };
}

/** Play / pause glyphs for the button state swap (mirrors icons.js). */
function glyph(name) {
  const el = document.createElementNS(SVG_NS, 'svg');
  el.setAttribute('viewBox', '0 0 24 24');
  el.setAttribute('width', '14');
  el.setAttribute('height', '14');
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('class', 'icon');
  const path = document.createElementNS(SVG_NS, 'path');
  if (name === 'pause') {
    path.setAttribute('d', 'M8 5v14M16 5v14');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2.4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('fill', 'none');
  } else {
    path.setAttribute('d', 'M7 5v14l11-7z');
    path.setAttribute('fill', 'currentColor');
  }
  el.appendChild(path);
  return el;
}

function initDiagram(fig) {
  const nodes = $$('.dg-node', fig);
  const edges = $$('.dg-edge', fig);
  const note = $('.diagram-note', fig);
  const scroller = $('.diagram-scroll', fig);
  const svg = $('.diagram-svg', fig);
  const touch = window.matchMedia('(hover: none)').matches;
  const idle = touch ? 'Swipe to explore · tap a component for details.' : (note?.dataset.default ?? '');
  const byId = new Map(nodes.map((n) => [n.dataset.id, n]));
  if (note) note.textContent = idle;

  /* ---------- flow state ---------- */
  const items = $$('[data-flow-list] li', fig);
  const flow = items.map((li) => ({ node: li.dataset.node, text: li.textContent.replace(/^\s*\d+/, '').trim() }));
  const playBtn = $('[data-flow-play]', fig);
  const playLabel = $('[data-flow-play-label]', fig);
  const indexEl = $('[data-flow-index]', fig);
  const packet = $('.dg-packet', fig);
  let step = -1;
  let timer = 0;
  let playing = false;
  let packetAnim = 0;

  const setNote = (text) => {
    if (note) note.textContent = text;
  };

  const placePacket = (p) => packet?.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);

  function movePacket(fromId, toId) {
    if (!packet) return;
    cancelAnimationFrame(packetAnim);
    const to = byId.get(toId);
    if (!to) return;
    const end = centerOf(to);
    const from = fromId && byId.get(fromId);
    if (!from || reducedMotion.matches) {
      placePacket(end);
      return;
    }

    const forward = edges.find((e) => e.dataset.from === fromId && e.dataset.to === toId);
    const backward = !forward && edges.find((e) => e.dataset.from === toId && e.dataset.to === fromId);
    const path = (forward || backward)?.querySelector('.dg-path');
    const start = centerOf(from);
    const len = path ? path.getTotalLength() : 0;
    const t0 = performance.now();
    const dur = 720;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const k = ease(t);
      if (path) placePacket(path.getPointAtLength((forward ? k : 1 - k) * len));
      else placePacket({ x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k });
      if (t < 1) packetAnim = requestAnimationFrame(frame);
      else placePacket(end);
    };
    packetAnim = requestAnimationFrame(frame);
  }

  let lastPrev = null;
  let userControlled = false;

  function goTo(i, { user = false, restore = false } = {}) {
    if (!flow.length) return;
    const prev = restore ? lastPrev : step >= 0 ? flow[step].node : null;
    lastPrev = prev;
    step = Math.max(0, Math.min(flow.length - 1, i));
    const cur = flow[step].node;
    const done = new Set(flow.slice(0, step).map((f) => f.node));

    fig.classList.add('has-step');
    nodes.forEach((n) => {
      n.classList.toggle('is-current', n.dataset.id === cur);
      n.classList.toggle('is-done', done.has(n.dataset.id) && n.dataset.id !== cur);
    });
    edges.forEach((e) => {
      const on = prev && ((e.dataset.from === prev && e.dataset.to === cur) || (e.dataset.to === prev && e.dataset.from === cur));
      e.classList.toggle('is-on', Boolean(on));
    });
    items.forEach((li, k) => {
      li.classList.toggle('is-current', k === step);
      li.classList.toggle('is-done', k < step);
    });
    if (note) note.setAttribute('aria-live', user ? 'polite' : 'off');
    setNote(`${pad(step + 1)} — ${flow[step].text}`);
    if (indexEl) indexEl.textContent = pad(step + 1);
    if (!restore) movePacket(prev, cur);

    // Keep the current node visible when the diagram scrolls sideways.
    const node = byId.get(cur);
    if (node && scroller && scroller.scrollWidth > scroller.clientWidth + 4) {
      const c = centerOf(node);
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      scroller.scrollTo({ left: c.x * scale - scroller.clientWidth / 2, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    }
  }

  function updateLabel() {
    if (!playLabel) return;
    if (playing) playLabel.textContent = 'Pause';
    else if (step >= flow.length - 1) playLabel.textContent = 'Replay the flow';
    else if (step >= 0) playLabel.textContent = 'Resume';
    else playLabel.textContent = 'Play the flow';
  }

  function setPlaying(on) {
    playing = on;
    clearTimeout(timer);
    fig.classList.toggle('is-playing', on);
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(on));
      playBtn.querySelector('svg')?.replaceWith(glyph(on ? 'pause' : 'play'));
    }
    updateLabel();
    if (on) tick();
  }

  function tick() {
    timer = window.setTimeout(
      () => {
        if (!playing) return;
        if (step >= flow.length - 1) {
          setPlaying(false);
          return;
        }
        goTo(step + 1);
        tick();
      },
      step < 0 ? 0 : STEP_MS,
    );
  }

  if (flow.length) {
    playBtn?.addEventListener('click', () => {
      userControlled = true;
      if (playing) {
        setPlaying(false);
        return;
      }
      if (step >= flow.length - 1) step = -1;
      setPlaying(true);
    });
    $('[data-flow-next]', fig)?.addEventListener('click', () => {
      userControlled = true;
      setPlaying(false);
      goTo(step + 1, { user: true });
      updateLabel();
    });
    $('[data-flow-prev]', fig)?.addEventListener('click', () => {
      userControlled = true;
      setPlaying(false);
      goTo(step - 1, { user: true });
      updateLabel();
    });
    items.forEach((li, k) =>
      li.addEventListener('click', () => {
        userControlled = true;
        setPlaying(false);
        goTo(k, { user: true });
        updateLabel();
      }),
    );

    // Autoplay when the diagram settles in view (not while scrolling past),
    // pause when it leaves, and never fight a reader who took control.
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
      let dwell = 0;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            clearTimeout(dwell);
            if (e.isIntersecting) {
              if (userControlled || playing || step >= flow.length - 1) return;
              dwell = window.setTimeout(() => setPlaying(true), 600);
            } else if (playing) {
              setPlaying(false);
            }
          });
        },
        { threshold: 0.55 },
      );
      io.observe(svg);
    }
  }

  /* ---------- hover / focus inspection ---------- */
  const focusNode = (node) => {
    const id = node.dataset.id;
    const linked = new Set([id]);
    fig.classList.add('is-focus');
    edges.forEach((e) => {
      const on = e.dataset.from === id || e.dataset.to === id;
      e.classList.toggle('is-on', on);
      if (on) {
        linked.add(e.dataset.from);
        linked.add(e.dataset.to);
      }
    });
    nodes.forEach((n) => n.classList.toggle('is-on', linked.has(n.dataset.id)));
    const label = node.querySelector('.dg-label')?.textContent ?? '';
    if (note) note.setAttribute('aria-live', 'polite');
    setNote(node.dataset.note ? `${label} — ${node.dataset.note}` : label);
  };

  const clear = () => {
    fig.classList.remove('is-focus');
    nodes.forEach((n) => n.classList.remove('is-on'));
    if (step >= 0) {
      goTo(step, { restore: true });
    } else {
      edges.forEach((e) => e.classList.remove('is-on'));
      setNote(idle);
    }
  };

  nodes.forEach((n) => {
    n.addEventListener('pointerenter', () => focusNode(n));
    n.addEventListener('pointerleave', () => {
      if (document.activeElement !== n) clear();
    });
    n.addEventListener('focus', () => focusNode(n));
    n.addEventListener('blur', clear);
    n.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const k = flow.findIndex((f) => f.node === n.dataset.id);
      if (k >= 0) {
        e.preventDefault();
        userControlled = true;
        setPlaying(false);
        goTo(k, { user: true });
        updateLabel();
      }
    });
  });

}

export function initDiagrams() {
  $$('[data-diagram]').forEach(initDiagram);
}
