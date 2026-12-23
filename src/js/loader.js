// The loading screen: "GET /femina-suma" connecting. It is painted by inline
// CSS in index.html before any stylesheet or script arrives, so a refresh never
// shows raw content. Here it lifts once fonts are ready (and a short minimum
// has passed), then the hero's own animation takes over via `pageReady`.

let release;
export const pageReady = new Promise((r) => { release = r; });

export function initLoader() {
  const el = document.querySelector('[data-loader]');
  if (!el) return release();
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('fs-loaded') === '1'; sessionStorage.setItem('fs-loaded', '1'); } catch (e) { /* private mode */ }
  // Measured from navigation start, so a slow network never adds extra wait.
  const min = rm ? 0 : seen ? 450 : 1150;
  const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([Promise.all([fonts, wait(min - performance.now())]), wait(3500)]).then(() => {
    const status = el.querySelector('[data-loader-status]');
    if (status) status.textContent = '200 OK';
    el.classList.add('is-ok');
    setTimeout(() => {
      el.classList.add('is-done');
      release(); // same frame: the hero sets its start state before the curtain uncovers it
      setTimeout(() => el.remove(), rm ? 200 : 900);
    }, rm ? 0 : 260);
  });
}
