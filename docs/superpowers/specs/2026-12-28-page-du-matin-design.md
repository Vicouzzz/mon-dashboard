# Page du matin : résumé du projet

## Pourquoi
Voir en un regard, le matin, si je dois m'entraîner ou me reposer et ce qui m'attend dans les prochains jours. C'est la première brique d'une plateforme personnelle : performance, entraînement, santé, planification. Aujourd'hui un coach remplit le calendrier intervals.icu ; la page doit rester utile si je me coache un jour moi-même.

## Ce que montre la page
Thème toujours sombre, couleurs UCI (bleu, rouge, noir, jaune, vert), téléphone et ordinateur.

1. **Bandeau** : date, semaine, volume et charge prévus, jours avant la prochaine course, mot du coach, rappel scientifique.
2. **Fraîcheur** : jauge Risque (< −30), Progression (−30 à −10), Zone grise (−10 à +5), Frais (+5 à +25), Trop de repos (> +25).
3. **Récupération** : sommeil, VFC, FC repos. Mini-graphique de 7 jours, fourchette habituelle en clair, valeur en rouge avec une flèche dès qu'elle en sort.
4. **7 prochains jours** : titre, détail, profil par zones, durée, charge.
5. **Zones des 7 derniers jours**, et **bloc en cours** avec les 6 dernières semaines.
6. **Condition physique** : condition, fatigue, fraîcheur, prévision sur 7 jours, vues 6 semaines et 3 mois.

La date de dernière mise à jour est toujours visible. Une donnée absente s'affiche « pas de donnée », jamais une valeur inventée.

## Règles (proposées par Claude, à faire valider par le coach)
- Fourchette habituelle : moyenne des 60 derniers jours, plus ou moins un écart-type. Il faut au moins 14 jours de données, sinon pas d'alerte.
- Bloc, dans cet ordre : Repos si la charge de 7 jours est sous 70 % de la moyenne des 4 semaines précédentes ; Reprise si la charge remonte après au moins 7 jours presque sans entraînement ; Intensité si au moins 8 % du temps est en Z5 et plus ; Seuil si au moins 15 % est en Z4 ; Endurance si au moins 75 % est en Z1-Z2 ; sinon Mixte.

## Mot du coach
Écrit par Claude chaque soir vers 21 h, 60 à 90 mots : dernière séance, récupération, suite. Ton autoritaire, sec, humour et sarcasme. Il s'appuie seulement sur les données du jour et sur des principes largement admis. Il ne change jamais le programme du coach : il conseille d'en parler. Pas de diagnostic médical, pas de moquerie sur le corps ou le poids. Aucune personne réelle n'est nommée ou citée comme auteur du texte.

## Fonctionnement
- **Page** : GitHub Pages, projet `mon-dashboard`, HTML/CSS/JavaScript simples et modifiables à la main.
- **Application** : manifeste, icône et nom, installable sur l'écran d'accueil et en plein écran.
- **Chaque soir vers 21 h** : une tâche programmée Claude lit intervals.icu, calcule, écrit le mot du coach, chiffre le tout et met à jour un seul fichier de données sur GitHub.
- **À l'ouverture** : la page lit elle-même intervals.icu et actualise les chiffres, aussi quand l'appli revient à l'écran après 5 minutes. La clé est saisie une fois par appareil, gardée dans son navigateur, jamais sur GitHub ; « Verrouiller » l'efface. Le mot du coach reste écrit par la tâche programmée, avec sa date.
- **Si ça échoue** : la dernière version reste affichée, avec sa date.

## Confidentialité
- Le projet et la page sont publics ; données et mot du coach sont chiffrés avant l'envoi. Aucune donnée de santé dans le code, les messages d'enregistrement ou les journaux.
- Chiffrement à deux clés : Claude chiffre avec une clé publique et ne connaît jamais le mot de passe. La clé privée, protégée par le mot de passe, n'est ouverte que dans le navigateur.
- Mot de passe long exigé : le fichier chiffré est public et son historique aussi. Mot de passe perdu = nouvelles clés, puis données rechargées depuis intervals.icu.
- **intervals.icu en lecture seule** : le code ne fait que lire (requêtes GET). Aucune modification tant que le coach y planifie les séances.
- La clé intervals.icu est rangée dans les secrets réseau de l'environnement Claude, jamais dans le projet.

## Approches étudiées
| Approche | Pour | Contre |
|---|---|---|
| **GitHub + tâche Claude (choisie)** | Vraie icône d'application, page à soi, texte de Claude inclus dans l'abonnement | Chiffrement et autorisations à mettre en place |
| Page privée Claude | Mise en place rapide | Pas une vraie application, dépend de Claude |
| GitHub seul, sans Claude | Indépendant de Claude | Texte répétitif, ou accès développeur payant |

## Étapes
1. Page et application en ligne, avec données inventées signalées comme telles.
2. Mot de passe et chiffrement.
3. Connexion à intervals.icu, vérifiée avec les chiffres du site.
4. Mise à jour du matin.

## À vérifier pendant la construction
- Les champs réellement fournis par intervals.icu : VFC, sommeil, détail des séances prévues, temps par zone.
- Que la tâche programmée peut modifier le projet GitHub et lire intervals.icu sans intervention.

## Pas dans cette version
Stress, pas, photo, modification du programme depuis la page, données en direct, accès pour le coach.
