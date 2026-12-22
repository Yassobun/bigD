// Règles de surcharge progressive, à partir de deux données : la charge et le nombre de séries.
// Une série compte quand les reps prévues sont faites. Fonctions pures, testées dans tests/.

const arrondi = (kg, palier) => Math.round((Math.floor(kg / palier + 1e-9) * palier) * 100) / 100;

/** Charge la plus utilisée ; à égalité, la plus lourde. */
function chargePrincipale(series) {
  const n = new Map();
  for (const kg of series) n.set(kg, (n.get(kg) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
}

/** Lit ce qui a été fait sur un exercice. Renvoie null si aucune série. */
export function bilan(exo, { series = [], objectif = null } = {}) {
  if (!series.length) return null;
  const visees = objectif?.series ?? exo.series;
  const tri = [...series].sort((a, b) => b - a);
  const tenue = tri[visees - 1]; // charge tenue sur toutes les séries visées
  let kg;
  if (tenue !== undefined && objectif?.kg != null && tenue >= objectif.kg) kg = tenue;
  else if (objectif?.kg != null && tri[0] >= objectif.kg) kg = objectif.kg;
  else kg = chargePrincipale(series);
  const faites = series.filter((x) => x >= kg).length;
  return { kg, faites, visees, reussi: faites >= visees };
}

/**
 * Propose l'objectif de la semaine suivante.
 * historique : [{ series: [kg...], objectif: {kg, series} | null }], de la plus ancienne à la plus récente.
 * Renvoie { kg, series, sens, motif } ou null s'il n'y a encore aucune donnée.
 */
export function proposer(exo, historique, palier = exo.palier) {
  const derniere = historique.at(-1);
  if (!derniere) return null;
  const b = bilan(exo, derniere);

  if (!b) {
    if (derniere.objectif?.kg == null) {
      const avant = historique.slice(0, -1);
      return avant.length ? proposer(exo, avant, palier) : null;
    }
    return { kg: derniere.objectif.kg, series: derniere.objectif.series, sens: 'egal', motif: 'Pas fait la semaine passée : même objectif.' };
  }

  const score = `${b.faites}/${b.visees} séries`;

  if (exo.materiel === 'series') {
    const max = exo.series + 2;
    if (!b.reussi) return { kg: 0, series: b.visees, sens: 'egal', motif: `${score} : vise-les toutes.` };
    if (b.visees >= max) return { kg: 0, series: b.visees, sens: 'egal', motif: 'Toutes les séries passent : prends une variante plus dure.' };
    return { kg: 0, series: b.visees + 1, sens: 'hausse', motif: `${score} : une série de plus.` };
  }

  const charge = b.kg === 0 ? 'au poids du corps' : `à ${String(b.kg).replace('.', ',')} kg`;
  if (b.reussi) {
    return { kg: Math.round((b.kg + palier) * 100) / 100, series: b.visees, sens: 'hausse', motif: `${score} ${charge} : tu montes.` };
  }

  // Trois semaines d'affilée bloqué sur la même charge : on recule de 10 % pour repartir.
  let blocages = 0;
  for (const h of [...historique].reverse()) {
    const x = bilan(exo, h);
    if (!x) continue;
    if (x.reussi || x.kg !== b.kg) break;
    blocages++;
  }
  if (blocages >= 3 && b.kg > 0) {
    const kg = Math.max(0, Math.min(arrondi(b.kg * 0.9, palier), b.kg - palier));
    return { kg: Math.round(kg * 100) / 100, series: b.visees, sens: 'baisse', motif: `Bloqué ${charge} depuis ${blocages} semaines : allège, puis repars.` };
  }
  return { kg: b.kg, series: b.visees, sens: 'egal', motif: `${score} ${charge} : même charge, vise ${b.visees}/${b.visees}.` };
}
