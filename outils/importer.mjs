// Écrit les données de la page sur la sortie standard, avec un mot du coach vide.
// NODE_USE_ENV_PROXY=1 node outils/importer.mjs > /chemin/hors/du/projet/donnees.json
import { importer } from '../intervals.js';
console.log(JSON.stringify({ coach: '', ...await importer() }));
