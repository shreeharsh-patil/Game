const entryName = 'game-engine-entry';
const validEntry = /^\/assets\/main-[A-Za-z0-9_-]+\.js\?v=[A-Za-z0-9_-]+$/;

export function getEngineEntry(document) {
  const entry = document.querySelector('meta[name="' + entryName + '"]')?.content;
  if (!entry || !validEntry.test(entry)) throw new Error('Missing or invalid game engine entry');
  return entry;
}

export function bindEarlyLegalNotice(document, window) {
  const button = document.getElementById('legal-ok');
  if (!button) throw new Error('Missing legal notice button');
  const shown = Date.now();
  button.addEventListener('click', () => {
    if (window.__legalEarly) return;
    window.__legalEarly = { sec: Math.round((Date.now() - shown) / 1000) };
    try {
      window.localStorage.setItem('sansad-showdown:legal-v1', '1');
    } catch {
      // The same session can continue even if browser storage is blocked.
    }
    document.documentElement.classList.add('legal-accepted');
  }, { once: true });
}
