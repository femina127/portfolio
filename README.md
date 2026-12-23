# Femina Suma — Portfolio

A portfolio for a full-stack software engineer with a strong backend core, who builds with AI and builds AI into products. It's built with **Vite** and plain **HTML, CSS and JavaScript**, with no UI framework and no runtime services.

There are six pages: a concise home page and one case-study page per project. Every page is rendered to static HTML at build time from plain data files. Search engines and visitors without JavaScript get the complete content; JavaScript only adds the motion and interactions.

## Run it locally

Requires Node.js 18 or newer.

```bash
cd /Users/AtliQ/Desktop/PROJECTS/portfolio
npm install        # once
npm run dev        # http://127.0.0.1:5173
```

To build and preview the production version:

```bash
npm run build      # outputs to dist/
npm run preview    # http://127.0.0.1:4173
```

Both servers listen on `127.0.0.1` only, so they aren't exposed to your network.

## How the site is organised

**The concept: Trace.** The site is one HTTP request travelling through her system. It opens with a loading screen that runs the request (`GET /femina-suma`, dns → tcp → tls → ttfb, then `200 OK`), and the hero answers it. The protocol shown is `HTTP/2` with a TLS 1.3 badge, which is what the live site really serves: HTTPS is HTTP carried over TLS, so the version line reads `HTTP/2`, never "HTTPS/2". Every section is a *span* in the trace, and a trace rail on the left shows where you are. The metaphor fits a full-stack engineer: a request travels from the interface through the API to the database and back.

**The home page is a hook, not a CV.** Each project appears exactly once on it, as one card in the work run. Everything else about a project lives on its own page. Nothing on the home page repeats.

**Numbers policy.** No volume counts (commits, models, migrations, routes, lines): they undersell three years of work. Facts are about *how* things were built, such as "2 countries on one codebase" or "0 destructive changes to a live schema". The hero's track record is outcomes and recognition only (4× Performer of the Quarter, 100% on-time delivery, 60% faster deployments, 40–50% better Core Web Vitals).

### Home (`/`)

| Span | Path | What it shows |
| --- | --- | --- |
| 00 Request | `/` | The request line, the name rendered the way a browser paints it (a JSON field types in, letters fly into layout boxes, paint fills them), the claim with a four-number track record (`stats` in `profile.js`), "See the work" and "Résumé", and the response headers: role, stack, what she builds, clients, current work |
| 01 The whole request | `/stack` | "One engineer, the whole request." The section pins; a request packet drops through six layers (interface, API, integrations, data, AI, ship), lighting each layer and its skills, then the response travels back up with `200 OK` |
| 02 Selected work | `/work` | A pinned horizontal run of five cards plus "Also shipped" (smaller projects; a live site is linked from its name), all the same size. Each card is a short pitch (name, one line, its strongest fact, stack, "Read the case study") beside a console that acts out the failure that system was built to survive. Below 1024px the cards stack |
| 03 Path | `/path` | The career as a rising staircase, 2023 → now (the 2026 step links to how the School ERP is built with AI agents: `more` on a `path` entry in `sections.js`), then a facts row (`experience.meta`: role, education, hackathons) and certifications (grouped by issuer: Anthropic Academy and Codebasics, each with a verify link) |
| 04 Contact | `/contact` | "Let's build it right.", contact channels, the three "built before" cases, and the footer |

### Case studies (`/projects/<id>/`)

One page per project: `desiticketwala`, `school-erp`, `codexp`, `servify`, `package-builder`. The sections follow the project's own content:

| Section | What it shows |
| --- | --- |
| Overview | The name, role, period and live site (when the project has a `url`), the product's stack as a live slice (a request keeps travelling down and back) and its facts |
| The problem | What makes the product hard, read word by word as you scroll |
| Try to break it | The failure it was designed to survive. It plays when you arrive; "inject failure" replays it |
| How it works | The architecture diagram with its narrated flow player |
| What I owned | Contributions and what changed because of them |
| How it was built | School ERP only: the AI-assisted delivery workflow as a git graph (“agents branch, I merge”), six steps from spec to hand-off, each with the human call, the agents' part and the proof; then the tools in daily use. Content: `pipeline` and `builtWith` in `ai.js` |
| Hard calls / Where the model stops | Questions the system had to answer; for AI products, the trust boundary read as a code review (a diff from model to code) |
| Decisions | The design decisions, numbered |
| Screens | Screenshots, when there are any (Servify) |
| Stack | Everything it runs on, then a link to the next case study |

