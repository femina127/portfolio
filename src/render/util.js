// Small helpers for build-time HTML rendering.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for safe use in HTML text and attribute positions. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Join an array of strings (or render a list with a mapper). */
export const list = (items = [], render = (x) => x) => items.map(render).join('');

/** Render only when the condition is truthy. */
export const when = (cond, render) => (cond ? render() : '');

/** Zero-padded index, e.g. 1 → "01". */
export const pad = (n) => String(n).padStart(2, '0');

/**
 * Split text segments into individually animatable words.
 * segments: [{ t: 'text', em?: true }]  — returns words wrapped in mask spans.
 * The text stays fully readable without JS; the masks only animate when html.js is set.
 */
export function splitWords(segments, start = 0) {
  let i = start;
  return segments
    .map((seg) =>
      seg.t
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => `<span class="w${seg.em ? ' w-em' : ''}"><span class="wi" style="--i:${i++}">${esc(word)}</span></span>`)
        .join(' '),
    )
    .join(' ');
}

/** Wrap each word for scroll-scrubbed highlighting. */
export const scrubWords = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => `<span class="sw">${esc(w)}</span>`)
    .join(' ');

/* ------------------------------------------------------------------ */
/* Tiny build-time syntax highlighter for the code sketches.           */
/* ------------------------------------------------------------------ */

const KEYWORDS = {
  php: /\b(public|function|interface|return|if|use|abort|array|string|int|new|static)\b/g,
  python: /\b(for|in|if|else|break|range|return|def|import|from)\b/g,
  yaml: null,
  log: null,
  tree: null,
};

/**
 * Highlight one line of code. Comments are split off first so keyword
 * matching never touches comment text; strings are matched before keywords.
 */
function highlightLine(line, lang) {
  let code = line;
  let comment = '';
  const commentMatch = lang === 'php' ? line.match(/\/\/.*$/) : ['python', 'yaml', 'tree'].includes(lang) ? line.match(/(^|\s)#.*$/) : null;
  if (commentMatch) {
    code = line.slice(0, commentMatch.index);
    comment = line.slice(commentMatch.index);
  }

  let html;
  if (lang === 'log') {
    const m = code.match(/^(\S+)(\s+)(\w+)(:)(.*)$/);
    html = m
      ? `<span class="tk-dim">${esc(m[1])}</span>${m[2]}<span class="tk-key">${esc(m[3])}</span>${esc(m[4])}${esc(m[5])}`
      : esc(code);
  } else if (lang === 'yaml') {
    const m = code.match(/^(\s*)([\w-]+)(:)(.*)$/);
    html = m ? `${m[1]}<span class="tk-key">${esc(m[2])}</span>${esc(m[3])}<span class="tk-str">${esc(m[4])}</span>` : esc(code).replace(/^(\s*-\s)/, '<span class="tk-dim">$1</span>');
  } else if (lang === 'tree') {
    html = esc(code).replace(/^([│├└─\s]+)/, '<span class="tk-dim">$1</span>');
  } else {
    // Tokenise strings, variables and keywords in one pass to avoid nested replacements.
    const re = /("[^"]*"|'[^']*')|(\$\w+)|([A-Za-z_]\w*)(?=\()|(\b\d+\b)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(code))) {
      out += kw(esc(code.slice(last, m.index)), lang);
      if (m[1]) out += `<span class="tk-str">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-var">${esc(m[2])}</span>`;
      else if (m[3]) out += KEYWORDS[lang] && new RegExp(`^${KEYWORDS[lang].source}$`).test(m[3]) ? `<span class="tk-key">${esc(m[3])}</span>` : `<span class="tk-fn">${esc(m[3])}</span>`;
      else if (m[4]) out += `<span class="tk-num">${esc(m[4])}</span>`;
      last = re.lastIndex;
    }
    html = out + kw(esc(code.slice(last)), lang);
  }
  return html + (comment ? `<span class="tk-com">${esc(comment)}</span>` : '');
}

function kw(escaped, lang) {
  const re = KEYWORDS[lang];
  return re ? escaped.replace(re, '<span class="tk-key">$1</span>') : escaped;
}

/** Highlight a code block; returns line-numbered HTML. */
export function highlight(code, lang) {
  return code
    .split('\n')
    .map((line) => `<span class="code-line">${highlightLine(line, lang) || ' '}</span>`)
    .join('');
}
