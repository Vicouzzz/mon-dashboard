// Dessine la page à partir de donnees.json. Les règles de calcul sont dans calculs.js.
import { ETATS, zone, etatFraicheur, fourchette, alerte, minutesParZone, bloc, prevision, duree } from './calculs.js';
import { ouvrirCles, dechiffrer } from './coffre.js';
import { importer, CleRefusee } from './intervals.js';

const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const signe = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
const somme = t => t.reduce((a, b) => a + b, 0);
const ZONES = ['Récup', 'Endurance', 'Tempo', 'Seuil', 'VO2 max', 'Anaérobie'];
const COULEUR_BLOC = { Repos: 'var(--gris)', Reprise: 'var(--vert)', Endurance: 'var(--bleu)', Seuil: 'var(--jaune)', Intensité: 'var(--rouge)', Mixte: 'var(--ink)' };
const jourLocal = d => new Date(d + 'T12:00');
const format = (d, o) => jourLocal(d).toLocaleDateString('fr-FR', o);
const court = d => format(d, { day: 'numeric', month: 'short' });
const maj = t => t.charAt(0).toUpperCase() + t.slice(1);

function numeroSemaine(d) { // norme ISO : la semaine du jeudi
  const j = jourLocal(d); j.setDate(j.getDate() + 4 - (j.getDay() || 7));
  return Math.ceil(((j - new Date(j.getFullYear(), 0, 1, 12)) / 864e5 + 1) / 7);
}

function bandeau(d, passe) {
  $('date').textContent = `${maj(format(d.date, { weekday: 'long', day: 'numeric', month: 'long' }))}, semaine ${numeroSemaine(d.date)}`;
  const lendemain = jourLocal(d.date); lendemain.setDate(lendemain.getDate() + 1);
  const cle = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const titre = date => {
    const duJour = d.prevu.filter(p => p.date === date), s = duJour.filter(p => !p.note);
    return (s.length ? s : duJour.slice(0, 1)).map(p => p.titre).join(' et ');
  };
  const auj = titre(d.date), dem = titre(cle(lendemain));
  $('titre').textContent = `${auj ? maj(auj) + ' aujourd’hui.' : 'Rien de prévu aujourd’hui.'}${dem ? ` Demain, ${dem}.` : ''}`;
  const charge = somme(d.prevu.map(p => p.charge ?? 0)), avant = somme(passe.slice(-7).map(j => j.charge ?? 0));
  const sansCharge = d.prevu.filter(p => !p.note && p.duree && p.charge == null).length; // comparer serait faux
  const infos = [`Prévu sur 7 jours <strong>${duree(somme(d.prevu.map(p => p.duree ?? 0)))}</strong>`,
    `Charge <strong>${Math.round(charge)}</strong>${sansCharge ? `, sans compter ${sansCharge} séance${sansCharge > 1 ? 's' : ''} non chiffrée${sansCharge > 1 ? 's' : ''}` : avant ? `, ${signe(Math.round((charge / avant - 1) * 100))} % par rapport aux 7 derniers jours` : ''}`];
  if (d.course) {
    const n = Math.round((jourLocal(d.course) - jourLocal(d.date)) / 864e5);
    if (n >= 0) infos.push(`Prochaine course <strong>${n ? `dans ${n} jour${n > 1 ? 's' : ''}` : 'aujourd’hui'}</strong>`);
  }
  $('infos').innerHTML = infos.map(t => `<span>${t}</span>`).join('');
}

function jauge(f) {
  const s = $('jauge'), L = s.clientWidth, x = v => (Math.max(-45, Math.min(40, v)) + 45) / 85 * L, etroit = L < 520, ici = etatFraicheur(f);
  s.innerHTML = ETATS.map(e => {
    const milieu = x((e.de + e.a) / 2);
    return `<rect x="${x(e.de) + 1}" y="34" width="${x(e.a) - x(e.de) - 2}" height="16" rx="3" fill="${e.couleur}"/>` + (etroit && e !== ici ? '' :
      `<text class="${e === ici ? 'n' : ''}" x="${etroit ? Math.max(42, Math.min(L - 42, milieu)) : milieu}" y="70" text-anchor="middle">${e.nom}</text>`);
  }).join('') + `<path d="M${x(f) - 8} 14h16l-8 14z" fill="#f5f5f3"/><path d="M${x(f)} 26v28" stroke="#f5f5f3" stroke-width="3"/>
    <text x="0" y="89">← Repose-toi</text><text x="${L}" y="89" text-anchor="end">Entraîne-toi →</text>`;
}