### On every page

- **30-second summary:** a dialog styled as a response card. A real 30-second timer runs while you read; the name sets in, four proof tiles each lead with a verified fact and link to their case study, and the six layers fill in turn. There is one button for it per screen: the header pill (from 1181px, where it shows its label), the hero button below that width, and the menu on phones.
- **Footer:** where the request completes: `GET /femina-suma` with a trace line, a large outlined `200 OK` (labelled `HTTP/2 · TLS 1.3`) that fills in as you reach the end of the page, then the copyright and "Back to the top". It deliberately repeats nothing from the page (no case-study list, nav or name block).

### 404 (`/404.html`)

The host serves `404.html` for any path that does not exist, at whatever depth was asked for, so its asset URLs are absolute (the build rewrites them) and every link on it starts with `/`. It keeps the Trace concept: `GET <the path you asked for>`, a large outlined `404 Not Found` that fills in, and a waterfall of the real timings of that very request (dns, tcp, tls, then the route that matched nothing), read from the Navigation Timing API, with the protocol it actually used. A route table lists every path that does resolve, and a near miss (`/projects/servfy`, `/sch`, `/resume`) gets a "did you mean". It has no loading screen and is `noindex`. Rendered by `src/render/notfound.js`; behaviour in `src/js/notfound.js`. `npm run dev` and `npm run preview` answer missing paths the same way (status 404, and `/projects/<id>` redirected to `/projects/<id>/`), through the `serveNotFound` plugin in `vite.config.js`; try http://127.0.0.1:5173/anything.

## Edit the content

All text lives in `src/content/`. You shouldn't need to touch the templates.

| File | What it holds |
| --- | --- |
| `profile.js` | Name, intro, "currently" line, **contact channels**, résumé path, and the 30-second summary (`tldr`: who, best at, the four proof tiles with the fact each one leads with, core stack) |
| `work.js` | The five projects: one-liner, problem, facts, ownership, impact, challenges, decisions, diagram and narrated flow, screenshots; `moreWork` for "Also shipped" |
| `sections.js` | About (with the "What if…?" failure for each project), the six stack layers, the career path, experience (with `meta`, the facts row under the path) and certifications (`workflow.certifications`: groups of `{ issuer, items }`; Codebasics links are `https://codebasics.io/certificate/<CB number on the PDF>`), and the contact pitch (`contactPitch`: the lead and the three "built before" lines, each pointing at its case study) |
| `ai.js` | Trust boundaries (the diffs on AI case studies) and the School ERP's delivery pipeline with its agents and intro line (`builtWith`), shown in that case study's "How it was built" |

Which fact a home card leads with is set in `HOOK_FACT` in `src/render/home.js`; the card order is `WORK_ORDER` there.

`activity.js`, `highlights.js` (content) and `src/js/chapters.js` are no longer used. They are kept in case those pieces come back.

In dev mode, saving any content or template file reloads the page.

### Contact details and résumé

The contact section and the 30-second summary only show channels that have a value:

```js
// src/content/profile.js
contact: {
  email: 'you@example.com',   // a plain address: adds an Email card with a copy button
  linkedin: 'https://www.linkedin.com/in/your-handle',
},
resume: 'Femina-Suma-Resume.pdf',   // a file in public/; '' hides every résumé button
```

With no channels set, the contact section shows a neutral fallback line, and in development a reminder appears in the terminal and on the page.

### Résumé

The résumé lives next to the site so the two tell the same story. `resume/resume.html` is the source (US Letter, two pages); edit it, then run:

```bash
npm run resume
```

