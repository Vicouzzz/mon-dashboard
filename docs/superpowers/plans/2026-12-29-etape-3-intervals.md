# Étape 3 : intervals.icu, plan de construction

**Goal:** remplir la page avec les vraies données, sans jamais rien modifier sur intervals.icu.
**Spec:** docs/superpowers/specs/2026-12-28-page-du-matin-design.md

**Architecture:** `outils/importer.mjs` lit (GET seulement), `outils/convertir.mjs` transforme, `outils/chiffrer.mjs` chiffre. Les données en clair restent hors du projet. Condition, fatigue et prévision sont celles d'intervals.icu.

- [x] Task 1 : conversion et tests sur de faux exemples
- [x] Task 2 : import en lecture seule
- [x] Task 3 : notes du coach, séances non chiffrées et jours sans donnée dans la page
- [x] Task 4 : première publication chiffrée
