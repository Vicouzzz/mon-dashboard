import test from 'node:test';
import assert from 'node:assert/strict';
import { creerCles, chiffrer, ouvrirCles, dechiffrer } from '../coffre.js';

const phrase = 'vélo pavé café montagne orage';
const cles = await creerCles(phrase, 1000);
const secret = { coach: 'Bravo, champion.', jours: Array(300).fill({ sommeil: 350 }) };

test('aller-retour, avec seulement la clé publique pour chiffrer', async () => {
  const paquet = await chiffrer(secret, cles.publique);
  assert.ok(!JSON.stringify(paquet).includes('champion'));
  assert.deepEqual(await dechiffrer(paquet, await ouvrirCles(cles, phrase)), secret);
});
test('accents saisis autrement et espaces autour : même mot de passe', async () => { await ouvrirCles(cles, ` ${phrase.normalize('NFD')} `); });
test('mauvais mot de passe refusé', () => assert.rejects(ouvrirCles(cles, 'autre phrase')));
test('fichier modifié refusé', async () => {
  const p = await chiffrer(secret, cles.publique), cle = await ouvrirCles(cles, phrase);
  p.contenu = (p.contenu[0] === 'A' ? 'B' : 'A') + p.contenu.slice(1);
  await assert.rejects(dechiffrer(p, cle));
});
test('la clé publiée ne contient pas la clé privée ; la clé ouverte ne sort pas du navigateur', async () => {
  assert.deepEqual(Object.keys(cles.publique).sort(), ['e', 'kty', 'n']);
  assert.equal((await ouvrirCles(cles, phrase)).extractable, false);
});
test('le paquet indique la serrure utilisée', async () => assert.equal((await chiffrer({}, cles.publique)).serrure, cles.publique.n));
