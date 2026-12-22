// Données. Sur GitHub Pages : localStorage, sur l'appareil.
// Publiée comme artifact Claude : en plus, base privée synchronisée entre appareils.
import { SEANCES, EXERCICES } from './programme.js';
import { proposer } from './progression.js';

const CLE = 'palier-v1';
const nombre = (x, max = 999) => (Number.isFinite(+x) ? Math.min(max, Math.max(0, +x)) : 0);

export let etat = neuf();
let db = null;
let base = null;
let alerte = () => {};

function neuf() {
  return { epoque: '0', maj: 0, paliers: {}, barre: 20, semaines: [] };
}
function semaine(n, objectifs = {}) {
  return { n, epoque: etat.epoque, maj: 0, objectifs, seances: {} };
}

/* ---------- Validation : tout ce qui vient d'un fichier ou de la base passe ici ---------- */
function propreObjectif(o) {
  if (!o || typeof o !== 'object') return null;
  return {
    kg: o.kg == null ? null : nombre(o.kg),
    series: Math.round(nombre(o.series, 12)) || 1,
    sens: ['hausse', 'egal', 'baisse'].includes(o.sens) ? o.sens : 'egal',
    motif: String(o.motif || '').slice(0, 200),
    auto: o.auto !== false,
  };
}
function propreSemaine(s) {
  const r = { n: Math.round(nombre(s.n, 9999)) || 1, epoque: String(s.epoque ?? '0'), maj: +s.maj || 0, objectifs: {}, seances: {} };
  for (const id in EXERCICES) {
    const o = propreObjectif(s.objectifs?.[id]);
    if (o) r.objectifs[id] = o;
  }
  for (const { id, exercices } of SEANCES) {
    const x = s.seances?.[id];
    if (!x) continue;
    const y = { series: {}, poids: {}, fait: Number(x.fait) || null };
    for (const e of exercices) {
      if (Array.isArray(x.series?.[e.id])) y.series[e.id] = x.series[e.id].slice(0, 12).map((v) => nombre(v));
      if (x.poids?.[e.id] != null) y.poids[e.id] = nombre(x.poids[e.id]);
    }
    r.seances[id] = y;
  }
  return r;
}
function propreReglages(r) {
  const paliers = {};
  for (const id in EXERCICES) if (r?.paliers?.[id]) paliers[id] = nombre(r.paliers[id], 50);
  return { epoque: String(r?.epoque ?? '0'), maj: +r?.maj || 0, paliers, barre: nombre(r?.barre ?? 20, 50) };
}
function reglages() {
  const { epoque, maj, paliers, barre } = etat;
  return { epoque, maj, paliers, barre };
}

/* ---------- Chargement ---------- */
function lireLocal() {
  try {
    const x = JSON.parse(localStorage.getItem(CLE));
    return x && Array.isArray(x.semaines) ? x : null;
  } catch { return null; }
}
function ecrireLocal() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); return true; } catch { return false; }
}
function fusionner(a, b) {
  const r = [a, b].filter(Boolean).map(propreReglages).sort((x, y) => y.maj - x.maj)[0] || reglages();
  const parN = new Map();
  for (const s of [a, b].flatMap((x) => x?.semaines || []).map(propreSemaine)) {
    if (s.epoque !== r.epoque) continue;
    if (!parN.has(s.n) || parN.get(s.n).maj < s.maj) parN.set(s.n, s);
  }
  etat = { ...r, semaines: [...parN.values()].sort((x, y) => x.n - y.n) };
  if (!etat.semaines.length) etat.semaines.push(semaine(1));
}
const delai = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('delai')), ms))]);

async function lireBase() {
  const q = await delai(db.collection(base).get(), 10000);
  if (q.metadata?.fromCache) throw new Error('cache');
  const docs = q.docs.map((d) => [d.id, d.data()]);
  const r = docs.find(([id]) => id === 'reglages')?.[1];
  return { ...(r || {}), semaines: docs.filter(([id]) => id.startsWith('semaine-')).map(([, d]) => d) };
}

export async function charger(surAlerte) {
  alerte = surAlerte;
  if (window.claude?.use) {
    try {
      const [d, u] = await delai(Promise.all([window.claude.use('db'), window.claude.use('user')]), 10000);
      if (d && u) {
        db = d;
        base = `data/users/${await delai(u.id(), 10000)}`;
        const distant = await lireBase();
        const local = lireLocal();
        fusionner(local, distant);
        ecrireLocal();
        // Renvoie ce que l'appareil avait de plus récent que la base.
        if ((etat.maj || 0) > (distant.maj || 0)) envoyer('reglages', reglages);
        for (const s of etat.semaines) {
          const v = distant.semaines.find((x) => x.n === s.n && String(x.epoque) === s.epoque);
          if (s.maj && (!v || v.maj < s.maj)) envoyer(`semaine-${s.n}`, () => s);
        }
        return;
      }
    } catch { db = null; alerte('Synchronisation indisponible. Tes séances restent sur cet appareil.'); }
  }
  fusionner(lireLocal(), null);
}

