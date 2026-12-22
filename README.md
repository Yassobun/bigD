# Palier

Carnet de surcharge progressive pour un programme **Push / Pull / Legs / Upper / Lower**.
On note deux choses : la charge et le nombre de séries. Après les 5 séances, une nouvelle semaine s'ouvre avec ses objectifs.

- **Objectifs** proposés automatiquement, ou fixés à la main exercice par exercice.
- **Charges** : réglette, boutons + et −, saisie directe, et disques à charger pour les exercices à la barre.
- **Progrès** : charge actuelle et historique de chaque exercice.
- Fonctionne hors ligne et s'installe sur l'écran d'accueil. Aucun compte, aucune dépendance, aucun build.

## Mettre en ligne avec GitHub Pages

1. Crée un dépôt et envoie tout le contenu de ce dossier à la racine.
2. Ouvre **Settings → Pages**, choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ouvre l'adresse affichée sur ton téléphone, puis ajoute-la à l'écran d'accueil.

En local : `npm start`, puis <http://localhost:8080>. Ouvrir `index.html` par double-clic ne marche pas (modules JavaScript).

## Comment les objectifs sont calculés

Une série se valide quand les reps prévues sont faites.

| Semaine passée | Objectif suivant |
| --- | --- |
| Toutes les séries faites | Charge + un palier |
| Séries manquantes | Même charge, toutes les séries |
| 3 semaines bloqué sur la même charge | Environ 10 % de moins |
| Exercice sauté | Même objectif |
| Dips, tractions, hyperextension | Le lest monte |
| Levés de genoux | Une série de plus, jusqu'à +2 |

Paliers par défaut : 2,5 kg (barre, poulie, lest), 2 kg (haltères), 5 kg (machines), réglables dans chaque objectif.

## Modifier

| Fichier | Rôle |
| --- | --- |
| `js/programme.js` | Exercices, séries, reps, conseils, vidéos |
| `js/progression.js` | Règles de proposition (testées par `npm test`) |
| `js/store.js` | Enregistrement, export, import |
| `js/app.js` | Écrans |
| `css/style.css` | Couleurs et mise en page |

Garde les `id` des exercices : ils relient chaque exercice à son historique.

## Données

Tout reste dans le navigateur de l'appareil (`localStorage`). Exporte une copie depuis l'onglet **Données** avant de vider ton navigateur ou de changer de téléphone.

Police : [Archivo](https://github.com/Omnibus-Type/Archivo), licence OFL (`fonts/OFL.txt`).
