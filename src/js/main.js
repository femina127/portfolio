// Progressive enhancements. The page is fully readable without JavaScript;
// each module adds behaviour on top and fails independently.

// Styles are linked from index.html (render-blocking), not imported here.

import { initHeader, initActiveNav, initMobileMenu, initDialogs, initCopy } from './ui.js';
import { initReveals, initCountUps, initMagnetic } from './effects.js';
import { initDiagrams } from './flow.js';
import { initHeaderTheme } from './motion.js';
import { initSite } from './site.js';
import { initProject } from './project.js';
import { initNotFound } from './notfound.js';
import { initTheme } from './theme.js';
import { initLoader } from './loader.js';
import { initDeepLink } from './deeplink.js';

const modules = [
  initTheme,
  initHeader,
  initActiveNav,
  initMobileMenu,
  initDialogs,
  initReveals,
  initCountUps,
  initMagnetic,
  initDiagrams,
  initCopy,
  initSite,
  initProject,
  initNotFound,
  initHeaderTheme,
  initDeepLink,
  initLoader,
];

for (const init of modules) {
  try {
    init();
  } catch (err) {
    console.error(`[portfolio] ${init.name} failed`, err);
  }
}
