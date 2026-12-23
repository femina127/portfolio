// Inline SVG icons (stroke-based, inherit currentColor).

const svg = (paths, size = 18) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const icons = {
  arrowRight: (s) => svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', s),
  arrowDown: (s) => svg('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>', s),
  arrowUpRight: (s) => svg('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>', s),
  arrowUp: (s) => svg('<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>', s),
  chevronLeft: (s) => svg('<path d="m15 6-6 6 6 6"/>', s),
  chevronRight: (s) => svg('<path d="m9 6 6 6-6 6"/>', s),
  chevronDown: (s) => svg('<path d="m6 9 6 6 6-6"/>', s),
  refresh: (s) => svg('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>', s),
  // A counter-clockwise arrow around a play triangle: "play it again".
  replay: (s) => svg('<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6l-2.5 2.5"/><path d="M3.5 3.5v5h5"/><path d="M10 8.8v6.4l5.2-3.2z" fill="currentColor" stroke="none"/>', s),
  zap: (s) => svg('<path d="M13 3 4 14h7l-1 7 9-11h-7z"/>', s),
  play: (s) => svg('<path d="M7 5v14l11-7z" fill="currentColor" stroke="none"/>', s),
  pause: (s) => svg('<path d="M8 5v14M16 5v14" stroke-width="2.4"/>', s),
  mail: (s) => svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', s),
  linkedin: (s) =>
    svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7"/><path d="M8 7v.01"/><path d="M12 17v-4a2 2 0 0 1 4 0v4"/><path d="M12 10v7"/>', s),
  download: (s) => svg('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>', s),
  copy: (s) => svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', s),
  check: (s) => svg('<path d="m5 12 5 5 9-10"/>', s),
  lock: (s) => svg('<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>', s),
  close: (s) => svg('<path d="M6 6l12 12"/><path d="M18 6 6 18"/>', s),
  menu: (s) => svg('<path d="M4 8h16"/><path d="M4 16h16"/>', s),
  expand: (s) => svg('<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>', s),
  badge: (s) => svg('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>', s),
  bolt: (s) => svg('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', s),
  clock: (s) => svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', s),
  user: (s) => svg('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5"/>', s),
  spark: (s) => svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>', s),
};
