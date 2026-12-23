// Entry point for the render-site plugin (vite.config.js): one function per
// concern, dispatched by page — 'home', '404' or a project id.

import { renderHome } from './home.js';
import { renderProject, projectHead } from './project.js';
import { renderNotFound, notFoundHead } from './notfound.js';
import { renderJsonLd as jsonLd } from './parts.js';

export function renderPage(page = 'home', opts = {}) {
  if (page === 'home') return renderHome(opts);
  if (page === '404') return renderNotFound(opts);
  return renderProject(page, opts);
}

/** Structured data; the 404 page has none. */
export const renderJsonLd = (page = 'home') => (page === '404' ? '' : jsonLd(page));

/** Title and description for a non-home page's <head>. */
export const pageHead = (page) => (page === '404' ? notFoundHead() : projectHead(page));
