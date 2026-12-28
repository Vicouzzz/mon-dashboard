# Étape 1 : page et application, plan de construction

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** mettre en ligne la page validée en maquette, installable sur téléphone, avec des données inventées signalées comme telles.

**Architecture:** page statique. `calculs.js` contient les règles pures, `app.js` dessine, `donnees.json` est le seul fichier qui changera chaque matin.

**Tech Stack:** HTML, CSS, modules JavaScript natifs, tests `node --test`. Aucune dépendance.

**Spec:** docs/superpowers/specs/2026-12-28-page-du-matin-design.md

Les étapes 2 à 4 (mot de passe, intervals.icu, tâche du matin) auront leur propre plan, une fois les champs réels d'intervals.icu vus.

## Global Constraints
- Fraîcheur : Risque < −30, Progression −30 à −10, Zone grise −10 à +5, Frais +5 à +25, Trop de repos > +25.
- Fourchette : moyenne ± un écart-type sur 60 jours, 14 jours minimum.
- Donnée absente : « pas de donnée ». Données inventées signalées sur la page.
- Textes venant des données échappés avant affichage.

## Review Focus
- Sommeil ou VFC absent ce matin : « pas de donnée », pas d'alerte.
- Séance écrite sans étapes par le coach : titre et durée affichés, sans profil.
- Aucune course prévue : la mention disparaît.
- `donnees.json` illisible : message clair, pas une page vide.
- Moins de 35 jours d'historique : bloc « pas assez de données ».

## Task 1 : règles de calcul
**Files:** `calculs.js`, `tests/calculs.test.mjs`
**Produces:** `zone(pct)`, `etatFraicheur(f)`, `fourchette(valeurs)`, `alerte(v, f)`, `bloc(jours)`, `prevision(jour, prevu)`, `chargeEtapes(etapes)`, `duree(min)`
- [x] Tests, échec constaté, code, tests verts, enregistrement

## Task 2 : page
**Files:** `index.html`, `style.css`, `app.js`, `donnees.json`, `outils/demo.mjs`
**Consumes:** toutes les fonctions de la tâche 1
- [x] Données inventées générées, page dessinée, vérifiée à 390 et 1100 px, puis avec les cas de Review Focus

## Task 3 : application
**Files:** `manifest.webmanifest`, `icones/*.png`
- [x] Manifeste valide, icônes 180, 192, 512, mise en ligne sur `main`
