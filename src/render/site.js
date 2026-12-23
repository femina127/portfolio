// Entry point for the render-site plugin (vite.config.js): one function per
// concern, dispatched by page — 'home' or a project id.

import { renderHome } from './home.js';
import { renderProject, projectHead } from './project.js';
import { renderJsonLd } from './parts.js';

export { renderJsonLd };

export function renderPage(page = 'home', opts = {}) {
  return page === 'home' ? renderHome(opts) : renderProject(page, opts);
}

/** Title and description for a project page's <head>. */
export const pageHead = (page) => projectHead(page);
