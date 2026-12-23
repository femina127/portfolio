import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));

// One page per project, at /projects/<id>/. Each projects/<id>/index.html is a
// stub (<!--page:<id>-->) that is expanded from the root index.html template.
const PROJECTS = ['desiticketwala', 'school-erp', 'codexp', 'servify', 'package-builder'];

/** Which page an HTML file renders: 'home' or a project id. */
function pageOf(filename = '') {
  const rel = relative(ROOT, filename).split(sep).join('/');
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
        return tpl
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${attr(head.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${attr(head.title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${attr(head.title)}`)
          .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${attr(head.description)}`)
          .replace(/(<meta property="og:type" content=")[^"]*/, '$1article')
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

  return [expand, render];
}

export default defineConfig({
  base: './',
  plugins: [renderSite()],
  server: { host: '127.0.0.1', port: 5173, allowedHosts: ['.ngrok-free.app'] },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    target: 'es2020',
    cssMinify: true,
    rollupOptions: {
      input: {
        main: resolve(ROOT, 'index.html'),
        ...Object.fromEntries(PROJECTS.map((id) => [id, resolve(ROOT, 'projects', id, 'index.html')])),
      },
    },
  },
});
