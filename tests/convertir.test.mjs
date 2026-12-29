import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zonesActivite, etapes, convertir } from '../outils/convertir.mjs';

test('zones : puissance, Z7 avec Z6, SS ignoré', () => assert.deepEqual(zonesActivite({ icu_zone_times: [{ id: 'Z1', secs: 60 }, { id: 'Z6', secs: 60 }, { id: 'Z7', secs: 60 }, { id: 'SS', secs: 600 }], icu_hr_zone_times: [999] }), [1, 0, 0, 0, 0, 2]));
test('zones : cardio sans capteur de puissance', () => assert.deepEqual(zonesActivite({ icu_hr_zone_times: [60, 60, 60, 60, 60, 60, 60] }), [1, 1, 1, 2, 1, 1]));
test('zones : renfo sans données', () => assert.deepEqual(zonesActivite({}), [0, 0, 0, 0, 0, 0]));
const seuil = { duration: 600, _power: { start: 190, end: 210, value: 200 } }, recup = { duration: 300, _power: { start: 90, end: 110 } };
test('étapes : répétitions dépliées', () => assert.deepEqual(etapes({ ftp: 200, steps: [{ reps: 2, steps: [seuil, recup] }] }), [[10, 100], [5, 50], [10, 100], [5, 50]]));
test('étapes : pas de profil partiel', () => { assert.deepEqual(etapes({ ftp: 200, steps: [seuil, { duration: 60 }] }), []); assert.deepEqual(etapes(null), []); });

const ev = (date, category, plus = {}) => ({ start_date_local: date + 'T00:00:00', category, name: category, ...plus });
const d = convertir({ date: '2026-01-10',
  bienEtre: [{ id: '2026-01-09', ctl: 40, atl: 50, ctlLoad: 80, sleepSecs: 27000, hrv: 60, restingHR: 50 }, { id: '2026-01-10', ctl: 41, atl: 52, ctlLoad: 0, sleepSecs: null }, { id: '2026-01-11', ctl: 40, atl: 45 }],
  activites: [{ start_date_local: '2026-01-09T10:00:00', type: 'Ride', moving_time: 3600, icu_training_load: 80, icu_zone_times: [{ id: 'Z2', secs: 3600 }] }, { start_date_local: '2026-01-09T18:00:00', source: 'STRAVA' }],
  evenements: [ev('2026-01-10', 'WORKOUT', { type: 'Run', description: '- 40 min\n\n- souple', moving_time: 2400 }), ev('2026-01-10', 'NOTE'), ev('2026-01-11', 'TARGET')], courses: [ev('2026-03-01', 'RACE_A')] });
test('conversion', () => {
  assert.equal(d.jours.length, 2);
  assert.deepEqual([d.jours[0].sommeil, d.jours[0].zones, d.jours[1].sommeil, d.jours[1].vfc], [450, [0, 60, 0, 0, 0, 0], null, null]);
  assert.deepEqual(d.prevision, [{ date: '2026-01-11', condition: 40, fatigue: 45 }]);
  assert.deepEqual(d.prevu.slice(0, 3).map(p => [p.titre, p.note]), [['NOTE', true], ['WORKOUT', false], ['Rien de prévu', true]]);
  assert.equal(d.prevu[1].detail, 'Course à pied · 40 min · souple');
  assert.equal(d.prevu.length, 8);
  assert.equal(d.course, '2026-03-01');
  assert.equal(d.derniere.duree, 60);
});
test('intervals.icu : lecture seule', () => {
  const code = readFileSync(new URL('../outils/importer.mjs', import.meta.url), 'utf8');
  assert.equal(code.match(/fetch\(/g).length, 1);
  assert.match(code, /method: 'GET'/);
  assert.doesNotMatch(code, /'(POST|PUT|PATCH|DELETE)'/);
});
