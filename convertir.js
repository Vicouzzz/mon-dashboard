// Transforme les réponses d'intervals.icu en données pour la page. Aucun accès réseau ici.
const SPORTS = { Ride: 'Vélo', VirtualRide: 'Home-trainer', GravelRide: 'Gravel', MountainBikeRide: 'VTT', Run: 'Course à pied', TrailRun: 'Trail', WeightTraining: 'Renfo', Swim: 'Natation', Hike: 'Randonnée', Walk: 'Marche' };
const NOTES = ['NOTE', 'HOLIDAY', 'SICK', 'INJURED'];
const COURSES = ['RACE_A', 'RACE_B', 'RACE_C'];
const min = s => Math.round(s / 60 * 10) / 10;
const jourDe = x => x.start_date_local.slice(0, 10);
const plus = (date, n) => { const d = new Date(date + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// Minutes en Z1..Z6. Puissance d'abord, sinon fréquence cardiaque (7 zones ramenées à 6).
export function zonesActivite(a) {
  const z = [0, 0, 0, 0, 0, 0];
  if (a.icu_zone_times?.some(t => t.secs)) {
    for (const { id, secs } of a.icu_zone_times) { const n = /^Z([1-7])$/.exec(id)?.[1]; if (n) z[Math.min(n, 6) - 1] += secs; }
  } else (a.icu_hr_zone_times ?? []).forEach((secs, i) => { z[[0, 1, 2, 3, 3, 4, 5][i] ?? 5] += secs; });
  return z.map(min);
}

// Étapes [minutes, % de la puissance seuil], répétitions dépliées.
export function etapes(doc) {
  const ftp = doc?.ftp, sortie = [];
  const lire = liste => {
    for (const e of liste ?? []) {
      if (e.steps) { for (let i = 0; i < (e.reps ?? 1); i++) lire(e.steps); continue; }
      const p = e._power, watts = p && (p.start != null && p.end != null ? (p.start + p.end) / 2 : p.value);
      if (!e.duration || !watts || !ftp) { sortie.incomplet = true; continue; }
      sortie.push([min(e.duration), Math.round(watts / ftp * 100)]);
    }
  };
  lire(doc?.steps);
  return sortie.incomplet ? [] : [...sortie]; // un profil partiel serait trompeur
}

const texte = t => (t ?? '').split('\n').map(l => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean).join(' · ');

export function convertir({ date, bienEtre, activites, evenements, courses }) {
  const connues = activites.filter(a => a.type);
  const passe = bienEtre.filter(j => j.id <= date), futur = bienEtre.filter(j => j.id > date);
  const jours = passe.map(j => {
    const z = connues.filter(a => jourDe(a) === j.id).map(zonesActivite);
    return { date: j.id, charge: Math.round(j.ctlLoad ?? 0), condition: j.ctl, fatigue: j.atl,
      zones: [0, 1, 2, 3, 4, 5].map(i => Math.round(z.reduce((s, q) => s + q[i], 0))),
      sommeil: j.sleepSecs ? Math.round(j.sleepSecs / 60) : null, vfc: j.hrv ?? null, fc: j.restingHR ?? null };
  });
  const prevu = Array.from({ length: 7 }, (_, n) => plus(date, n)).flatMap(d => {
    const duJour = evenements.filter(e => jourDe(e) === d && (e.category === 'WORKOUT' || NOTES.includes(e.category) || COURSES.includes(e.category)));
    if (!duJour.length) return [{ date: d, titre: 'Rien de prévu', note: true }];
    return duJour.sort((a, b) => NOTES.includes(b.category) - NOTES.includes(a.category)).map(e => {
      const note = NOTES.includes(e.category), sport = SPORTS[e.type] ?? e.type;
      return { date: d, titre: e.name || sport || 'Séance', detail: [note ? null : sport, texte(e.description)].filter(Boolean).join(' · '), note,
        etapes: etapes(e.workout_doc), duree: e.moving_time ? Math.round(e.moving_time / 60) : null, charge: e.icu_training_load ?? null };
    });
  });
  const derniere = connues.filter(a => jourDe(a) <= date).sort((a, b) => b.start_date_local.localeCompare(a.start_date_local))[0];
  return { date, course: courses.map(jourDe).filter(d => d >= date).sort()[0] ?? null, jours, prevu,
    prevision: futur.filter(j => j.ctl != null && j.atl != null).map(j => ({ date: j.id, condition: j.ctl, fatigue: j.atl })),
    derniere: derniere ? { date: jourDe(derniere), nom: derniere.name, sport: SPORTS[derniere.type] ?? derniere.type, duree: Math.round((derniere.moving_time ?? 0) / 60), charge: derniere.icu_training_load ?? null, zones: zonesActivite(derniere) } : null };
}