/** Au retour dans l'app : reprend ce qu'un autre appareil a enregistré. */
export async function rafraichir() {
  if (!db || file.size) return false;
  try {
    const avant = JSON.stringify(etat);
    const distant = await lireBase();
    if (file.size) return false;
    fusionner(etat, distant);
    ecrireLocal();
    return JSON.stringify(etat) !== avant;
  } catch { return false; }
}

/* ---------- Enregistrement ---------- */
const file = new Map();
let enCours = false;
let minuteur;
function envoyer(id, contenu) {
  if (!db) return;
  file.set(id, contenu);
  clearTimeout(minuteur);
  minuteur = setTimeout(vider, 400);
}
async function vider() {
  if (enCours) return;
  enCours = true;
  while (file.size) {
    const [id, contenu] = file.entries().next().value;
    file.delete(id);
    try { await db.doc(`${base}/${id}`).set(JSON.parse(JSON.stringify(contenu()))); }
    catch { alerte('Synchronisation ratée. Ta séance est gardée sur cet appareil.'); }
  }
  enCours = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) vider(); });

export function sauver(s) {
  s.maj = Date.now();
  if (!ecrireLocal() && !db) alerte("Le navigateur bloque l'enregistrement. Exporte tes données avant de quitter.");
  envoyer(`semaine-${s.n}`, () => s);
}
export function sauverReglages() {
  etat.maj = Date.now();
  ecrireLocal();
  envoyer('reglages', reglages);
}

/* ---------- Semaines et objectifs ---------- */
export const derniere = () => etat.semaines.at(-1);
export const trouver = (n) => etat.semaines.find((s) => s.n === n);
export const palierDe = (e) => etat.paliers[e.id] ?? e.palier;
export const seriesDe = (s, e) => s.seances[e.seance]?.series[e.id] || [];
export function seanceDe(s, jour) {
  return (s.seances[jour] ??= { series: {}, poids: {}, fait: null });
}
export function historique(e, avant = Infinity) {
  return etat.semaines.filter((s) => s.n < avant).map((s) => ({ n: s.n, series: seriesDe(s, e), objectif: s.objectifs[e.id] || null }));
}
export function proposition(e, n) {
  const p = proposer(e, historique(e, n), palierDe(e));
  return p && { ...p, auto: true };
}
export function semaineSuivante() {
  const n = derniere().n + 1;
  const objectifs = {};
  for (const e of Object.values(EXERCICES)) {
    const p = proposition(e, n);
    if (p) objectifs[e.id] = p;
  }
  const s = semaine(n, objectifs);
  etat.semaines.push(s);
  sauver(s);
  return s;
}
/** Après correction d'une ancienne séance, ou d'un palier : recalcule les objectifs automatiques pas encore commencés. */
export function recalculer(e, n) {
  const s = trouver(n);
  if (!s || seriesDe(s, e).length || s.seances[e.seance]?.fait) return;
  const o = s.objectifs[e.id];
  if (o && !o.auto) return;
  const p = proposition(e, n);
  if (JSON.stringify(p) === JSON.stringify(o || null)) return;
  if (p) s.objectifs[e.id] = p; else delete s.objectifs[e.id];
  sauver(s);
}

/** Charge de départ affichée pour un exercice : dernière saisie, sinon objectif, sinon dernière charge du même mouvement. */
export function poidsDepart(s, e) {
  const x = s.seances[e.seance];
  if (x?.poids[e.id] != null) return x.poids[e.id];
  if (s.objectifs[e.id]?.kg != null) return s.objectifs[e.id].kg;
  for (const w of [...etat.semaines].reverse()) {
    if (w.n > s.n) continue;
    for (const f of Object.values(EXERCICES)) {
      if (f.nom === e.nom && seriesDe(w, f).length) return Math.max(...seriesDe(w, f));
    }
  }
  return { barre: etat.barre, halteres: 10, poulie: 10, machine: 20 }[e.materiel] ?? 0;
}

/* ---------- Sauvegarde fichier ---------- */
export const exporter = () => JSON.stringify({ app: 'palier', version: 1, ...etat }, null, 2);
export function importer(texte) {
  const x = JSON.parse(texte);
  if (x?.app !== 'palier' || !Array.isArray(x.semaines) || !x.semaines.length) throw new Error('format');
  remplacer({ ...propreReglages(x), semaines: x.semaines.map(propreSemaine).sort((a, b) => a.n - b.n) });
}
export function effacer() { remplacer({ ...neuf(), semaines: [semaine(1)] }); }
function remplacer(nouveau) {
  const epoque = String(Date.now());
  etat = { ...nouveau, epoque };
  for (const s of etat.semaines) { s.epoque = epoque; sauver(s); }
  sauverReglages();
}