function miniGraphique(v, f, barres, couleur) {
  const connus = [...v.filter(q => q != null), ...(f ? [f.bas, f.haut] : [])];
  const min = Math.min(...connus), max = Math.max(...connus), marge = (max - min) * .35 || 1;
  const bas = min - marge * (barres ? 2 : 1), y = q => 48 - (q - bas) / (max + marge - bas) * 44, x = i => 8 + i * 24;
  let h = f ? `<rect width="160" y="${y(f.haut)}" height="${y(f.bas) - y(f.haut)}" fill="var(--fourchette)"/>` : '';
  if (barres) h += v.map((q, i) => q == null ? '' : `<rect x="${x(i) - 6}" y="${y(q)}" width="12" height="${50 - y(q)}" rx="2" fill="${i === 6 ? couleur : 'var(--bleu)'}"/>`).join('');
  else {
    let trait = false;
    const chemin = v.map((q, i) => { const p = q == null ? '' : `${trait ? 'L' : 'M'}${x(i)} ${y(q)}`; trait = q != null; return p; }).join('');
    h += `<path d="${chemin}" fill="none" stroke="var(--bleu)" stroke-width="2"/>` + (v[6] == null ? '' : `<circle cx="${x(6)}" cy="${y(v[6])}" r="4.5" fill="${couleur}"/>`);
  }
  return `<svg viewBox="0 0 160 52" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${h}</svg>`;
}

function recuperation(jours) {
  const mesures = [['Sommeil', 'sommeil', duree, true], ['VFC', 'vfc', v => `${Math.round(v)} ms`], ['FC repos', 'fc', v => String(Math.round(v))]];
  $('recup').innerHTML = mesures.map(([nom, cle, texte, barres]) => {
    const tout = jours.map(j => j[cle]), v = tout.at(-1), f = fourchette(tout.slice(0, -1)), a = alerte(v, f), sept = tout.slice(-7);
    const couleur = a ? 'var(--alerte)' : 'var(--ink)', dessin = sept.some(q => q != null) ? miniGraphique(sept, f, barres, couleur) : '';
    if (v == null) return `<div><span class="dim">${nom}</span><b class="vide">—</b>${dessin}<small>pas de donnée</small></div>`;
    const e = f && Math.round(v - f.moyenne), ecart = !f ? 'fourchette pas encore connue' : !e ? 'dans ta moyenne' : `${e > 0 ? '+' : '−'}${texte(Math.abs(e))} / ta moyenne`;
    return `<div class="${a ? 'out' : ''}"><span class="dim">${nom}</span><b>${texte(v)}</b>${dessin}<small>${ecart}</small>${a ? `<small>${a < 0 ? '▼ Sous' : '▲ Au-dessus de'} ta fourchette</small>` : ''}</div>`;
  }).join('');
}

function seances(prevu) {
  const max = Math.max(60, ...prevu.map(p => p.duree ?? 0));
  const profil = p => {
    if (!p.etapes?.length) return '<svg aria-hidden="true"></svg>';
    let t = 0;
    return `<svg viewBox="0 0 ${max} 100" preserveAspectRatio="none" aria-hidden="true">${p.etapes.map(([min, pct]) => {
      const h = Math.min(100, pct / 1.25), r = `<rect x="${t}" y="${100 - h}" width="${Math.max(max / 600, min - max / 480)}" height="${h}" fill="var(--z${zone(pct) + 1})"/>`;
      t += min; return r;
    }).join('')}<path d="M0 100H${max}" stroke="#45454b" vector-effect="non-scaling-stroke"/></svg>`;
  };
  $('seances').innerHTML = prevu.length ? prevu.map(p => `<div class="day${p.etapes?.length ? '' : ' off'}"><span class="dim">${maj(format(p.date, { weekday: 'short' }).replace('.', ''))} ${jourLocal(p.date).getDate()}</span>
    <div><strong>${esc(p.titre)}</strong><small>${esc(p.detail)}</small></div>${profil(p)}
    <div>${p.duree ? duree(p.duree) : ''}${p.charge ? `<small>charge ${Math.round(p.charge)}</small>` : ''}</div></div>`).join('') : '<p class="dim">Aucune séance prévue dans le calendrier.</p>';
  $('legende').innerHTML = ZONES.map((n, i) => `<span><i style="background:var(--z${i + 1})"></i>Z${i + 1} ${n}</span>`).join('');
}

