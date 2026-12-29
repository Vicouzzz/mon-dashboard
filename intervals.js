// Lit intervals.icu. LECTURE SEULE : une seule fonction parle au site, et elle ne fait que des requêtes GET.
import { convertir } from './convertir.js';

export class CleRefusee extends Error {}

export async function importer({ cle, chercher = fetch, maintenant = Date.now() } = {}) {
  const jour = n => new Date(maintenant + n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
  const lire = async chemin => {
    const nom = chemin.split('?')[0];
    const r = await chercher(`https://intervals.icu/api/v1/athlete/0/${chemin}`, {
      method: 'GET', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(20_000),
      headers: cle ? { Authorization: `Basic ${btoa(`API_KEY:${cle}`)}` } : {} });
    if (r.status === 401 || r.status === 403) throw new CleRefusee('Clé intervals.icu refusée.');
    if (!r.ok) throw new Error(`intervals.icu a répondu ${r.status} pour ${nom}`);
    const d = await r.json();
    if (!Array.isArray(d)) throw new Error(`Réponse inattendue pour ${nom}`);
    return d;
  };
  const [bienEtre, activites, evenements, courses] = await Promise.all([
    lire(`wellness?oldest=${jour(-100)}&newest=${jour(6)}`),
    lire(`activities?oldest=${jour(-100)}&newest=${jour(0)}T23:59:59`),
    lire(`events?oldest=${jour(0)}&newest=${jour(6)}&resolve=true`),
    lire(`events?oldest=${jour(0)}&newest=${jour(365)}&category=RACE_A,RACE_B,RACE_C`)]);
  const donnees = convertir({ date: jour(0), bienEtre, activites, evenements, courses });
  if (donnees.jours.at(-1)?.date !== donnees.date) throw new Error('La journée en cours manque dans intervals.icu.');
  return { maj: new Date(maintenant).toISOString(), ...donnees };
}
