import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { importer, CleRefusee } from '../intervals.js';
const maintenant = Date.parse('2026-01-10T07:00:00Z');
const faux = (statut, vus = []) => async (url, o) => { vus.push([url, o]); return { status: statut, ok: statut === 200, json: async () => url.includes('/wellness') ? [{ id: '2026-01-10', ctl: 40, atl: 50 }] : [] }; };

test('lecture seule : uniquement des GET, vers intervals.icu', async () => {
  const vus = [], d = await importer({ cle: 'abc', chercher: faux(200, vus), maintenant });
  assert.equal(d.date, '2026-01-10');
  assert.equal(vus.length, 4);
  for (const [url, o] of vus) { assert.equal(o.method, 'GET'); assert.ok(url.startsWith('https://intervals.icu/api/v1/athlete/0/')); assert.equal(atob(o.headers.Authorization.slice(6)), 'API_KEY:abc'); }
  assert.doesNotMatch(readFileSync(new URL('../intervals.js', import.meta.url), 'utf8'), /'(POST|PUT|PATCH|DELETE)'/);
});
test('clé refusée reconnue', () => assert.rejects(importer({ cle: 'x', chercher: faux(401), maintenant }), CleRefusee));
test('panne du site signalée', () => assert.rejects(importer({ chercher: faux(500), maintenant }), /500/));
