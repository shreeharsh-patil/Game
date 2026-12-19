import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { getEngineEntry, bindEarlyLegalNotice } from '../src/engine-bridge.mjs';

test('React chooses the same engine module as the original lazy import alias', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const entry = html.match(/<meta name="game-engine-entry" content="([^"]+)">/)?.[1];
  const map = JSON.parse(html.match(/<script type="importmap">([^<]+)<\/script>/)?.[1]);
  assert.equal(getEngineEntry({ querySelector: () => ({ content: entry }) }), entry);
  assert.equal(map.imports['/assets/main-_enmwo5C.js?v=2'], entry);
  assert.match(html, /src="\/src\/main\.jsx"/);
  assert.doesNotMatch(html, /<canvas id="game"/);
  assert.throws(() => getEngineEntry({ querySelector: () => ({ content: 'https://example.com/' }) }));
});

test('React shell preserves the early legal acknowledgment without storage', () => {
  let listener, accepted = false;
  const document = {
    getElementById: () => ({ addEventListener: (_, callback) => { listener = callback; } }),
    documentElement: { classList: { add: value => { accepted = value === 'legal-accepted'; } } },
  };
  const window = { localStorage: { setItem() { throw new Error('blocked'); } } };
  bindEarlyLegalNotice(document, window);
  listener();
  assert.equal(accepted, true);
  assert.equal(typeof window.__legalEarly.sec, 'number');
});