function zonesEtBlocs(passe) {
  const m = minutesParZone(passe.slice(-7)), total = somme(m), max = Math.max(...m, 1);
  $('zones').innerHTML = total ? m.map((v, i) => `<div class="z"><span>Z${i + 1} ${ZONES[i]}</span><i style="width:${v / max * 100}%;background:var(--z${i + 1})"></i><span>${v ? duree(v) : '0'} <span class="dim">${Math.round(v / total * 100)} %</span></span></div>`).join('') : '<p class="dim">Pas d’entraînement sur ces 7 jours.</p>';
  const actuel = bloc(passe);
  $('bloc').textContent = `Bloc : ${actuel ? actuel.nom.toLowerCase() : 'pas assez de données'}`;
  $('raison').textContent = actuel ? actuel.raison : 'Il faut 5 semaines d’historique.';
  const s = [5, 4, 3, 2, 1, 0].map(n => { const l = passe.slice(0, passe.length - n * 7); return { b: bloc(l), debut: l.at(-7)?.date }; }).filter(q => q.b);
  const haut = Math.max(...s.map(q => q.b.charge), 1);
  $('semaines').innerHTML = s.map(({ b, debut }) => `<article><div><i style="height:${b.charge / haut * 100}%;background:${COULEUR_BLOC[b.nom]}"></i></div><span>${b.nom === 'Endurance' ? 'Endur.' : b.nom}</span><small>${court(debut)}</small><small>${Math.round(b.charge)}</small></article>`).join('');
}

