// Les règles de calcul de la page. Aucun affichage ici : pour changer une règle, c'est le bon fichier.

const somme = t => t.reduce((a, b) => a + b, 0);

// Zone de puissance (0 = Z1 ... 5 = Z6) pour un pourcentage de la puissance seuil.
export const zone = pct => [55, 76, 91, 106, 121].filter(limite => pct >= limite).length;

// Fraîcheur = condition - fatigue.
export const ETATS = [
  { nom: 'Risque', de: -45, a: -30, couleur: 'var(--rouge)' },
  { nom: 'Progression', de: -30, a: -10, couleur: 'var(--vert)' },
  { nom: 'Zone grise', de: -10, a: 5, couleur: 'var(--gris)' },
  { nom: 'Frais', de: 5, a: 25, couleur: 'var(--bleu)' },
  { nom: 'Trop de repos', de: 25, a: 40, couleur: 'var(--jaune)' },
];
export const etatFraicheur = f => f > 25 ? ETATS[4] : f >= 5 ? ETATS[3] : f >= -10 ? ETATS[2] : f >= -30 ? ETATS[1] : ETATS[0];

// Fourchette habituelle : moyenne plus ou moins un écart-type sur 60 jours, avec 14 jours minimum.
export function fourchette(valeurs) {
  const v = valeurs.slice(-60).filter(x => x != null);
  if (v.length < 14) return null;
  const moyenne = somme(v) / v.length;
  const ecart = Math.sqrt(somme(v.map(x => (x - moyenne) ** 2)) / v.length);
  return { bas: moyenne - ecart, haut: moyenne + ecart, moyenne };
}

// -1 : sous la fourchette, 1 : au-dessus, 0 : dedans (ou pas assez de données).
export const alerte = (valeur, f) => valeur == null || !f ? 0 : valeur < f.bas ? -1 : valeur > f.haut ? 1 : 0;

export const minutesParZone = jours => [0, 1, 2, 3, 4, 5].map(z => somme(jours.map(j => j.zones?.[z] ?? 0)));

// Bloc d'entraînement des 7 derniers jours de la liste, comparé aux 4 semaines d'avant.
export function bloc(jours) {
  if (jours.length < 35) return null;
  const charge = liste => somme(liste.map(j => j.charge ?? 0));
  const semaine = jours.slice(-7), avant = jours.slice(-35, -7);
  const actuelle = charge(semaine), moyenne = charge(avant) / 4;
  const z = minutesParZone(semaine), total = somme(z), part = (...i) => total ? somme(i.map(k => z[k])) / total : 0;
  const rep = (nom, raison) => ({ nom, raison, charge: actuelle });
  const pct = x => Math.round(x * 100) + ' %';

  if (!actuelle || actuelle < 0.7 * moyenne) return rep('Repos', 'Charge nettement sous ta moyenne des 4 semaines précédentes.');
  // Coupure : 7 jours d'affilée presque sans entraînement, finis dans la semaine d'avant.
  const glissantes = Array.from({ length: 22 }, (_, i) => charge(avant.slice(i, i + 7)));
  if (Math.min(...glissantes.slice(-7)) < 0.25 * Math.max(...glissantes, actuelle)) return rep('Reprise', 'La charge remonte après une coupure.');
  if (part(4, 5) >= 0.08) return rep('Intensité', `${pct(part(4, 5))} du temps en Z5 et plus.`);
  if (part(3) >= 0.15) return rep('Seuil', `${pct(part(3))} du temps en Z4.`);
  if (part(0, 1) >= 0.75) return rep('Endurance', `${pct(part(0, 1))} du temps en Z1-Z2.`);
  return rep('Mixte', 'Pas de dominante nette cette semaine.');
}

// Condition (42 jours) et fatigue (7 jours) prévues si le programme est suivi. Même formule qu'intervals.icu.
const K42 = 1 - Math.exp(-1 / 42), K7 = 1 - Math.exp(-1 / 7);
export function prevision(jour, prevu) {
  const duJour = jour.charge ? 0 : somme(prevu.filter(p => p.date === jour.date).map(p => p.charge ?? 0));
  let condition = jour.condition + duJour * K42, fatigue = jour.fatigue + duJour * K7;
  const dates = [...new Set(prevu.map(p => p.date))].filter(d => d > jour.date).sort();
  return dates.map(date => {
    const charge = somme(prevu.filter(p => p.date === date).map(p => p.charge ?? 0));
    condition += (charge - condition) * K42;
    fatigue += (charge - fatigue) * K7;
    return { date, condition, fatigue };
  });
}

// Charge estimée d'une séance décrite en étapes [minutes, % du seuil].
export function chargeEtapes(etapes) {
  const d = somme(etapes.map(e => e[0]));
  return d ? Math.round(d / 60 * Math.sqrt(somme(etapes.map(e => e[0] * (e[1] / 100) ** 4)) / d) * 100) : 0;
}

export function duree(minutes) {
  const m = Math.round(minutes), h = Math.floor(m / 60), r = m % 60;
  return h ? `${h} h${r ? ' ' + String(r).padStart(2, '0') : ''}` : `${r} min`;
}
