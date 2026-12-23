// Tiny SVG scenes, one per engineering question. Each draws the failure
// and the fix; motion.js scrubs them with the scroll (and back again).
// Purely illustrative: no numbers, no data — just the shape of the problem.

const T = (x, y, s, cls = '') => `<text class="v-t ${cls}" x="${x}" y="${y}">${s}</text>`;
const box = (x, y, w, h, label, cls = '') =>
  `<g class="v-box ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${T(x + w / 2, y + h / 2 + 3, label, 'v-c')}</g>`;
const db = (cx, y, label, cls = '') =>
  `<g class="v-db ${cls}"><path d="M${cx - 22} ${y} v26 a22 6 0 0 0 44 0 v-26"/><ellipse cx="${cx}" cy="${y}" rx="22" ry="6"/>${T(cx, y + 48, label, 'v-c')}</g>`;

const scenes = {
  // A webhook delivered twice: the first writes one row, the second is dropped.
  dedupe: `
    ${box(6, 38, 66, 30, 'gateway')}
    <path class="v-wire" d="M72 53 H192"/>
    ${db(214, 40, 'ledger')}
    <circle class="v-p v-p1" cx="72" cy="53" r="5"/>
    <circle class="v-p v-p2" cx="72" cy="53" r="5"/>
    ${T(132, 30, 'same event id', 'v-c v-note v-n1')}
    ${T(214, 106, '1 row ✓', 'v-c v-ok')}
    ${T(150, 80, 'duplicate ✕', 'v-c v-bad')}`,

  // Two buyers, one seat: the row lock lets one through, the other gets 409.
  lock: `
    <g class="v-user v-ua"><circle cx="20" cy="26" r="11"/>${T(20, 29, 'A', 'v-c')}</g>
    <g class="v-user v-ub"><circle cx="20" cy="84" r="11"/>${T(20, 87, 'B', 'v-c')}</g>
    <path class="v-wire" d="M31 26 C110 26 130 55 196 55"/>
    <path class="v-wire" d="M31 84 C110 84 130 55 196 55"/>
    ${box(196, 38, 56, 34, 'seat')}
    <g class="v-lock"><rect x="216" y="12" width="16" height="13" rx="3"/><path d="M219 12 v-4 a5 5 0 0 1 10 0 v4"/></g>
    <circle class="v-p v-pa" cx="31" cy="26" r="5"/>
    <circle class="v-p v-pb" cx="31" cy="84" r="5"/>
    ${T(150, 98, '409 conflict', 'v-c v-bad')}`,

  // The callback never comes back; a scheduled job asks the gateway instead.
  reconcile: `
    ${box(6, 20, 64, 30, 'app')}
    ${box(188, 20, 66, 30, 'gateway')}
    <path class="v-wire v-dash" d="M188 35 H70"/>
    <circle class="v-p v-cb" cx="188" cy="35" r="5"/>
    ${T(129, 26, 'callback…', 'v-c v-note v-lost')}
    <g class="v-cron"><circle cx="38" cy="84" r="13"/><path d="M38 77 v7 l5 4"/></g>
    ${T(38, 108, 'scheduler', 'v-c')}
    <path class="v-draw" d="M51 84 H221 V50"/>
    ${T(136, 78, 'fetch status', 'v-c v-note v-fetch')}
    ${T(221, 106, 'settled ✓', 'v-c v-ok')}`,

  // The voice agent may only say "booked" once the confirm tool has returned.
  confirm: `
    <g class="v-user"><circle cx="20" cy="55" r="11"/>${T(20, 58, '☏', 'v-c')}</g>
    <path class="v-wire" d="M31 55 H86"/>
    ${box(86, 38, 64, 34, 'agent')}
    <path class="v-wire v-dash" d="M150 55 H190"/>
    ${box(190, 38, 64, 34, 'confirm()')}
    <circle class="v-p v-cb" cx="150" cy="55" r="5"/>
    ${T(118, 26, '“booked”', 'v-c v-note v-sugg')}
    <path class="v-strike" d="M96 23 H140"/>
    ${T(222, 92, 'returned ✓', 'v-c v-ok')}
    ${T(118, 92, 'waits for proof', 'v-c v-note')}`,

  // The model suggests; code re-prices every line before anything ships.
  reprice: `
    ${box(6, 38, 52, 30, 'LLM')}
    ${box(104, 32, 52, 42, 'code')}
    <g class="v-tag v-tag1"><rect x="57" y="44" width="46" height="18" rx="9"/>${T(80, 56, 'price', 'v-c')}</g>
    <path class="v-strike" d="M62 53 H98"/>
    <g class="v-tag v-tag2"><rect x="158" y="44" width="64" height="18" rx="9"/>${T(190, 56, 'Σ priced', 'v-c')}</g>
    ${T(189, 84, 'within budget ✓', 'v-c v-ok')}
    ${T(80, 30, 'suggestion only', 'v-c v-note v-sugg')}`,

  // One database per school: a query from A stops at the boundary.
  tenants: `
    ${db(44, 32, 'school A')}
    ${db(216, 32, 'school B')}
    <path class="v-wall" d="M130 14 V96"/>
    <path class="v-wire v-dash" d="M66 45 H194"/>
    <circle class="v-p v-q" cx="66" cy="45" r="5"/>
    ${T(130, 106, 'separate databases', 'v-c v-note')}
    ${T(104, 36, 'blocked ✕', 'v-c v-bad')}`,
};

export function vizSvg(kind) {
  const body = scenes[kind];
  if (!body) return '';
  return `<svg class="viz" data-viz="${kind}" viewBox="0 0 260 112" aria-hidden="true" focusable="false">${body}</svg>`;
}
