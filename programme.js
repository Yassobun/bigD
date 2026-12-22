// Programme PPL / Upper / Lower. Modifie ce fichier pour changer les exercices.
// materiel : barre | halteres | poulie | machine | corps (lest) | series (sans charge)
// palier : ce que la proposition automatique ajoute quand toutes les séries sont faites, en kg
// Garde les "id" : ils relient chaque exercice à son historique.
export const SEANCES = [
  {
    id: "push", nom: "Push", jour: 1,
    exercices: [
      {"id": "push-developpe-couche-a-la-barre", "nom": "Développé couché à la barre", "superset": null, "series": 4, "reps": "6-8", "rir": "2-2-1-1", "repos": "2-3 min", "echauffement": 2, "materiel": "barre", "palier": 2.5, "conseils": ["Coude à 45 degrés", "Omoplates resserrées", "Épaules baissées"], "video": "https://youtube.com/shorts/kMikCi9LHy0"},
      {"id": "push-developpe-militaire-a-la-machine", "nom": "Développé militaire à la machine", "superset": null, "series": 4, "reps": "6-8", "rir": "2-1-1-0", "repos": "2-3 min", "echauffement": 1, "materiel": "machine", "palier": 5, "conseils": ["Siège au plus haut", "Amplitude complète", "Reste bien gainé"], "video": "https://youtube.com/shorts/1Iz6KGM2un8"},
      {"id": "push-dips", "nom": "Dips", "superset": null, "series": 3, "reps": "8-12", "rir": "2-1-0", "repos": "2-3 min", "echauffement": 0, "materiel": "corps", "palier": 2.5, "conseils": ["Gaine bien", "Descends au maximum (sans te faire mal)", "Leste-toi si c'est trop simple"], "video": "https://youtube.com/shorts/qbc-vjC6fwQ"},
      {"id": "push-elevations-laterales-a-la-poulie", "nom": "Élévations latérales à la poulie", "superset": null, "series": 4, "reps": "10-15", "rir": "2-1-1-0+P", "repos": "30 s → 1 min", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Poulie au niveau des hanches", "Penche-toi légèrement vers l'avant", "Passe ton bras devant ton corps"], "video": "https://youtube.com/shorts/8ShQStq7c7M"},
      {"id": "push-pec-deck", "nom": "Pec/Deck", "superset": "A", "series": 3, "reps": "10-15", "rir": "1-0-0+P", "repos": "30 s", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["Coude au niveau des pecs", "Étire au maximum tes pecs", "Rapproche tes coudes pas tes mains"], "video": "https://youtube.com/shorts/7D8z4oo8uCQ"},
      {"id": "push-extension-triceps-a-la-poulie-nuque-unilateral", "nom": "Extension triceps à la poulie nuque unilatéral", "superset": "A", "series": 3, "reps": "10-15", "rir": "1-0-0+P", "repos": "1 min 30", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Stabilise-toi bien", "Coude contre un support", "Gaine bien", "Étire au maximum tes triceps"], "video": "https://youtube.com/shorts/Y5auUF4_niY"},
    ],
  },
  {
    id: "pull", nom: "Pull", jour: 2,
    exercices: [
      {"id": "pull-tractions-prise-large-pronation", "nom": "Tractions prise large (pronation)", "superset": null, "series": 4, "reps": "6-10", "rir": "2-1-1-0", "repos": "2-3 min", "echauffement": 1, "materiel": "corps", "palier": 2.5, "conseils": ["Mains un peu plus larges que les épaules", "Pars bras tendus, omoplates basses", "Menton au-dessus de la barre", "Pas d'élan. Plus de 10 reps : leste-toi. Moins de 6 : élastique ou négatives (descente en 3-5 s)"], "video": null},
      {"id": "pull-tirage-horizontal-prise-large", "nom": "Tirage horizontal prise large", "superset": null, "series": 3, "reps": "6-8", "rir": "2-2-1", "repos": "2-3 min", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Coudes à 45 degrés", "Amplitude complète (étire bien tes dorsaux, désengage tes omoplates)"], "video": "https://youtube.com/shorts/UR1ZtO94yPI"},
      {"id": "pull-pull-over-a-la-poulie-haute", "nom": "Pull-over à la poulie haute", "superset": null, "series": 3, "reps": "10-15", "rir": "1-0-0+P", "repos": "1 min 30", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Corde ou barre", "Buste légèrement penché", "Bras presque tendus et fixes", "Ramène les mains vers les cuisses avec les dorsaux", "Remonte lentement jusqu'à l'étirement"], "video": null},
      {"id": "pull-face-pull", "nom": "Face Pull", "superset": null, "series": 3, "reps": "12-18", "rir": "1-1-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "poulie", "palier": 2.5, "conseils": ["Stabilise-toi bien avec tes pieds", "Amplitude complète", "Coudes à 90 degrés"], "video": "https://youtube.com/shorts/ke5wBXAPdEE"},
      {"id": "pull-curl-pupitre", "nom": "Curl pupitre", "superset": null, "series": 3, "reps": "12-15", "rir": "2-1-1", "repos": "1 min", "echauffement": 1, "materiel": "machine", "palier": 2.5, "conseils": ["Baisse le siège de façon à avoir les aisselles posées sur le pupitre", "NE TENDS PAS COMPLÈTEMENT TES BRAS"], "video": "https://youtube.com/shorts/Avbhjdx-UOs"},
      {"id": "pull-curl-halteres-prise-marteau", "nom": "Curl haltères prise marteau", "superset": null, "series": 3, "reps": "12-18", "rir": "1-0-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "halteres", "palier": 2, "conseils": ["Coudes le long du corps", "Pas de balancier"], "video": "https://youtube.com/shorts/hojTF1Ob9ck"},
    ],
  },
  {
    id: "legs", nom: "Legs", jour: 3,
    exercices: [
      {"id": "legs-squat", "nom": "Squat", "superset": null, "series": 3, "reps": "6-8", "rir": "2-2-1", "repos": "2-3 min", "echauffement": 2, "materiel": "barre", "palier": 2.5, "conseils": ["Jambes à 1,2x largeur épaules", "Pieds à 15 degrés vers l'extérieur", "Regard fixe légèrement bas", "Utilise des cales pour une meilleure amplitude"], "video": "https://youtube.com/shorts/OhXxv2SgemM"},
      {"id": "legs-souleve-de-terre-jambes-tendues-aux-halteres", "nom": "Soulevé de terre jambes tendues aux haltères", "superset": null, "series": 4, "reps": "6-8", "rir": "2-2-1-1", "repos": "2-3 min", "echauffement": 1, "materiel": "halteres", "palier": 2, "conseils": ["Recule au maximum tes fesses", "Plie légèrement les genoux", "Gaine bien"], "video": "https://youtube.com/shorts/01Gq84v5IOA"},
      {"id": "legs-leg-extension", "nom": "Leg extension", "superset": null, "series": 3, "reps": "8-12", "rir": "1-0-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["Plie au maximum tes jambes"], "video": "https://youtube.com/shorts/dX7cHaEjB2A"},
      {"id": "legs-leg-curl-assis", "nom": "Leg curl assis", "superset": null, "series": 4, "reps": "8-12", "rir": "1-1-0-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["Tends complètement tes jambes"], "video": "https://youtube.com/shorts/9LNBTyrzUB4"},
      {"id": "legs-extension-mollet-jambes-tendues", "nom": "Extension mollet jambes tendues", "superset": "A", "series": 4, "reps": "12-15", "rir": "1-1-0-0+P", "repos": "30 s", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["1 s de pause en bas du mouvement", "Contrôle ton mouvement"], "video": "https://youtube.com/shorts/9qrI0rjdAac"},
      {"id": "legs-leves-de-genoux", "nom": "Levés de genoux", "superset": "A", "series": 4, "reps": "8-12", "rir": "2-1-1-0", "repos": "1 min", "echauffement": 0, "materiel": "series", "palier": 0, "conseils": ["Lève ton bassin", "Retiens la descente", "Pas de balancier", "Lève les jambes si c'est trop simple"], "video": "https://youtube.com/shorts/EW_DFlAViK0"},
    ],
  },
  {
    id: "upper", nom: "Upper", jour: 5,
    exercices: [
      {"id": "upper-developpe-incline-a-la-barre", "nom": "Développé incliné à la barre", "superset": null, "series": 4, "reps": "6-8", "rir": "2-2-1-1", "repos": "2-3 min", "echauffement": 1, "materiel": "barre", "palier": 2.5, "conseils": ["Coude à 45 degrés", "Omoplates resserrées", "Épaules baissées"], "video": "https://youtube.com/shorts/LCFBlogvjlQ"},
      {"id": "upper-tractions-prise-neutre-ou-supination", "nom": "Tractions prise neutre ou supination", "superset": null, "series": 3, "reps": "6-10", "rir": "2-1-0", "repos": "2-3 min", "echauffement": 1, "materiel": "corps", "palier": 2.5, "conseils": ["Mains à largeur d'épaules", "Amène ta poitrine vers la barre", "Contrôle la descente. Même règle : leste-toi au-delà de 10 reps, élastique sous 6"], "video": null},
      {"id": "upper-tirage-horizontal-prise-neutre-unilateral", "nom": "Tirage horizontal prise neutre unilatéral", "superset": null, "series": 3, "reps": "8-12", "rir": "2-1-0+P", "repos": "1 min 30", "echauffement": 0, "materiel": "poulie", "palier": 2.5, "conseils": ["Amène ton coude vers ta hanche", "Amplitude complète (étire bien tes dorsaux, désengage tes omoplates)"], "video": "https://youtube.com/shorts/Uk-owRSG4m8"},
      {"id": "upper-elevations-laterales-aux-halteres", "nom": "Élévations latérales aux haltères", "superset": "A", "series": 3, "reps": "8-12", "rir": "1-1-0+P", "repos": "30 s", "echauffement": 1, "materiel": "halteres", "palier": 2, "conseils": ["Monte les coudes à hauteur d'épaules", "Penche-toi légèrement vers l'avant"], "video": "https://youtube.com/shorts/9Az9t0uLLi0"},
      {"id": "upper-pec-deck-inverse", "nom": "Pec/Deck inversé", "superset": "A", "series": 3, "reps": "10-15", "rir": "2-1-0+P", "repos": "1 min 30", "echauffement": 1, "materiel": "machine", "palier": 5, "conseils": ["Omoplates fixes pendant tout le mouvement", "Amplitude complète"], "video": "https://youtube.com/shorts/SBlwj8uxuTo"},
      {"id": "upper-curl-dos-a-la-poulie-unilateral", "nom": "Curl dos à la poulie unilatéral", "superset": "B", "series": 3, "reps": "10-15", "rir": "2-1-0", "repos": "30 s", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Stabilise-toi bien", "Coude contre un support", "Penche ton corps", "Ne tends pas complètement tes bras !"], "video": "https://youtube.com/shorts/_tTcGoCtPuQ"},
      {"id": "upper-extension-triceps-a-la-poulie-nuque", "nom": "Extension triceps à la poulie nuque", "superset": "B", "series": 3, "reps": "8-12", "rir": "1-1-0+P", "repos": "1 min", "echauffement": 1, "materiel": "poulie", "palier": 2.5, "conseils": ["Gaine bien", "Contrôle ton mouvement"], "video": "https://youtube.com/shorts/PoeLB9yfyPk"},
    ],
  },
  {
    id: "lower", nom: "Lower", jour: 6,
    exercices: [
      {"id": "lower-squat", "nom": "Squat", "superset": null, "series": 3, "reps": "6-8", "rir": "2-2-1", "repos": "2-3 min", "echauffement": 2, "materiel": "barre", "palier": 2.5, "conseils": ["Jambes à 1,2x largeur épaules", "Pieds à 15 degrés vers l'extérieur", "Regard fixe légèrement bas", "Utilise des cales pour une meilleure amplitude"], "video": "https://youtube.com/shorts/OhXxv2SgemM"},
      {"id": "lower-hyperextension", "nom": "Hyperextension", "superset": null, "series": 4, "reps": "10-15", "rir": "1-1-0-0", "repos": "2 min", "echauffement": 1, "materiel": "corps", "palier": 2.5, "conseils": ["Gaine bien", "Descends au plus bas", "Garde ton dos droit"], "video": "https://youtube.com/shorts/ttGSWu6ilKg"},
      {"id": "lower-leg-curl-assis", "nom": "Leg curl assis", "superset": null, "series": 3, "reps": "8-12", "rir": "1-0-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["Tends complètement tes jambes"], "video": "https://youtube.com/shorts/9LNBTyrzUB4"},
      {"id": "lower-leg-extension", "nom": "Leg extension", "superset": null, "series": 3, "reps": "8-12", "rir": "1-0-0+P", "repos": "1 min 30-2 min", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["Plie au maximum tes jambes"], "video": "https://youtube.com/shorts/dX7cHaEjB2A"},
      {"id": "lower-extension-mollet-jambes-tendues", "nom": "Extension mollet jambes tendues", "superset": "A", "series": 4, "reps": "12-15", "rir": "1-1-0-0+P", "repos": "30 s", "echauffement": 0, "materiel": "machine", "palier": 5, "conseils": ["1 s de pause en bas du mouvement", "Contrôle ton mouvement"], "video": "https://youtube.com/shorts/9qrI0rjdAac"},
      {"id": "lower-leves-de-genoux", "nom": "Levés de genoux", "superset": "A", "series": 4, "reps": "8-12", "rir": "2-1-1-0", "repos": "1 min", "echauffement": 0, "materiel": "series", "palier": 0, "conseils": ["Lève ton bassin", "Retiens la descente", "Pas de balancier", "Lève les jambes si c'est trop simple"], "video": "https://youtube.com/shorts/EW_DFlAViK0"},
    ],
  },
];

export const EXERCICES = Object.fromEntries(
  SEANCES.flatMap((s) => s.exercices.map((e) => [e.id, { ...e, seance: s.id }])),
);
