// Chiffrement des données. Marche dans le navigateur et dans les outils.
const { subtle } = globalThis.crypto;
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
const hasard = n => crypto.getRandomValues(new Uint8Array(n));
const octets = t => new TextEncoder().encode(t);
const versTexte = b => { let s = ''; for (const o of new Uint8Array(b)) s += String.fromCharCode(o); return btoa(s); };
const depuisTexte = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

async function cleDuMotDePasse(motDePasse, sel, tours) {
  const base = await subtle.importKey('raw', octets(motDePasse.trim().normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Crée la paire de clés. Le résultat peut être public : la clé privée y est protégée par le mot de passe.
export async function creerCles(motDePasse, tours = 1_000_000) {
  const paire = await subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']);
  const { kty, n, e } = await subtle.exportKey('jwk', paire.publicKey);
  const sel = hasard(16), iv = hasard(12);
  const privee = await subtle.encrypt({ name: 'AES-GCM', iv }, await cleDuMotDePasse(motDePasse, sel, tours), await subtle.exportKey('pkcs8', paire.privateKey));
  return { publique: { kty, n, e }, tours, sel: versTexte(sel), iv: versTexte(iv), privee: versTexte(privee) };
}

export async function ouvrirCles(cles, motDePasse) {
  const cle = await cleDuMotDePasse(motDePasse, depuisTexte(cles.sel), cles.tours);
  const pkcs8 = await subtle.decrypt({ name: 'AES-GCM', iv: depuisTexte(cles.iv) }, cle, depuisTexte(cles.privee));
  return subtle.importKey('pkcs8', pkcs8, RSA, false, ['decrypt']);
}

export async function chiffrer(donnees, publique) {
  const brute = hasard(32), iv = hasard(12);
  const aes = await subtle.importKey('raw', brute, 'AES-GCM', false, ['encrypt']);
  const rsa = await subtle.importKey('jwk', publique, RSA, false, ['encrypt']);
  return { serrure: publique.n, cle: versTexte(await subtle.encrypt(RSA, rsa, brute)), iv: versTexte(iv), contenu: versTexte(await subtle.encrypt({ name: 'AES-GCM', iv }, aes, octets(JSON.stringify(donnees)))) };
}

export async function dechiffrer(paquet, privee) {
  const aes = await subtle.importKey('raw', await subtle.decrypt(RSA, privee, depuisTexte(paquet.cle)), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: depuisTexte(paquet.iv) }, aes, depuisTexte(paquet.contenu))));
}
