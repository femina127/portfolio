// Build-time SVG architecture diagrams from simple node/edge data,
// with an optional narrated "flow" that the client-side player animates.
//
// Node:  { id, x, y, label, sub?, note?, tone?: 'accent' | 'muted', w?, h? }
// Edge:  { from, to, s?, t?, label?, dashed?, k? }
//   s / t: anchor side on the source / target node: 'l' | 'r' | 't' | 'b' (auto when omitted)
//   k:     curve tension override
// Flow:  [{ node, text }] — ordered, plain-language walkthrough

import { esc, list, pad } from './util.js';
import { icons } from './icons.js';

const NODE_W = 166;
const NODE_H = 58;
const NORMAL = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };

const anchor = (n, side) =>
  ({
    l: [n.x, n.y + n.h / 2],
    r: [n.x + n.w, n.y + n.h / 2],
    t: [n.x + n.w / 2, n.y],
    b: [n.x + n.w / 2, n.y + n.h],
  })[side];

function autoSides(a, b) {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? ['r', 'l'] : ['l', 'r'];
  return dy > 0 ? ['b', 't'] : ['t', 'b'];
}

const round = (v) => Math.round(v * 10) / 10;

function edgeGeometry(edge, nodes) {
  const a = nodes.get(edge.from);
  const b = nodes.get(edge.to);
  if (!a || !b) throw new Error(`Diagram edge references unknown node: ${edge.from} → ${edge.to}`);
  const [autoS, autoT] = autoSides(a, b);
  const s = edge.s || autoS;
  const t = edge.t || autoT;
  const p1 = anchor(a, s);
  const p2 = anchor(b, t);
  const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const k = edge.k ?? Math.min(80, Math.max(26, dist * 0.42));
  const c1 = [p1[0] + NORMAL[s][0] * k, p1[1] + NORMAL[s][1] * k];
  const c2 = [p2[0] + NORMAL[t][0] * k, p2[1] + NORMAL[t][1] * k];
  const d = `M${round(p1[0])} ${round(p1[1])} C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(p2[0])} ${round(p2[1])}`;
  const mid = [(p1[0] + 3 * c1[0] + 3 * c2[0] + p2[0]) / 8, (p1[1] + 3 * c1[1] + 3 * c2[1] + p2[1]) / 8];
  return { d, mid };
}

