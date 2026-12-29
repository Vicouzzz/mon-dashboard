// Résumé lisible des données, pour écrire le mot du coach : node outils/resume.mjs /chemin/donnees.json
import { readFileSync } from 'node:fs';
import { bloc, etatFraicheur, fourchette, minutesParZone, duree } from '../calculs.js';
const d = JSON.parse(readFileSync(process.argv[2], 'utf8')), passe = d.jours, auj = d.jours.at(-1);
const nom = t => new Date(t + 'T12:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const charge = l => l.reduce((s, j) => s + j.charge, 0), f = Math.round(auj.condition) - Math.round(auj.fatigue), b = bloc(passe);
const fo = c => { const q = fourchette(passe.slice(0, -1).map(j => j[c])); return q ? `${Math.round(q.bas)} à ${Math.round(q.haut)}` : 'pas encore connue (moins de 14 jours)'; };
console.log(`Date : ${nom(d.date)}
Condition ${Math.round(auj.condition)}, fatigue ${Math.round(auj.fatigue)}, fraîcheur ${f} (${etatFraicheur(f).nom}). Attention : la charge d'aujourd'hui peut être celle prévue si la séance n'est pas faite.
Charge des 7 derniers jours : ${charge(passe.slice(-7))}. Moyenne par semaine sur les 4 semaines d'avant : ${Math.round(charge(passe.slice(-35, -7)) / 4)}.
Zones des 7 derniers jours, minutes Z1 à Z6 : ${minutesParZone(passe.slice(-7)).join(', ')}. Bloc : ${b ? `${b.nom} (${b.raison})` : 'inconnu'}
Nuit dernière : sommeil ${auj.sommeil ? duree(auj.sommeil) : 'pas de donnée'}, VFC ${auj.vfc ?? 'pas de donnée'}, FC repos ${auj.fc ?? 'pas de donnée'}
Fourchettes : sommeil en minutes ${fo('sommeil')} ; VFC ${fo('vfc')} ; FC repos ${fo('fc')}
Séance faite aujourd'hui : ${d.derniere?.date === d.date ? 'oui' : 'aucune enregistrée'}
Dernière activité : ${d.derniere ? `${nom(d.derniere.date)}, ${d.derniere.sport}, ${duree(d.derniere.duree)}, charge ${d.derniere.charge ?? 'inconnue'}, minutes Z1 à Z6 : ${d.derniere.zones.join(', ')}` : 'aucune'}
Prochaine course : ${d.course ? nom(d.course) : 'aucune'}
Programme :
${d.prevu.map(p => `- ${nom(p.date)} : ${p.note ? '[note] ' : ''}${p.titre}${p.detail ? ` (${p.detail})` : ''}${p.duree ? `, ${duree(p.duree)}` : ''}${p.charge != null ? `, charge ${p.charge}` : ''}`).join('\n')}`);
