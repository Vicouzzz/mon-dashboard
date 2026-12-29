import test from 'node:test';
import assert from 'node:assert/strict';
import { zone, etatFraicheur, fourchette, alerte, bloc, prevision, chargeEtapes, duree } from '../calculs.js';

const semaine = (charge, zones = [10, 80, 10, 0, 0, 0]) => Array.from({ length: 7 }, () => ({ charge: charge / 7, zones }));
const nom = (...s) => bloc(s.flat()).nom;

test('zones de puissance', () => assert.deepEqual([54, 55, 75, 76, 90, 91, 105, 106, 120, 121].map(zone), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5]));
test('limites de la fraîcheur', () => assert.deepEqual([-31, -30, -11, -10, 4, 5, 24, 26].map(f => etatFraicheur(f).nom),
  ['Risque', 'Progression', 'Progression', 'Zone grise', 'Zone grise', 'Frais', 'Frais', 'Trop de repos']));
test('fourchette : 14 jours minimum, absents ignorés', () => {
  assert.equal(fourchette(Array(13).fill(50)), null);
  assert.equal(fourchette([...Array(13).fill(50), null]), null);
  assert.deepEqual(fourchette([...Array(7).fill(48), ...Array(7).fill(52)]), { bas: 48, haut: 52, moyenne: 50 });
});
test('fourchette : seulement les 60 derniers jours', () => assert.equal(fourchette([...Array(30).fill(999), ...Array(60).fill(50)]).moyenne, 50));
test('alerte', () => {
  const f = { bas: 48, haut: 52 };
  assert.deepEqual([47, 48, 52, 53].map(v => alerte(v, f)), [-1, 0, 0, 1]);
  assert.equal(alerte(null, f), 0);
  assert.equal(alerte(40, null), 0);
});
test('blocs', () => {
  const n = semaine(400);
  assert.equal(nom(n, n, n, n, semaine(270)), 'Repos');
  assert.equal(nom(n, n, n, semaine(10), semaine(280)), 'Reprise');
  assert.equal(nom(n, n, n, n, semaine(400, [30, 52, 8, 0, 10, 0])), 'Intensité');
  assert.equal(nom(n, n, n, n, semaine(400, [30, 45, 5, 20, 0, 0])), 'Seuil');
  assert.equal(nom(n, n, n, n, n), 'Endurance');
  assert.equal(nom(n, n, n, n, semaine(400, [10, 50, 40, 0, 0, 0])), 'Mixte');
});
test('bloc : historique trop court ou sans entraînement', () => {
  assert.equal(bloc(semaine(400)), null);
  assert.equal(nom(...Array(5).fill(semaine(0))), 'Repos');
});
test('prévision : la séance du jour compte pour demain, sauf si elle est déjà faite', () => {
  const j = { date: '2026-12-28', condition: 42, fatigue: 42, charge: 0 };
  const p = [{ date: '2026-12-28', charge: 42 }, { date: '2026-12-29', charge: 0 }];
  const e = Math.exp(-1 / 42);
  assert.ok(Math.abs(prevision(j, p)[0].condition - (42 + 42 * (1 - e)) * e) < 1e-9);
  assert.ok(Math.abs(prevision({ ...j, charge: 42 }, p)[0].condition - 42 * e) < 1e-9);
  assert.equal(prevision(j, p).length, 1);
});
test('charge et durée', () => {
  assert.equal(chargeEtapes([[60, 100]]), 100);
  assert.equal(chargeEtapes([]), 0);
  assert.deepEqual([45, 60, 75, 119.7].map(duree), ['45 min', '1 h', '1 h 15', '2 h']);
});
