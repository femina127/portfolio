import { defineConfig } from 'vite';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));

// One page per project, at /projects/<id>/. Each projects/<id>/index.html is a
// stub (<!--page:<id>-->) that is expanded from the root index.html template.
const PROJECTS = ['desiticketwala', 'school-erp', 'codexp', 'servify', 'package-builder'];

// The live origin, for canonical and Open Graph URLs (index.html has the home page's).
const SITE = 'https://femina-suma.vercel.app/';

/** Which page an HTML file renders: 'home', '404' or a project id. */
function pageOf(filename = '') {
  const rel = relative(ROOT, filename).split(sep).join('/');
  if (rel === '404.html') return '404';
  const m = rel.match(/^projects\/([a-z0-9-]+)\/index\.html$/);
  return m ? m[1] : 'home';
}

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Renders every page from the content modules at build time (and on every
 * request in dev), so the shipped HTML is complete and crawlable without any
 * client-side rendering.
 */
function renderSite() {
  let server;
  const load = () =>
    server ? server.ssrLoadModule('/src/render/site.js') : import('./src/render/site.js');

  const expand = {
    // Before Vite processes scripts and links: a project stub becomes the full template.
    name: 'render-site:expand',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const page = pageOf(ctx.filename);
        if (page === 'home') return html;
        const { pageHead } = await load();
        const head = pageHead(page);
        const tpl = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
        if (page === '404') {
          // Served at any depth, so public files are absolute; no loader, no
          // canonical, and kept out of search results.
          return tpl
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(head.title)}</title>`)
            .replace(/(<meta name="description" content=")[^"]*/, `$1${attr(head.description)}`)
            .replace(/(<meta name="robots" content=")[^"]*/, '$1noindex, follow')
            .replace(/\s*<link rel="canonical"[^>]*>/, '')
            .replace(/\s*<meta property="og:url"[^>]*>/, '')
            .replace(/\s*<div class="ld" data-loader[\s\S]*?<!--\/loader-->/, '')
            .replace(/(href|content)="(favicon\.svg|favicon-32\.png|apple-touch-icon\.png)/g, '$1="/$2');
        }
        return tpl
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(head.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${attr(head.title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${attr(head.title)}`)
          .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}projects/${page}/`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}projects/${page}/`)
          // Public files are referenced relatively; project pages sit two folders down.
          .replace(/(href|content)="(favicon\.svg|favicon-32\.png|apple-touch-icon\.png|og-image\.jpg)/g, '$1="../../$2');
      },
    },
  };

  const render = {
    name: 'render-site',
    configureServer(s) {
      server = s;
      // Content and templates are not part of the client graph — reload on change.
      s.watcher.on('change', (file) => {
        if (/src[\\/](content|render)[\\/]/.test(file) || /index\.html$/.test(file)) s.ws.send({ type: 'full-reload' });
      });
      import('./src/content/profile.js').then(({ profile }) => {
        if (!profile.contact.email && !profile.contact.linkedin) {
          s.config.logger.warn('\n  [portfolio] No contact channels set — add them in src/content/profile.js (contact.email / contact.linkedin).\n');
        }
      });
    },
    // After Vite's own processing: fill in the rendered page (its asset URLs stay as written).
    async transformIndexHtml(html, ctx) {
      const { renderPage, renderJsonLd } = await load();
      const page = pageOf(ctx.filename);
      return html
        .replace('<!--app-->', renderPage(page, { dev: Boolean(server) }))
        .replace('<!--json-ld-->', renderJsonLd(page));
    },
  };

  // The host serves 404.html at whatever path was missed (/a/b/c), where
  // relative asset URLs would point nowhere: make that page's URLs absolute.
  const absolute404 = {
    name: 'render-site:404-absolute',
    apply: 'build',
    writeBundle({ dir }) {
      const file = resolve(dir, '404.html');
      if (!existsSync(file)) return;
      const html = readFileSync(file, 'utf8').replace(/((?:src|href)=")\.\//g, '$1/');
      writeFileSync(file, html);
    },
  };

  return [expand, render, absolute404];
}

/**
 * Locally, answer a missing page the way Vercel does: the 404 page with
 * status 404 (Vite's default would serve the home page), and a folder
 * without its trailing slash redirected to it (/projects/servify → /projects/servify/).
 */
function serveNotFound() {
  // A page request: a browser asks for text/html; curl and friends accept anything.
  const wantsHtml = (req) => {
    const accept = req.headers.accept || '*/*';
    return (req.method === 'GET' || req.method === 'HEAD') && (accept.includes('text/html') || accept === '*/*');
  };

  /** Shared by dev and preview: `dir` is where pages live, `page` renders the 404. */
  const handler = (dir, page) => async (req, res, next) => {
    const [url, query = ''] = req.url.split('?');
    if (!wantsHtml(req) || url.endsWith('.html')) return next(); // an existing page was already matched
    let path = url;
    try { path = decodeURIComponent(url); } catch { /* keep it encoded */ }
    if (!path.endsWith('/') && existsSync(join(dir, path, 'index.html'))) {
      res.writeHead(308, { Location: `${url}/${query ? `?${query}` : ''}` });
      return res.end();
    }
    try {
      const html = await page(req);
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : html);
    } catch (err) {
      next(err);
    }
  };

  return {
    name: 'serve-not-found',
    // Returned functions run after Vite's own page matching, before its bare 404.
    configureServer(server) {
      return () => server.middlewares.use(handler(ROOT, (req) =>
        server.transformIndexHtml('/404.html', readFileSync(resolve(ROOT, '404.html'), 'utf8'), req.originalUrl)));
    },
    configurePreviewServer(server) {
      const out = resolve(ROOT, server.config.build.outDir);
      return () => server.middlewares.use(handler(out, async () => readFileSync(join(out, '404.html'), 'utf8')));
    },
  };
}

export default defineConfig({
  base: './',
  // Multi-page: no single-page fallback to index.html (serveNotFound answers misses).
  appType: 'mpa',
  plugins: [renderSite(), serveNotFound()],
  server: { host: '127.0.0.1', port: 5173, allowedHosts: ['.ngrok-free.app'] },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    target: 'es2020',
    cssMinify: true,
    rollupOptions: {
      input: {
        main: resolve(ROOT, 'index.html'),
        notFound: resolve(ROOT, '404.html'),
        ...Object.fromEntries(PROJECTS.map((id) => [id, resolve(ROOT, 'projects', id, 'index.html')])),
      },
    },
  },
});