This prints it with headless Chrome (no dependencies; set `CHROME=/path/to/chrome` if Chrome isn't in `/Applications`) and warns if it runs past two pages:

| Output | What it is |
| --- | --- |
| `public/Femina-Suma-Resume.pdf` | The website's copy, linked from the hero, the contact section and the 30-second summary. **No phone number.** |
| `Femina Suma Full Stack.pdf` | The private copy to send to recruiters, with the phone number. Built only when `resume/private.json` exists: `{ "phone": { "display": "+91-…", "href": "tel:+91…" } }` |

The phone number is never in `resume.html`. `resume/private.json` and every PDF in the project root are git-ignored (see `.gitignore`), so the private copy and its number stay on your machine.

### Architecture diagrams

Each case study's diagram is plain data in `work.js`:

- **Nodes** have `x`/`y` positions on a column grid (`12, 218, 424, 630, 836`). A node can also set `tone: 'accent' | 'muted'` and a `note`, which appears on hover or tap.
- **Edges** connect node ids. Optional `s`/`t` choose the side of the node an edge leaves from and arrives at (`l`, `r`, `t`, `b`); `dashed` and `label` are also available.
- **Flow** (`flow` on the project) is an ordered list of `{ node, text }` steps in plain language. The player plays it when the diagram settles in view; visitors can pause, step or click any step. The steps are also rendered as a readable list for visitors without JavaScript or using screen readers.

### Screenshots

Case-study screenshots live in `public/work/<project>/` and are listed in a project's `gallery` array. The Servify screenshots are optimised WebP copies of the proof of concept's own screenshots, and they show fictional demo data only.

## Project structure

```text
portfolio/
├── index.html            # document shell: loading screen, critical CSS, SEO meta, placeholders
├── projects/<id>/index.html   # one stub per case study; filled from index.html at build time
├── 404.html              # stub for the 404 page; filled from index.html at build time
├── vite.config.js        # render-site plugin (expands the stubs, renders each page) and the seven inputs
├── vercel.json           # security headers and asset caching on Vercel
├── og/                   # the link-preview card (card.html) and its build (build.mjs → npm run og)
├── public/               # copied as-is: favicon, social image, robots.txt, sitemap.xml, screenshots, résumé PDF
├── resume/               # résumé source (resume.html) and its PDF build (build.mjs → npm run resume)
└── src/
    ├── content/          # all copy and data (edit these)
    ├── render/
    │   ├── site.js       # entry: renders a page by name ('home', '404' or a project id)
    │   ├── home.js       # the home page: hero, stack, work run, path, contact, footer
    │   ├── project.js    # a case-study page
    │   ├── notfound.js   # the 404 page
    │   ├── parts.js      # shared: header, 30-second summary, lightbox, JSON-LD
    │   ├── diagram.js    # architecture diagrams
    │   ├── viz.js        # the failure scenes
    │   ├── mark.js       # the FS monogram (same drawing as public/favicon.svg)
    │   └── icons.js, util.js
    ├── styles/
    │   ├── index.css     # imports fonts and every stylesheet; linked from index.html (render-blocking)
    │   ├── main.css, chapters.css, theme.css, site.css   # base, components and the Trace design system
    │   ├── home.css      # stack tower, work cards, staircase
    │   ├── project.css   # case-study pages
    │   ├── summary.css   # the 30-second summary and the footer
    │   └── notfound.css  # the 404 page
    └── js/
        ├── main.js       # entry: starts each module independently
        ├── deeplink.js   # links to a section from another page land on it once the page has settled
        ├── loader.js     # the loading screen; pageReady resolves when it lifts
        ├── site.js       # home motion: hero, stack, work run and incidents, rail, headings, path, contact, footer
        ├── replay.js     # entrances that play whenever a block comes into view, either direction
        ├── project.js    # case-study motion
        ├── notfound.js   # 404: the requested path, real request timings, "did you mean"
        ├── tldr.js       # the 30-second summary's motion and timer
        ├── split.js      # word and character splitting
        ├── motion.js     # GSAP plugins, header theme, scene timelines
        ├── flow.js       # diagram inspection and the narrated flow player
        ├── theme.js      # light/dark switch (View Transitions reveal, saved in localStorage)
        ├── effects.js    # reveals, magnetic buttons
        └── ui.js, dom.js # header, nav, menu, dialogs, copy
```

## Dependencies

All of these are installed locally, and the built site makes **no third-party requests**.

| Package | Why |
| --- | --- |
| `vite` (dev only) | Dev server and production bundler |
| `@fontsource-variable/inter` | Body typeface, self-hosted |
| `@fontsource-variable/fraunces` | Display typeface, self-hosted (optical-size axis only, to keep it light) |
| `@fontsource-variable/jetbrains-mono` | Monospace labels, self-hosted |
| `gsap` 3.15 | Scroll-linked motion (ScrollTrigger, ScrambleText, DrawSVG, MotionPath). Free under GSAP's standard "no charge" licence and bundled into the build, so nothing loads from a CDN |

## Motion

GSAP drives everything. There are two kinds of motion, and both work in either scroll direction:

- **Scroll-linked** (the pins, the horizontal work run, the hero peel): position follows the scrollbar, so scrolling back runs it backwards.
- **Entrances** (`src/js/replay.js`): each block plays whenever it comes into view, from below while scrolling down and from above while scrolling back up, and rewinds (in at most ~0.6s) as it leaves on either edge. Nothing plays behind the loading screen; whatever is in view, including after a deep link like `/#work`, starts as the screen lifts.

- **Loading screen:** painted by inline CSS before anything else loads, so a refresh never shows unstyled content. It stays at least 1.15s on the first visit (0.45s after that in the same tab) and lifts like a curtain; the hero intro starts as it lifts.
- **Hero:** the request line types in, `{ "name": "Femina Suma" }` fills, each letter flies into a layout box, then paint fills it and the status scrambles to `200 OK`. Scrolling away peels the paint off again (the intro drives `--paint`, the scroll drives `--peel`; CSS multiplies them, so the two never fight). Once the name has left the screen it renders again every time it comes back, and a page opened further down (a deep link, a restored scroll) plays it when you scroll up to the hero.
- **Stack (≥1024px, when the tower fits the screen):** the section pins; the packet drops layer by layer, each layer filling and its skills lighting up, then the response climbs back. Otherwise each layer lights as it comes into view.
- **Work run (≥1024px):** the section pins and vertical scroll moves the cards sideways. Each card tilts in (no scaling, so every card reads at the same size). The first card's console plays as the section arrives; every other card's plays when the run carries it past the middle of the screen, rewinds when it leaves and plays again when you come back. Leaving the whole section resets the cards; that reset's end is counted from the pin's end, otherwise it fires mid-run. "Replay" plays it again on demand.
- **Headings:** each headline rises word by word out of masks.
- **Path:** each step's riser and tread draw in turn, so the staircase climbs (step by step on phones).
- **Case studies:** the School ERP's git graph draws step by step and the selected step follows the scroll (or the one you point at); the title sets letter by letter, the stack slice loops a request, facts resolve out of noise, the problem is read word by word, the failure plays on arrival, lists rise in from whichever side they arrive (and sink out the side they leave), the trust boundary draws and its diff applies line by line.
- **Contact and footer:** the headline reveals letter by letter and the three "built before" cases slide in and draw their project colour. In the footer the trace line draws and `200 OK` fills from the left as you scroll (scrubbed, so it empties again going back up); at the very bottom the line switches from "receiving…" to "request complete".
- **Trace rail:** each span's bar fills while its section is read. The last span completes at the very bottom of the page (it could never reach the usual end line).
- **Theme switch:** a circle reveal from the button (View Transitions API), with an instant swap as fallback.

Triggers inside a pinned section declare it (`pinnedContainer`), so positions stay right when the page is refreshed, resized or opened with a deep link below a pin. GSAP only adds a pin's length to triggers that *start* during the pin, so an entrance that starts before its section pins and leaves after it needs its end counted from the pin's end.

Links to a section from another page (a case study's "Work" or "Experience", or `/projects/school-erp/#built` from the home page) land on that section once the page has settled (`src/js/deeplink.js`). The browser's own jump happens before the pins add their length, so the section is landed on again after each refresh until the visitor scrolls; a reload keeps the browser's remembered position. The logo always links to `/` with no hash, and on the home page it scrolls back to the top and clears the hash.

## Theme and icon

- **Dark theme:** a switch in the header. An inline script in `<head>` applies the saved choice (or the system setting) before first paint, so there is no flash. Tokens live in `html[data-theme='dark']` in `src/styles/site.css`; always-dark panels (contact, diagrams) use `.theme-dark` in `src/styles/main.css`. The palette is calm on purpose, so it does not glare: the light theme ("Mist") is a soft lavender-grey paper with off-white cards and deep slate ink, and the dark theme ("Dusk") is a violet-grey night lifted off black, with off-white text (about 13:1 contrast instead of 17:1) and dusty lilac and sea accents. The contact panel is a deep dusk grey in both themes rather than black. Values are generated in OKLCH; every text colour passes WCAG AA on every surface, and the five project colours are clearly apart from each other and from the status green and red. In dark mode solid buttons are lilac rather than a near-white pill. Servify is orchid in both themes (it used to be coral, the same colour as the error red).
- **Favicon:** an FS monogram cut from the site's own Fraunces typeface: a roman F interlocked with an italic sea-blue S, with a full stop (the request's packet), on a tile in the theme's dusty lilac (the same palette as the site). `public/favicon.svg` is the source; `favicon-32.png` and `apple-touch-icon.png` are rendered from it. The header brand mark uses the same drawing (`src/render/mark.js`).

## Accessibility and performance

- **Semantics:** landmarks, a skip link, one `h1` per page and an ordered heading structure. Split text keeps each word unbreakable, so names never break mid-word.
- **Keyboard:** every control is a native button or link; diagram nodes can be focused and Enter jumps the flow to them; the summary and the lightbox use the native `<dialog>` element (Escape closes, focus returns).
- **Without JavaScript:** all content is in the HTML and the loading screen never shows. JavaScript-only controls (replay, inject, rail, theme switch) are hidden.
- **Reduced motion:** no pinning, scrubbing or entrance animation; the stack shows every layer, scenes show their final frame, the summary has no timer, and all text is fully visible.
- **Responsive:** tested at 320, 390, 820, 1024, 1280 and 1440px wide. Below 1024px the work cards stack, and the rail is hidden below 1180px.
- **Performance:** no canvas or WebGL; the motion is CSS transforms and SVG only. Fonts are self-hosted and split by character set.

## SEO

- `index.html` has the title, description, keywords, robots and Open Graph / Twitter meta. Project pages get their own title and description at build time. Every page has an absolute canonical URL and `og:url` on `https://femina-suma.vercel.app/`.
- **Link previews:** the social image (`public/og-image.jpg`, 1200×630) is the hero as a card. Its source is `og/card.html` (the track record comes from `src/content/profile.js`); rebuild it with `npm run og`. `og:image` is an absolute URL with a version (`?v=2`): bump it whenever the image changes, because LinkedIn, WhatsApp and Slack cache previews by URL. To refresh a preview that is already cached, run the URL through LinkedIn's Post Inspector (LinkedIn) or Facebook's Sharing Debugger (Facebook); WhatsApp has no refresh tool, so share a fresh URL such as `/?v=2` there.
- `renderJsonLd()` in `src/render/parts.js` adds `Person` structured data on the home page and `CreativeWork` on each case study.
- `public/robots.txt` and `public/sitemap.xml` point at `https://femina-suma.vercel.app/`. Update both (and the canonical URLs in `index.html` and `vite.config.js`) if the domain changes.

## Hosting and security

Hosted on Vercel from this repository. Vercel serves the site only over HTTPS: HTTP/2 on TLS 1.3, with HSTS (`max-age=63072000; includeSubDomains; preload`), and redirects `http://` to `https://`. `vercel.json` adds the usual hardening headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and `frame-ancestors`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`) and a one-year immutable cache for the hashed files in `/assets/`.

## Privacy

The portfolio runs completely offline. It uses no analytics, no cookies, no external fonts or scripts, no CDN and no third-party APIs. The only outbound links are LinkedIn, the certificate verification pages and the live sites of shipped projects, which open only when clicked. The public résumé has no phone number (see [Résumé](#résumé)).

Confidential client names from the underlying projects have been replaced with neutral descriptions.
