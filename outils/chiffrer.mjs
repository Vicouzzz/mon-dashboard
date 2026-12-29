// Chiffre des données avec la clé publique : node outils/chiffrer.mjs donnees.json [mot-du-coach.txt]
import { readFileSync, writeFileSync } from 'node:fs';
import { chiffrer } from '../coffre.js';
const ici = f => new URL(`../${f}`, import.meta.url);
const [fichier, coach] = process.argv.slice(2);
const donnees = JSON.parse(readFileSync(fichier, 'utf8')), cles = JSON.parse(readFileSync(ici('cles.json'), 'utf8'));
if (coach) donnees.coach = readFileSync(coach, 'utf8').trim();
const mots = (donnees.coach ?? '').split(/\s+/).filter(Boolean).length;
if (mots < 40 || mots > 130) throw new Error(`Mot du coach : ${mots} mots, il en faut de 60 à 90.`);
writeFileSync(ici('donnees.chiffre.json'), JSON.stringify(await chiffrer(donnees, cles.publique)) + '\n');
console.log(`Données chiffrées, mot du coach de ${mots} mots.`);