let observateur;
function courbe(jours, prevu, prevues) {
  const arrondi = q => { const a = Math.round(q.condition), b = Math.round(q.fatigue); return { date: q.date, a, b, f: a - b }; };
  const D = [...jours, ...(prevues ?? prevision(jours.at(-1), prevu))].map(arrondi), auj = jours.length - 1, fin = D.length - 1;
  const svg = $('c'), tous = D.flatMap(q => [q.a, q.b]), pas = 20;
  const bas = Math.floor(Math.min(...tous) / pas) * pas, haut = Math.max(bas + pas, Math.ceil(Math.max(...tous) / pas) * pas);
  let debut, L, x;
  const y = v => 240 - (v - bas) / (haut - bas) * 210, yf = v => 365 - (Math.max(-45, Math.min(30, v)) + 45) / 75 * 100;
  const dire = i => {
    const q = D[i];
    $('tip').textContent = `${i === auj ? 'Aujourd’hui' : court(q.date)}${i > auj ? ' (prévision)' : ''} : condition ${q.a}, fatigue ${q.b}, fraîcheur ${signe(q.f)} (${etatFraicheur(q.f).nom.toLowerCase()})`;
  };
  const dessiner = () => {
    L = svg.clientWidth; const e = L - 78; x = i => 30 + (i - debut) / (fin - debut || 1) * (e - 30);
    const ligne = (k, de, a, Y) => D.slice(de, a + 1).map((q, i) => `${i ? 'L' : 'M'}${x(i + de)} ${Y(q[k])}`).join('');
    let h = '';
    for (let v = bas + pas; v <= haut; v += pas) h += `<path d="M30 ${y(v)}H${e}" stroke="var(--line)"/><text x="0" y="${y(v) + 4}">${v}</text>`;
    h += `<path d="${ligne('a', debut, auj, y)}V240H30z" fill="var(--bleu)" opacity=".22"/>`;
    for (const z of ETATS.slice(0, 4)) h += `<rect x="30" y="${yf(z.a)}" width="${e - 30}" height="${yf(z.de) - yf(z.a)}" fill="${z.couleur}" opacity="${z.nom === 'Zone grise' ? .45 : .28}"/><text x="${e + 6}" y="${(yf(z.a) + yf(z.de)) / 2 + 4}">${z.nom}</text>`;
    for (const [k, coul, Y] of [['b', 'var(--jaune)', y], ['a', 'var(--bleu)', y], ['f', 'var(--ink)', yf]])
      h += `<path d="${ligne(k, debut, auj, Y)}" fill="none" stroke="${coul}" stroke-width="2"/><path d="${ligne(k, auj, fin, Y)}" fill="none" stroke="${coul}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${x(auj)}" cy="${Y(D[auj][k])}" r="4.5" fill="${coul}" stroke="var(--bg)" stroke-width="2"/>`;
    const E = D[fin]; let ya = y(E.a) + 4, yb = y(E.b) + 4;
    if (Math.abs(ya - yb) < 16) { const m = (ya + yb) / 2, s = E.b >= E.a ? 8 : -8; ya = m + s; yb = m - s; }
    h += `<text class="n" x="${e + 6}" y="${ya}">Condition ${E.a}</text><text class="n" x="${e + 6}" y="${yb}">Fatigue ${E.b}</text>
      <path d="M${x(auj)} 14V365" stroke="#6f7178"/><text x="${x(auj) - 6}" y="14" text-anchor="end">Aujourd’hui</text><text class="n" x="30" y="260">Fraîcheur</text>
      <text x="30" y="388">${court(D[debut].date)}</text><text x="${e}" y="388" text-anchor="end">${court(E.date)}</text><path id="curseur" stroke="var(--ink)"/>`;
    svg.innerHTML = h;
  };
  const periode = n => { debut = Math.max(0, auj - n); $('b6').setAttribute('aria-pressed', n === 42); $('b12').setAttribute('aria-pressed', n !== 42); dessiner(); };
  $('b6').onclick = () => periode(42); $('b12').onclick = () => periode(90);
  svg.onpointermove = ev => {
    const i = Math.max(debut, Math.min(fin, Math.round(debut + (ev.clientX - svg.getBoundingClientRect().left - 30) / (L - 108) * (fin - debut))));
    $('curseur').setAttribute('d', `M${x(i)} 20V365`); dire(i);
  };
  svg.onpointerleave = () => { $('curseur').removeAttribute('d'); dire(auj); };
  $('chiffres').innerHTML = D.filter((q, i) => i > auj || i >= auj - 42 && (auj - i) % 7 === 0).map(q => `<tr><td>${court(q.date)}</td><td>${q.a}</td><td>${q.b}</td><td>${signe(q.f)}</td></tr>`).join('');
  const f = D[auj].f;
  $('fraicheur').textContent = signe(f); dire(auj); periode(42);
  observateur?.disconnect();
  observateur = new ResizeObserver(() => { dessiner(); jauge(f); }); observateur.observe(svg);
}

const quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function afficher(d) {
  const passe = d.jours.slice(0, -1); // aujourd'hui n'est pas fini : il ne compte pas dans les bilans
  $('page').hidden = false;
  bandeau(d, passe); recuperation(d.jours); seances(d.prevu); zonesEtBlocs(passe); courbe(d.jours, d.prevu, d.prevision);
  $('etat').textContent = `Dernière mise à jour : ${quand(d.maj)}.${d.demo ? ' Démonstration : tous les chiffres et les séances sont inventés.' : ''}`;
}

