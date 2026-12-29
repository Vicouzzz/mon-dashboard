// Chiffre des données avec la clé publique : node outils/chiffrer.mjs donnees.json
import { readFileSync, writeFileSync } from 'node:fs';
import { chiffrer } from '../coffre.js';
const ici = f => new URL(`../${f}`, import.meta.url);
const donnees = JSON.parse(readFileSync(process.argv[2], 'utf8')), cles = JSON.parse(readFileSync(ici('cles.json'), 'utf8'));
writeFileSync(ici('donnees.chiffre.json'), JSON.stringify(await chiffrer(donnees, cles.publique)) + '\n');
