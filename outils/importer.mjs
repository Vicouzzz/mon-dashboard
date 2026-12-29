// Lit intervals.icu et écrit les données de la page sur la sortie standard. LECTURE SEULE : uniquement des requêtes GET.
// NODE_USE_ENV_PROXY=1 node outils/importer.mjs > /chemin/hors/du/projet/donnees.json
import { convertir } from './convertir.mjs';
const jour = n => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
async function lire(chemin) {
  const r = await fetch(`https://intervals.icu/api/v1/athlete/0/${chemin}`, { method: 'GET', signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`intervals.icu a répondu ${r.status} pour ${chemin.split('?')[0]}`);
  const d = await r.json();
  if (!Array.isArray(d)) throw new Error(`Réponse inattendue pour ${chemin.split('?')[0]}`);
  return d;
}
const [bienEtre, activites, evenements, courses] = await Promise.all([
  lire(`wellness?oldest=${jour(-100)}&newest=${jour(6)}`), lire(`activities?oldest=${jour(-100)}&newest=${jour(0)}T23:59:59`),
  lire(`events?oldest=${jour(0)}&newest=${jour(6)}&resolve=true`), lire(`events?oldest=${jour(0)}&newest=${jour(365)}&category=RACE_A,RACE_B,RACE_C`)]);
const donnees = convertir({ date: jour(0), bienEtre, activites, evenements, courses });
if (donnees.jours.at(-1)?.date !== donnees.date) throw new Error('La journée en cours manque dans intervals.icu.');
console.log(JSON.stringify({ maj: new Date().toISOString(), coach: '', ...donnees }));
