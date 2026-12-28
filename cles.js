import { creerCles, ouvrirCles } from './coffre.js';
const $ = id => document.getElementById(id);
const dire = t => { $('message').textContent = t; };

$('voir').onchange = e => { for (const id of ['un', 'deux']) $(id).type = e.target.checked ? 'text' : 'password'; };
$('creation').onsubmit = async e => {
  e.preventDefault();
  const phrase = $('un').value.trim(), mots = new Set(phrase.toLowerCase().split(/\s+/));
  if (mots.size < 5 || phrase.length < 20) return dire('Trop court : il faut au moins 5 mots différents et 20 caractères.');
  if (phrase !== $('deux').value.trim()) return dire('Les deux mots de passe sont différents.');
  const bouton = e.submitter ?? $('creation').querySelector('button'); bouton.disabled = true;
  dire('Création en cours, quelques secondes…');
  try {
    const cles = await creerCles(phrase);
    await ouvrirCles(cles, phrase); // vérifie que la serrure s'ouvre avant de la donner
    $('texte').value = JSON.stringify(cles, null, 2);
    $('resultat').hidden = false; $('resultat').scrollIntoView(); dire('C’est prêt.');
  } catch (erreur) { console.error(erreur); dire('La création a échoué. Essaie avec un navigateur à jour.'); }
  bouton.disabled = false;
};
$('copier').onclick = async () => {
  try { await navigator.clipboard.writeText($('texte').value); $('copier').textContent = 'Copié'; }
  catch { $('texte').select(); $('copier').textContent = 'Texte sélectionné, copie-le'; }
};
