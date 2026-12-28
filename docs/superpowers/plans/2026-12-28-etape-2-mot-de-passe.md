# Étape 2 : mot de passe, plan de construction

**Goal:** seules les personnes ayant le mot de passe lisent les données ; Claude peut chiffrer sans le connaître.
**Spec:** docs/superpowers/specs/2026-12-28-page-du-matin-design.md

**Architecture:** `coffre.js` (navigateur et Node) : données en AES-GCM 256, clé enveloppée en RSA-OAEP 3072. La clé privée est protégée par le mot de passe (PBKDF2 SHA-256, 1 000 000 tours). `cles.html` crée `cles.json` dans le navigateur. `outils/chiffrer.mjs` fabrique `donnees.chiffre.json`. Sur l'appareil, seule une clé non exportable est gardée, jamais le mot de passe.

**Review Focus:** mauvais mot de passe ; fichier chiffré modifié ; clés changées après mémorisation ; `cles.json` présent sans données chiffrées (démonstration) ; stockage du navigateur indisponible.

- [x] Task 1 : `coffre.js` et `tests/coffre.test.mjs`
- [x] Task 2 : `cles.html`, `cles.js`, formulaire de la page, bouton Verrouiller
- [x] Task 3 : après création de `cles.json`, chiffrer les données de démonstration et vérifier l'ouverture