export function renderDiagram(diagram, key, flow = []) {
  const nodes = new Map(diagram.nodes.map((n) => [n.id, { w: NODE_W, h: NODE_H, ...n }]));
  const markerId = `arrow-${key}`;

  const edges = list(diagram.edges, (edge, i) => {
    const { d, mid } = edgeGeometry(edge, nodes);
    const label = edge.label
      ? `<g class="dg-elabel" transform="translate(${round(mid[0])} ${round(mid[1])})"><rect x="${-(edge.label.length * 3.4 + 8)}" y="-9" width="${edge.label.length * 6.8 + 16}" height="18" rx="9"/><text text-anchor="middle" dy="3.5">${esc(edge.label)}</text></g>`
      : '';
    return `<g class="dg-edge${edge.dashed ? ' is-dashed' : ''}" data-from="${esc(edge.from)}" data-to="${esc(edge.to)}" style="--i:${i}">
      <path class="dg-path" d="${d}" marker-end="url(#${markerId})"/>
      <path class="dg-flow" d="${d}"/>
      ${label}
    </g>`;
  });

  const nodeMarkup = list([...nodes.values()], (n) => {
    const note = n.note || '';
    const aria = [n.label, n.sub, note].filter(Boolean).join('. ');
    return `<g class="dg-node${n.tone ? ` tone-${n.tone}` : ''}" data-id="${esc(n.id)}" data-note="${esc(note || n.sub || '')}" tabindex="0" role="listitem" aria-label="${esc(aria)}" transform="translate(${n.x} ${n.y})">
      <rect class="dg-halo" x="-6" y="-6" width="${n.w + 12}" height="${n.h + 12}" rx="16"/>
      <rect class="dg-box" width="${n.w}" height="${n.h}" rx="12"/>
      <circle class="dg-dot" cx="16" cy="${n.h / 2 - 8}" r="3"/>
      <text class="dg-label" x="28" y="${n.h / 2 - 4}">${esc(n.label)}</text>
      ${n.sub ? `<text class="dg-sub" x="16" y="${n.h / 2 + 15}">${esc(n.sub)}</text>` : ''}
    </g>`;
  });

  const hasFlow = flow.length > 0;

  return `<figure class="diagram theme-dark" data-diagram${hasFlow ? ' data-flow' : ''}>
    <div class="diagram-top">
      <span class="diagram-title">${esc(diagram.caption)}</span>
      ${hasFlow ? `<div class="flow-controls" role="group" aria-label="Flow walkthrough">
        <button class="flow-btn flow-play" type="button" data-flow-play aria-pressed="false">${icons.play(14)}<span data-flow-play-label>Play the flow</span></button>
        <button class="flow-btn flow-step" type="button" data-flow-prev aria-label="Previous step">${icons.chevronLeft(16)}</button>
        <span class="flow-count mono" aria-hidden="true"><span data-flow-index>00</span> / ${pad(flow.length)}</span>
        <button class="flow-btn flow-step" type="button" data-flow-next aria-label="Next step">${icons.chevronRight(16)}</button>
      </div>` : ''}
    </div>
    <div class="diagram-scroll">
      <svg class="diagram-svg" viewBox="0 0 ${diagram.w} ${diagram.h}" role="list" aria-label="${esc(diagram.caption)}" preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker id="${markerId}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1 9 5 1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </marker>
          <radialGradient id="packet-${key}"><stop offset="0" style="stop-color:var(--case);stop-opacity:1"/><stop offset="1" style="stop-color:var(--case);stop-opacity:0"/></radialGradient>
        </defs>
        <g class="dg-edges">${edges}</g>
        <g class="dg-nodes">${nodeMarkup}</g>
        ${hasFlow ? `<g class="dg-packet" aria-hidden="true"><circle r="14" fill="url(#packet-${key})" opacity=".55"/><circle r="4.5" class="dg-packet-core"/></g>` : ''}
      </svg>
    </div>
    <figcaption class="diagram-caption">
      <span class="diagram-note" aria-live="polite" data-default="Hover or focus a component — or play the flow.">${hasFlow ? 'Hover or focus a component — or play the flow.' : 'Hover or focus a component to see what it does.'}</span>
    </figcaption>
    ${hasFlow ? `<ol class="flow-list" data-flow-list aria-label="${esc(diagram.caption)}, step by step">
      ${list(flow, (f, i) => `<li data-node="${esc(f.node)}"><span class="mono">${pad(i + 1)}</span>${esc(f.text)}</li>`)}
    </ol>` : ''}
  </figure>`;
}

/** A light, label-only version of a diagram for the work showcase. */
export function miniDiagram(diagram, key) {
  const nodes = new Map(diagram.nodes.map((n) => [n.id, { w: NODE_W, h: NODE_H, ...n }]));
  const edges = list(diagram.edges, (edge, i) => {
    const { d } = edgeGeometry(edge, nodes);
    return `<path class="md-edge${edge.dashed ? ' is-dashed' : ''}" d="${d}" style="--i:${i}" marker-end="url(#md-${key})"/>`;
  });
  const boxes = list([...nodes.values()], (n, i) => `<g class="md-node${n.tone ? ` tone-${n.tone}` : ''}" transform="translate(${n.x} ${n.y})" style="--i:${i}">
      <rect width="${n.w}" height="${n.h}" rx="12"/>
      <text x="14" y="${n.h / 2 + 1}">${esc(n.label)}</text>
      ${n.sub ? `<text class="md-sub" x="14" y="${n.h / 2 + 17}">${esc(n.sub)}</text>` : ''}
    </g>`);
  return `<svg class="md" viewBox="-14 -14 ${diagram.w + 28} ${diagram.h + 28}" role="img" aria-label="${esc(diagram.caption)}" data-md>
    <defs><marker id="md-${key}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9z"/></marker></defs>
    ${edges}${boxes}
  </svg>`;
}
