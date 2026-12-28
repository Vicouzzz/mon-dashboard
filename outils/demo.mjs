// Fabrique des données inventées : node outils/demo.mjs > donnees.json
import { zone, chargeEtapes } from '../calculs.js';
const rep = (n, ...s) => Array(n).fill(s).flat();
const somme = t => t.reduce((a, b) => a + b, 0);
const dateA = n => new Date(Date.UTC(2026, 11, 28 + n)).toISOString().slice(0, 10);
const semaine = [[], [[10, 54], [70, 68], [10, 50]], [[15, 60], [40, 70], [20, 84], [35, 68], [10, 50]], [[10, 52], [55, 66], [10, 50]], [],
  [[15, 58], [150, 69], [20, 83], [15, 68], [10, 50]], [[10, 54], [100, 66], [10, 50]]];
const zones = (etapes, f) => [0, 1, 2, 3, 4, 5].map(z => Math.round(somme(etapes.filter(e => zone(e[1]) === z).map(e => e[0])) * f));
const facteurs = [.8, .85, .9, .95, .5, .1, .6, .8, .9, 1.05, .55, 1];
let g = 7; const alea = () => (g = g * 16807 % 2147483647) / 2147483647 - .5;
let condition = 52, fatigue = 48;
const jours = Array.from({ length: 85 }, (_, i) => {
  const f = facteurs[Math.floor(i / 7)] ?? 0, etapes = f ? semaine[i % 7] : [], charge = Math.round(chargeEtapes(etapes) * f);
  condition += (charge - condition) / 42; fatigue += (charge - fatigue) / 7;
  return { date: dateA(i - 84), charge, condition: +condition.toFixed(1), fatigue: +fatigue.toFixed(1), zones: zones(etapes, f),
    sommeil: Math.round(430 + alea() * 70), vfc: Math.round(65 + alea() * 12), fc: Math.round(52 + alea() * 5) };
});
Object.assign(jours.at(-1), { sommeil: 350, vfc: 64, fc: 53 });
const prevu = [['Repos', 'Récupération complète', []],
  ['Seuil', '3 × 12 min à 97 %, récup 5 min', [[15, 60], ...rep(3, [12, 97], [5, 50]), [9, 55]]],
  ['Endurance', '1 h 40 régulier à 68 %', [[10, 54], [100, 68], [10, 50]]],
  ['VO2 max', '2 × (5 × 3 min à 115 %)', [[15, 62], ...rep(5, [3, 115], [3, 50]), [10, 55], ...rep(5, [3, 115], [3, 50]), [5, 50]]],
  ['Repos', 'Récupération complète', []],
  ['Sortie longue', 'Avec 2 × 20 min tempo à 85 %', [[20, 58], [80, 68], [20, 85], [60, 68], [20, 85], [30, 68], [10, 50]]],
  ['Endurance souple', '1 h 10 à 62 %', [[10, 50], [70, 62], [10, 50]]]]
  .map(([titre, detail, etapes], i) => ({ date: dateA(i), titre, detail, etapes, duree: somme(etapes.map(e => e[0])), charge: chargeEtapes(etapes) }));
const coach = `Hier, 2 h d’endurance, charge ${jours.at(-2).charge}. Propre. Comme quoi, quand tu fais ce qu’on te dit, ça marche. Et derrière, 5 h 50 de sommeil. Bravo, champion. Tu préparais quoi, le championnat du monde de canapé ? C’est en récupérant que tu progresses. Donc aujourd’hui repos, et « juste une petite heure tranquille », c’est pas du repos. Ce soir, 8 h au lit. Demain, 3 × 12 min au seuil : les trois pareil, pas la première en héros et la dernière en touriste. Encore mal dormi ? On allège. Point.`;
console.log(`{"demo":true,"maj":"2026-12-28T06:30","date":"2026-12-28","course":"2027-02-28",\n"coach":${JSON.stringify(coach)},\n"prevu":[\n${prevu.map(x => JSON.stringify(x)).join(',\n')}\n],\n"jours":[\n${jours.map(x => JSON.stringify(x)).join(',\n')}\n]}`);