// Mémoire de l'appareil : on y garde une clé qui ne peut pas être exportée, jamais le mot de passe.
function memoire(mode, action) {
  return new Promise((ok, non) => {
    const o = indexedDB.open('coffre', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('cles');
    o.onerror = () => non(o.error);
    o.onsuccess = () => {
      const t = o.result.transaction('cles', mode), r = action(t.objectStore('cles'));
      t.oncomplete = () => { o.result.close(); ok(r.result); };
      t.onerror = t.onabort = () => { o.result.close(); non(t.error); };
    };
  });
}

async function lire(fichier, facultatif) {
  const r = await fetch(fichier, { cache: 'no-cache' });
  if (r.status === 404 && facultatif) return null;
  if (!r.ok) throw new Error(`${fichier} : ${r.status}`);
  return r.json();
}

// Lecture directe d'intervals.icu à l'ouverture. La dernière lecture est gardée sur l'appareil pour les moments sans réseau.
function direct(retenu) {
  let cle, dernier = 0, enCours = false;
  const actualiser = async () => {
    if (!cle || enCours) return;
    enCours = true; $('etat').textContent = 'Actualisation…';
    try {
      const d = await importer({ cle });
      afficher(d);
      if (retenu) await memoire('readwrite', m => m.put(d, 'donnees')).catch(() => {});
      dernier = Date.now();
    } finally { enCours = false; }
  };
  const echec = e => {
    console.error(e);
    $('etat').textContent = e instanceof CleRefusee ? 'Ta clé intervals.icu n’est plus acceptée.' : 'Actualisation impossible pour l’instant : tu vois les dernières données reçues.';
    if (e instanceof CleRefusee) $('activer').hidden = false;
  };
  $('activer').onclick = () => { $('activer').hidden = true; $('direct').hidden = false; $('cle').focus(); };
  $('direct').onsubmit = async e => {
    e.preventDefault();
    const bouton = $('direct').querySelector('button'); bouton.disabled = true; $('refuscle').textContent = 'Vérification…';
    cle = $('cle').value.trim();
    try {
      await actualiser();
      if (retenu) await memoire('readwrite', m => m.put(cle, 'intervals')).catch(() => {});
      $('cle').value = $('refuscle').textContent = ''; $('direct').hidden = true;
    } catch (erreur) {
      cle = null; console.error(erreur); $('etat').textContent = '';
      $('refuscle').textContent = erreur instanceof CleRefusee ? 'Clé refusée. Vérifie que tu l’as copiée en entier.' : 'intervals.icu ne répond pas. Réessaie dans un instant.';
    }
    bouton.disabled = false;
  };
  // Une appli de téléphone reste ouverte en arrière-plan : on actualise aussi quand elle revient à l'écran.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - dernier > 5 * 60e3) actualiser().catch(echec); });
  memoire('readonly', m => m.get('intervals')).catch(() => null).then(c => {
    if (!c) { $('activer').hidden = false; return; }
    cle = c; return actualiser();
  }).catch(echec);
}

async function ouvrirCoffre(cles, paquet) {
  const montrer = (d, retenu) => { $('verrouiller').hidden = false; afficher(d); direct(retenu); };
  $('verrouiller').onclick = async () => { await memoire('readwrite', m => m.clear()).catch(() => {}); location.reload(); };
  // La clé est rangée sous le nom de la clé publique : si les clés changent, l'ancienne ne sert plus.
  const connue = await memoire('readonly', m => m.get(cles.publique.n)).catch(() => null);
  if (connue) {
    const base = await dechiffrer(paquet, connue), gardee = await memoire('readonly', m => m.get('donnees')).catch(() => null);
    return montrer(gardee?.maj > base.maj ? gardee : base, true);
  }
  $('date').textContent = ''; $('titre').textContent = 'Tes données sont protégées.'; $('serrure').hidden = false;
  $('serrure').onsubmit = async e => {
    e.preventDefault();
    const bouton = $('serrure').querySelector('button'); bouton.disabled = true; $('refus').textContent = 'Ouverture…';
    let cle;
    try { cle = await ouvrirCles(cles, $('motdepasse').value); }
    catch { $('refus').textContent = 'Mauvais mot de passe.'; bouton.disabled = false; $('motdepasse').select(); return; }
    try {
      const donnees = await dechiffrer(paquet, cle);
      if ($('retenir').checked) await memoire('readwrite', m => m.put(cle, cles.publique.n)).catch(() => {});
      $('motdepasse').value = ''; $('serrure').hidden = true; montrer(donnees, $('retenir').checked);
    } catch (erreur) { $('serrure').hidden = true; panne(erreur); }
  };
}

function panne(erreur) {
  console.error(erreur);
  $('page').hidden = true;
  $('date').textContent = $('infos').textContent = '';
  $('titre').textContent = 'Données illisibles.';
  $('message').textContent = 'La page n’arrive pas à lire tes données. Vérifie ta connexion, puis recharge.';
}

try {
  const paquet = await lire('donnees.chiffre.json', true);
  const cles = paquet && await lire('cles.json');
  if (paquet && paquet.serrure !== cles.publique.n) {
    $('date').textContent = '';
    $('titre').textContent = 'Ta serrure a changé.';
    $('message').textContent = 'Tes données sont encore fermées avec l’ancienne. Demande à Claude de les recharger avec la nouvelle.';
  } else if (paquet) await ouvrirCoffre(cles, paquet);
  else afficher(await lire('donnees.json')); // pas encore de données chiffrées : démonstration
} catch (erreur) { panne(erreur); }
