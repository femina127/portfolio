// Text splitting for motion: word masks and single characters.
// Inline markup (<em>, <mark>) is kept; screen readers still read the text.

import { $$ } from './dom.js';

/** Wrap text nodes into word masks (keeps inline markup like <em>). */
export function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const w = document.createElement('span');
          w.className = 'sw-w';
          const i = document.createElement('span');
          i.className = 'sw-i';
          i.textContent = part;
          w.append(i);
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(el);
  return $$('.sw-i', el);
}

/** Wrap each character (keeps inline markup); spaces stay plain text.
    Each word's characters sit in one unbreakable .chw, so a line can only
    break between words, never inside one (adjacent inline-blocks would). */
export function splitChars(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/( +)/).forEach((part) => {
          if (!part) return;
          if (/^ +$/.test(part)) return frag.append(part);
          const word = document.createElement('span');
          word.className = 'chw';
          [...part].forEach((c) => {
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c;
            word.append(s);
          });
          frag.append(word);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(el);
  return $$('.ch', el);
}
