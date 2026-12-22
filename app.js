import { SEANCES, EXERCICES } from './programme.js';
import { bilan } from './progression.js';
import * as S from './store.js';

const app = document.getElementById('app');
const nav = document.querySelector('.onglets');
const toastEl = document.getElementById('toast');
const PAR_ID = Object.fromEntries(SEANCES.map((s) => [s.id, s]));
const HAUTEURS = ['96%', '88%', '79%', '69%', '58%'];
const DISQUES = [[25, '#c4202e', '#fff', '92%'], [20, '#1556a6', '#fff', '92%'], [15, '#f2b90f', '#1d1713', '82%'], [10, '#0f7a45', '#fff', '70%'], [5, '#f6f3ee', '#1d1713', '54%'], [2.5, '#2b2725', '#fff', '44%'], [1.25, '#b9bcc1', '#1d1713', '36%']];
const PALIERS = [1, 1.25, 2, 2.5, 5, 10];
const calme = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.23,1,.32,1)';

const vue = { objectifs: null, edite: null, ouvert: null, fete: null, confirme: false, efface: false };

/* ---------- Aides ---------- */
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
const lire = (t) => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) ? Math.min(999, Math.max(0, Math.round(n * 100) / 100)) : null; };
const pl = (n, mot, plur = mot + 's') => `${n} ${n > 1 ? plur : mot}`;
const nbSeries = (n) => pl(n, 'série');
const DESSINS = {
  retour: '<path d="M15 5l-7 7 7 7"/>', avant: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', semaine: '<path d="M2 12h20M6 6v12M10 8v8M14 8v8M18 6v12"/>', progres: '<path d="M4 19h4v-5h5V9h5V4h3"/>',
  donnees: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 19h16"/>', video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
};
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${DESSINS[n]}</svg>`;
const charge = (e, kg) => {
  if (kg == null) return 'À définir';
  if (e.materiel === 'corps') return kg ? `+${fmt(kg)} kg` : 'Poids du corps';
  return `${fmt(kg)} kg`;
};
const cible = (e, o) => (e.materiel === 'series' ? nbSeries(o.series) : `${charge(e, o.kg)} × ${o.series}`);
const visees = (s, e) => s.objectifs[e.id]?.series ?? e.series;
const total = (s, j) => PAR_ID[j].exercices.reduce((t, e) => t + visees(s, e), 0);
const faites = (s, j) => PAR_ID[j].exercices.reduce((t, e) => t + Math.min(visees(s, e), S.seriesDe(s, EXERCICES[e.id]).length), 0);
const prochaine = (s) => SEANCES.find((x) => !s.seances[x.id]?.fait)?.id;
const nbFaites = (s) => SEANCES.filter((x) => s.seances[x.id]?.fait).length;
const date = (t) => new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

let minuteurToast;
function toast(texte, annuler) {
  toastEl.replaceChildren(Object.assign(document.createElement('span'), { textContent: texte }));
  if (annuler) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Annuler' });
    b.onclick = () => { toastEl.classList.remove('la'); annuler(); };
    toastEl.append(b);
  }
  toastEl.classList.add('la');
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => toastEl.classList.remove('la'), annuler ? 6000 : 4000);
}

/* ---------- Écart avec la dernière fois ---------- */
function ecart(e, s, o) {
  const h = S.historique(EXERCICES[e.id], s.n).filter((x) => x.series.length).at(-1);
  const b = h && bilan(e, h);
  if (!b || o?.kg == null) return '';
  const d = e.materiel === 'series' ? o.series - b.visees : o.kg - b.kg;
  if (!d) return '<span class="ecart neutre">Maintien</span>';
  const v = `${d > 0 ? '+' : '−'}${fmt(Math.abs(d))} ${e.materiel === 'series' ? (Math.abs(d) > 1 ? 'séries' : 'série') : 'kg'}`;
  return `<span class="ecart ${d > 0 ? '' : 'neutre'}">${v}</span>`;
}

/* ---------- Écran semaine ---------- */
function barre(s) {
  const suite = prochaine(s);
  return `<div class="barre">${SEANCES.map((x, i) => {
    const f = s.seances[x.id]?.fait;
    return `<button type="button" class="plaque ${f ? 'fait' : x.id === suite ? 'suite' : ''}" data-s="${x.id}" style="--h:${HAUTEURS[i]}" data-va="${x.id}" data-n="${s.n}" aria-label="${x.nom}, ${f ? 'terminée' : 'à faire'}"><span>${x.nom}</span></button>`;
  }).join('')}</div>`;
}
function resume(s) {
  const o = Object.values(EXERCICES).map((e) => s.objectifs[e.id]).filter(Boolean);
  if (!o.length) return 'Semaine de repérage : note tes charges, les objectifs seront proposés à la semaine suivante. Tu peux aussi en fixer à la main.';
  const c = (x) => o.filter((y) => y.sens === x).length;
  const t = [];
  if (c('hausse')) t.push(`${c('hausse')} à monter`);
  if (c('egal')) t.push(`${c('egal')} à tenir`);
  if (c('baisse')) t.push(`${c('baisse')} à alléger`);
  return `${pl(o.length, 'exercice')} : ${t.join(', ')}. Touche une ligne pour changer l'objectif.`;
}
function ligneObjectif(s, e) {
  const o = s.objectifs[e.id];
  const ouvert = vue.edite === e.id;
  const motif = o ? (o.auto ? o.motif : 'Objectif fixé à la main.') : 'Pas encore de données.';
  return `<li class="obj" id="obj-${e.id}"><button type="button" data-edite="${e.id}" aria-expanded="${ouvert}">
    <h3>${esc(e.nom)}</h3><p class="motif">${esc(motif)}</p>
    <span class="cible">${o ? cible(e, o) : 'À définir'}<small>${o ? ecart(e, s, o) : nbSeries(e.series)}</small></span></button>
    ${ouvert ? editeur(s, e, o) : ''}</li>`;
}
function editeur(s, e, o) {
  const kg = o?.kg ?? S.poidsDepart(s, EXERCICES[e.id]);
  const p = S.proposition(EXERCICES[e.id], s.n);
  const palier = S.palierDe(e);
  return `<div class="edition">
    ${e.materiel === 'series' ? '' : `<div class="ligne"><label for="okg">${e.materiel === 'corps' ? 'Lest visé (kg)' : 'Charge visée (kg)'}</label>
      <div class="stepper"><button type="button" class="pas" data-okg="-1" aria-label="Baisser la charge visée">${ico('moins')}</button>
      <input id="okg" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${fmt(kg)}">
      <button type="button" class="pas" data-okg="1" aria-label="Augmenter la charge visée">${ico('plus')}</button></div></div>`}
    <div class="ligne"><span>Séries visées</span><div class="stepper"><button type="button" class="pas" data-oser="-1" aria-label="Une série de moins">${ico('moins')}</button>
      <output>${o?.series ?? e.series}</output><button type="button" class="pas" data-oser="1" aria-label="Une série de plus">${ico('plus')}</button></div></div>
    ${e.materiel === 'series' ? '' : `<div class="ligne"><label for="palier">Palier automatique</label><select id="palier">${[...new Set([...PALIERS, palier])].sort((a, b) => a - b).map((x) => `<option value="${x}" ${x === palier ? 'selected' : ''}>+${fmt(x)} kg</option>`).join('')}</select></div>`}
    ${o && !o.auto ? `<button type="button" class="bouton" data-auto>${p ? `Reprendre la proposition : ${cible(e, p)}` : "Retirer l'objectif manuel"}</button>` : ''}
  </div>`;
}
function objectifs(s) {
  const j = vue.objectifs || prochaine(s) || 'push';
  return `<section class="objectifs" aria-labelledby="t-obj"><header><h2 id="t-obj">Objectifs de la semaine ${s.n}</h2><p class="doux petit">${resume(s)}</p></header>
    <div class="choix" role="tablist" aria-label="Séance">${SEANCES.map((x) => `<button type="button" role="tab" data-s="${x.id}" data-obj="${x.id}" aria-selected="${x.id === j}">${x.nom}</button>`).join('')}</div>
    <ul>${PAR_ID[j].exercices.map((e) => ligneObjectif(s, e)).join('')}</ul></section>`;
}
function jour(s, x, suite) {
  const ss = s.seances[x.id];
  const f = faites(s, x.id);
  const info = ss?.fait ? `${date(ss.fait)}, ${f}/${total(s, x.id)} séries` : f ? `En cours, ${f}/${total(s, x.id)} séries` : `${x.exercices.length} exercices, ${total(s, x.id)} séries`;
  return `<button type="button" class="jour" data-s="${x.id}" data-va="${x.id}" data-n="${s.n}"><span class="rond">${ss?.fait ? ico('ok') : 'J' + x.jour}</span>
    <span><h3>${x.nom}</h3><span class="doux petit">${info}</span></span>
    <span class="droite">${ss?.fait ? '' : x.id === suite ? (f ? 'Reprendre' : 'Commencer') : ''}${ico('avant')}</span></button>`;
}
function liste(s) {
  const suite = prochaine(s);
  return SEANCES.map((x) => jour(s, x, suite) + (x.id === 'legs' ? '<p class="repos">J4, repos</p>' : x.id === 'lower' ? '<p class="repos">J7, repos</p>' : '')).join('');
}
function ecranSemaine() {
  const fete = vue.fete && S.trouver(vue.fete);
  const s = fete || S.derniere();
  const n = nbFaites(s);
  if (fete) {
    const suiv = S.trouver(fete.n + 1);
    const o = Object.values(suiv?.objectifs || {});
    const h = o.filter((x) => x.sens === 'hausse').length;
    return `<header class="plateau"><div class="large"><h1>Semaine&nbsp;${s.n} bouclée</h1><p>${h ? `${pl(h, 'objectif')} en hausse pour la semaine ${suiv.n}.` : `Les objectifs de la semaine ${suiv?.n} sont prêts.`}</p>${barre(s)}</div></header>
      <div class="large bloc"><button type="button" class="bouton fort plein" data-suite>Voir la semaine ${suiv?.n}</button></div>`;
  }
  const passees = S.etat.semaines.slice(0, -1).reverse();
  const sous = n ? `${n} séance${n > 1 ? 's' : ''} sur 5. Prochaine : ${PAR_ID[prochaine(s)]?.nom}.` : `5 séances à charger. On commence par ${PAR_ID[prochaine(s)].nom}.`;
  return `<header class="plateau"><div class="large"><h1>Semaine&nbsp;${s.n}</h1><p>${sous}</p>${barre(s)}</div></header>
    <div class="large">${objectifs(s)}
    <section class="bloc" aria-labelledby="t-j"><h2 id="t-j">Les 5 séances</h2>${liste(s)}</section>
    ${passees.length ? `<section class="bloc" aria-labelledby="t-p"><h2 id="t-p">Semaines passées</h2>${passees.map((p) => `<details class="passe"><summary>Semaine ${p.n}<span class="ligne doux petit">${SEANCES.reduce((t, x) => t + faites(p, x.id), 0)} séries ${ico('avant')}</span></summary>${SEANCES.map((x) => jour(p, x)).join('')}</details>`).join('')}</section>` : ''}</div>`;
}

/* ---------- Écran séance ---------- */
function reperes(e, kg) {
  const pas = e.materiel === 'halteres' ? null : e.materiel === 'corps' ? 1.25 : 2.5;
  const r = [];
  if (e.materiel === 'halteres') { for (let x = 1; x <= 10; x++) r.push(x); for (let x = 12; x <= 60; x += 2) r.push(x); }
  else for (let x = e.materiel === 'barre' ? 10 : e.materiel === 'corps' ? 0 : 2.5; x <= (e.materiel === 'barre' ? 260 : e.materiel === 'corps' ? 60 : 200); x += pas) r.push(x);
  if (!r.includes(kg)) { r.push(kg); r.sort((a, b) => a - b); }
  return r;
}
function parCote(kg) {
  let r = (kg - S.etat.barre) / 2;
  const d = [];
  if (r < 0) return { d, reste: r };
  for (const [p] of DISQUES) while (r >= p - 1e-9) { d.push(p); r -= p; }
  return { d, reste: Math.round(r * 100) / 100 };
}
function manchon(kg) {
  const { d, reste } = parCote(kg);
  const texte = kg < S.etat.barre ? `Plus léger que la barre de ${fmt(S.etat.barre)} kg` : reste ? `Reste ${fmt(reste)} kg par côté` : d.length ? '' : 'Barre à vide';
  const st = (p) => { const x = DISQUES.find((q) => q[0] === p); return `--c:${x[1]};--ci:${x[2]};--h:${x[3]}`; };
  return `<div class="manchon">${d.map((p, i) => `<button type="button" data-retire="${p}" style="${st(p)}" aria-label="Retirer ${fmt(p)} kg de chaque côté">${p > 2.5 ? fmt(p) : ''}</button>`).join('')}${texte ? `<p>${texte}</p>` : ''}</div>
    <div class="rack">${DISQUES.map(([p]) => `<button type="button" data-ajoute="${p}" style="${st(p)}" aria-label="Ajouter ${fmt(p)} kg de chaque côté">${fmt(p)}</button>`).join('')}</div>
    <div class="ligne petit"><span class="doux">Ajoute de chaque côté</span><label class="ligne">Barre <select id="barre">${[...new Set([10, 15, 20, S.etat.barre])].sort((a, b) => a - b).map((b) => `<option ${b === S.etat.barre ? 'selected' : ''} value="${b}">${fmt(b)} kg</option>`).join('')}</select></label></div>`;
}
function corpsExo(s, e) {
  const o = s.objectifs[e.id];
  const log = S.seriesDe(s, EXERCICES[e.id]);
  const kg = S.poidsDepart(s, EXERCICES[e.id]);
  const v = visees(s, e);
  const nue = e.materiel === 'series';
  const ronds = [];
  for (let i = 0; i < Math.max(v, log.length); i++) {
    ronds.push(i < log.length
      ? `<button type="button" class="disque fait" data-enleve="${i}" aria-label="Série ${i + 1} faite${nue ? '' : ` à ${charge(e, log[i])}`}. Toucher pour la retirer">${nue || (e.materiel === 'corps' && !log[i]) ? ico('ok') : fmt(log[i])}</button>`
      : `<button type="button" class="disque" data-valide aria-label="Valider la série ${i + 1}">${i + 1}</button>`);
  }
  if (log.length >= v && log.length < 12) ronds.push(`<button type="button" class="disque plus" data-valide aria-label="Ajouter une série">${ico('plus')}</button>`);
  const suivant = PAR_ID[EXERCICES[e.id].seance].exercices.find((x) => x.id !== e.id && S.seriesDe(s, EXERCICES[x.id]).length < visees(s, x));
  return `<div class="corps">
    ${o ? `<div class="but"><b>Objectif : ${cible(e, o)}</b>${ecart(e, s, o)}<p>${esc(o.auto ? o.motif : 'Fixé à la main.')}</p></div>` : ''}
    ${nue ? '' : `<div class="poids"><div class="cadran"><button type="button" class="pas" data-kg="-1" aria-label="Moins ${fmt(S.palierDe(e))} kg">${ico('moins')}</button>
      <label><input id="kg-${e.id}" data-saisie inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${fmt(kg)}" aria-label="${e.materiel === 'corps' ? 'Lest' : 'Charge'} en kilos">${e.materiel === 'halteres' ? 'kg<br>chacun' : e.materiel === 'corps' ? 'kg de<br>lest' : 'kg'}</label>
      <button type="button" class="pas" data-kg="1" aria-label="Plus ${fmt(S.palierDe(e))} kg">${ico('plus')}</button></div>
      <div class="regle" role="group" aria-label="Choisir une charge">${reperes(e, kg).map((x) => `<button type="button" data-poids="${x}" aria-pressed="${x === kg}">${fmt(x)}</button>`).join('')}</div>
      ${e.materiel === 'barre' ? manchon(kg) : ''}</div>`}
    <div><div class="series">${ronds.join('')}</div><p class="consigne">Valide une série quand tu as fait les ${e.reps} reps prévues${nue ? '' : ', à la charge affichée'}.</p></div>
    <dl class="faits"><div><dt>Reps</dt><dd>${e.reps}</dd></div><div><dt>RIR</dt><dd>${e.rir}</dd></div><div><dt>Repos</dt><dd>${e.repos}</dd></div>${e.echauffement ? `<div><dt>Échauffement</dt><dd>${nbSeries(e.echauffement)}</dd></div>` : ''}</dl>
    <ul class="conseils">${e.conseils.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    ${e.video || (log.length >= v && suivant) ? `<div class="ligne">${e.video ? `<a class="bouton" href="${e.video}" target="_blank" rel="noopener">${ico('video')}Vidéo</a>` : '<span></span>'}${log.length >= v && suivant ? '<button type="button" class="bouton fort" data-prochain>Exercice suivant</button>' : ''}</div>` : ''}
  </div>`;
}
function exo(s, e, i, tous) {
  const log = S.seriesDe(s, EXERCICES[e.id]);
  const v = visees(s, e);
  const ok = log.length >= v;
  const o = s.objectifs[e.id];
  const debut = e.superset && tous[i - 1]?.superset !== e.superset;
  const lie = e.superset && tous[i + 1]?.superset === e.superset;
  const ouvert = vue.ouvert === e.id;
  const sous = log.length && e.materiel !== 'series' ? `Fait : ${[...new Set(log)].map((x) => charge(e, x)).join(', ')}` : o ? `Objectif : ${cible(e, o)}` : `${nbSeries(e.series)} de ${e.reps} reps`;
  return `<article class="exo ${ok ? 'complet' : ''} ${lie ? 'lie' : ''}" id="${e.id}">${debut ? '<span class="sup">Superset : enchaîne les deux exercices</span>' : ''}
    <button type="button" data-ouvre="${e.id}" aria-expanded="${ouvert}"><h3>${esc(e.nom)}</h3><p>${sous}</p><span class="n">${log.length}/${v}</span></button>${ouvert ? corpsExo(s, e) : ''}</article>`;
}
const compteur = (s, j) => `${faites(s, j)}/${total(s, j)}<small>séries</small>`;
function bas(s, j) {
  const ss = s.seances[j];
  if (ss?.fait) return `<p class="doux">Séance terminée ${date(ss.fait)}. Tes corrections sont enregistrées et les objectifs suivants recalculés.</p><button type="button" class="bouton plein" data-retour>Revenir à la semaine</button>`;
  const m = total(s, j) - faites(s, j);
  if (vue.confirme && m) return `<p>Il manque ${nbSeries(m)}. Terminer quand même ? Les exercices incomplets garderont la même charge.</p><button type="button" class="bouton fort plein" data-termine>Terminer avec ${nbSeries(faites(s, j))}</button><button type="button" class="bouton plein" data-continuer>Continuer la séance</button>`;
  return '<button type="button" class="bouton fort plein" data-termine>Terminer la séance</button>';
}
function ecranSeance(s, j) {
  const x = PAR_ID[j];
  return `<div data-s="${j}"><header class="tete-seance"><div class="large"><button type="button" data-retour aria-label="Revenir à la semaine">${ico('retour')}</button><div><h1>${x.nom}</h1><span class="petit">Semaine ${s.n}</span></div><div class="compte">${compteur(s, j)}</div></div></header>
    <div class="large">${x.exercices.map((e, i) => exo(s, e, i, x.exercices)).join('')}<div class="fin">${bas(s, j)}</div></div></div>`;
}

/* ---------- Progrès et données ---------- */
function ecranProgres() {
  const blocs = SEANCES.map((x) => {
    const l = x.exercices.map((e) => {
      const h = S.historique(EXERCICES[e.id]).filter((y) => y.series.length);
      if (!h.length) return '';
      const b = h.map((y) => bilan(e, y));
      const nue = e.materiel === 'series';
      const val = (y) => (nue ? y.faites : y.kg);
      const d = val(b.at(-1)) - val(b[0]);
      return `<details class="suivi"><summary><h3>${esc(e.nom)}</h3><p>${h.length > 1 ? `Départ : ${nue ? nbSeries(b[0].faites) : charge(e, b[0].kg)}` : 'Première semaine notée'}</p><span class="cible"><b>${nue ? nbSeries(b.at(-1).faites) : charge(e, b.at(-1).kg)}</b> ${h.length > 1 ? `<span class="ecart ${d > 0 ? '' : 'neutre'}">${d > 0 ? '+' : d < 0 ? '−' : ''}${fmt(Math.abs(d))}${nue ? '' : ' kg'}</span>` : ''}</span></summary>
        <ul>${h.map((y, i) => `<li><span>Semaine ${y.n}</span><span><b>${nue ? '' : charge(e, b[i].kg) + ', '}</b>${b[i].faites}/${b[i].visees} séries</span></li>`).reverse().join('')}</ul></details>`;
    }).join('');
    return l && `<section class="bloc" data-s="${x.id}"><h2 class="nom-s">${x.nom}</h2>${l}</section>`;
  }).join('');
  return `<div class="large"><header class="titre"><h1>Progrès</h1><p>${blocs ? 'Ta charge de travail actuelle et le chemin fait depuis la première semaine. Touche un exercice pour voir chaque semaine.' : "Rien à comparer pour l'instant. Valide ta première série et l'exercice apparaîtra ici."}</p></header>${blocs || `<div class="bloc"><a class="bouton fort" href="#semaine">Aller à la semaine</a></div>`}</div>`;
}
function ecranDonnees() {
  const n = S.etat.semaines.length;
  return `<div class="large"><header class="titre"><h1>Données</h1><p>Exporte une copie de temps en temps : si tu vides ton navigateur, elle te rend tout ton historique.</p></header>
    <section class="bloc"><h2>Sauvegarde</h2><div class="actions"><button type="button" class="bouton fort" data-export>Exporter ${pl(n, 'semaine')}</button>
    <label class="bouton" for="fichier">Importer un fichier</label><input id="fichier" type="file" accept="application/json,.json" style="position:absolute;opacity:0;width:1px;height:1px"><p class="doux petit">L'import remplace les données actuelles.</p></div></section>
    <section class="bloc"><h2>Comment les objectifs sont calculés</h2><ul class="conseils" style="margin-top:12px"><li>Toutes les séries validées : la charge monte d'un palier.</li><li>Il manque des séries : même charge, en visant toutes les séries.</li><li>Trois semaines bloqué sur la même charge : environ 10 % de moins pour repartir.</li><li>Dips, tractions et hyperextension : c'est le lest qui monte.</li><li>Levés de genoux : une série de plus, jusqu'à deux au-dessus du programme.</li></ul></section>
    <section class="bloc"><h2>Repartir de zéro</h2><div class="actions">${vue.efface ? `<p>Supprimer définitivement ${pl(n, 'semaine')} de données ?</p><button type="button" class="bouton fort" data-efface>Tout supprimer</button><button type="button" class="bouton" data-garde>Garder mes données</button>` : '<button type="button" class="bouton" data-demande>Supprimer mes données</button>'}</div></section></div>`;
}

/* ---------- Navigation ---------- */
function route() {
  const h = location.hash.slice(1);
  const m = h.match(/^s(\d+)-(\w+)$/);
  if (m && PAR_ID[m[2]] && S.trouver(+m[1])) return { ecran: 'seance', s: S.trouver(+m[1]), j: m[2] };
  return { ecran: h === 'progres' || h === 'donnees' ? h : 'semaine' };
}
let ici = '';
function dessiner() {
  const r = route();
  const cle = location.hash;
  const neuf = cle !== ici;
  if (neuf) { vue.confirme = vue.efface = false; vue.edite = null; if (r.ecran !== 'semaine') vue.fete = null; }
  if (r.ecran === 'seance' && neuf) {
    const { exercices } = PAR_ID[r.j];
    vue.ouvert = r.s.seances[r.j]?.fait ? null : exercices.find((e) => S.seriesDe(r.s, EXERCICES[e.id]).length < visees(r.s, e))?.id;
  }
  app.innerHTML = { semaine: ecranSemaine, progres: ecranProgres, donnees: ecranDonnees, seance: () => ecranSeance(r.s, r.j) }[r.ecran]();
  nav.innerHTML = r.ecran === 'seance' ? '' : [['semaine', 'Semaine'], ['progres', 'Progrès'], ['donnees', 'Données']].map(([id, t]) => `<a href="#${id}" ${id === r.ecran ? 'aria-current="page"' : ''}>${ico(id)}${t}</a>`).join('');
  centrer(false);
  if (neuf) { if (ici !== '' || cle) app.focus({ preventScroll: true }); scrollTo(0, 0); ici = cle; }
}
function centrer(doux) {
  const b = app.querySelector('.regle [aria-pressed=true]');
  if (b) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: doux && !calme.matches ? 'smooth' : 'auto' });
}
/** Redessine un seul bloc en gardant le focus et la position de la règle. */
function remplacer(id, html) {
  const vieux = document.getElementById(id);
  if (!vieux) return;
  const a = document.activeElement;
  const boutons = 'button,input,select,a';
  let cherche = null;
  if (vieux.contains(a)) {
    const attr = [...a.attributes].find((x) => x.name.startsWith('data-'));
    cherche = a.id ? `#${CSS.escape(a.id)}` : attr ? `[${attr.name}="${CSS.escape(attr.value)}"]` : null;
  }
  const regle = vieux.querySelector('.regle')?.scrollLeft;
  vieux.outerHTML = html;
  const nouveau = document.getElementById(id);
  if (regle != null && nouveau.querySelector('.regle')) nouveau.querySelector('.regle').scrollLeft = regle;
  if (cherche) (nouveau.querySelector(cherche) || nouveau.querySelector(boutons))?.focus({ preventScroll: true });
}
function majExo(id) {
  const { s, j } = route();
  const l = PAR_ID[j].exercices;
  const i = l.findIndex((e) => e.id === id);
  remplacer(id, exo(s, l[i], i, l));
  app.querySelector('.compte').innerHTML = compteur(s, j);
  if (vue.confirme) { vue.confirme = false; app.querySelector('.fin').innerHTML = bas(s, j); }
}
const majObj = (id) => { const s = S.derniere(); remplacer(`obj-${id}`, ligneObjectif(s, EXERCICES[id])); app.querySelector('.objectifs header p').textContent = resume(s); };

/* ---------- Actions ---------- */
function fixer(id, f) {
  const s = S.derniere();
  const e = EXERCICES[id];
  const o = s.objectifs[id] || { kg: S.poidsDepart(s, e), series: e.series };
  const n = { ...o, ...f(o), auto: false, motif: '' };
  const h = S.historique(e, s.n).filter((x) => x.series.length).at(-1);
  const b = h && bilan(e, h);
  const d = b ? (e.materiel === 'series' ? n.series - b.visees : n.kg - b.kg) : 0;
  n.sens = d > 0 ? 'hausse' : d < 0 ? 'baisse' : 'egal';
  s.objectifs[id] = n;
  S.sauver(s);
  majObj(id);
}
function poser(kg) {
  const { s, j } = route();
  S.seanceDe(s, j).poids[vue.ouvert] = Math.min(999, Math.max(0, Math.round(kg * 100) / 100));
  S.sauver(s);
  majExo(vue.ouvert);
  centrer(true);
}
function apres(s, id) {
  S.sauver(s);
  S.recalculer(EXERCICES[id], s.n + 1);
}
function valider() {
  const { s, j } = route();
  const id = vue.ouvert;
  const ss = S.seanceDe(s, j);
  const kg = S.poidsDepart(s, EXERCICES[id]);
  (ss.series[id] ??= []).push(kg);
  ss.poids[id] = kg;
  apres(s, id);
  majExo(id);
  centrer(false);
  if (!calme.matches) [...document.querySelectorAll(`#${id} .disque.fait`)].at(-1)?.animate([{ transform: 'scale(.9)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: EASE });
}
function enlever(i) {
  const { s, j } = route();
  const id = vue.ouvert;
  const log = S.seanceDe(s, j).series[id];
  const [kg] = log.splice(i, 1);
  apres(s, id);
  majExo(id);
  toast('Série retirée', () => { log.splice(i, 0, kg); apres(s, id); if (document.getElementById(id)) majExo(id); });
}
function ouvrir(id) {
  const avant = vue.ouvert;
  vue.ouvert = avant === id ? null : id;
  if (avant && avant !== id) majExo(avant);
  majExo(id);
  centrer(false);
  if (vue.ouvert) {
    const el = document.getElementById(id);
    const y = el.getBoundingClientRect().top;
    if (y < 76 || y > innerHeight * .45) el.scrollIntoView({ block: 'start', behavior: calme.matches ? 'auto' : 'smooth' });
  }
}
function terminer() {
  const { s, j } = route();
  if (!vue.confirme && faites(s, j) < total(s, j)) {
    vue.confirme = true;
    app.querySelector('.fin').innerHTML = bas(s, j);
    app.querySelector('.fin button').focus({ preventScroll: true });
    app.querySelector('.fin').scrollIntoView({ block: 'nearest' });
    return;
  }
  S.seanceDe(s, j).fait = Date.now();
  S.sauver(s);
  vue.objectifs = null;
  if (s === S.derniere() && !prochaine(s)) { S.semaineSuivante(); vue.fete = s.n; }
  else if (s !== S.derniere()) for (const e of PAR_ID[j].exercices) S.recalculer(EXERCICES[e.id], s.n + 1);
  location.hash = 'semaine';
  if (ici !== '#semaine') dessiner();
  // Le moment de l'app : le disque de la séance glisse sur la barre.
  const p = app.querySelector(`.plaque[data-s=${j}]`);
  if (p && !calme.matches) p.animate([{ transform: 'translateX(70vw)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' });
}
async function exporter() {
  const nom = `palier-semaine-${S.derniere().n}.json`;
  const data = S.exporter();
  try {
    if (window.claude?.use) {
      const d = await window.claude.use('downloads');
      if (!d) return toast("L'export n'est pas disponible ici.");
      await d.save({ filename: nom, data });
    } else {
      const u = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: u, download: nom }).click();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
  } catch { toast("L'export n'a pas abouti. Réessaie."); }
}

app.addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  const id = vue.edite;
  if (d.va) location.hash = `s${d.n}-${d.va}`;
  else if ('retour' in d) location.hash = 'semaine';
  else if ('suite' in d) { vue.fete = null; dessiner(); scrollTo(0, 0); app.focus({ preventScroll: true }); }
  else if (d.obj) { vue.objectifs = d.obj; vue.edite = null; dessiner(); app.querySelector(`[data-obj=${d.obj}]`).focus({ preventScroll: true }); }
  else if (d.edite) { vue.edite = id === d.edite ? null : d.edite; if (id) majObj(id); majObj(d.edite); }
  else if (d.okg) fixer(id, (o) => ({ kg: Math.max(0, Math.round(((o.kg ?? 0) + d.okg * S.palierDe(EXERCICES[id])) * 100) / 100) }));
  else if (d.oser) fixer(id, (o) => ({ series: Math.min(12, Math.max(1, o.series + +d.oser)) }));
  else if ('auto' in d) {
    const s = S.derniere();
    const p = S.proposition(EXERCICES[id], s.n);
    if (p) s.objectifs[id] = p; else delete s.objectifs[id];
    S.sauver(s); majObj(id);
  }
  else if (d.ouvre) ouvrir(d.ouvre);
  else if (d.kg) poser(S.poidsDepart(route().s, EXERCICES[vue.ouvert]) + d.kg * S.palierDe(EXERCICES[vue.ouvert]));
  else if (d.poids) poser(+d.poids);
  else if (d.ajoute) poser(Math.max(S.etat.barre, S.poidsDepart(route().s, EXERCICES[vue.ouvert])) + 2 * d.ajoute);
  else if (d.retire) poser(S.poidsDepart(route().s, EXERCICES[vue.ouvert]) - 2 * d.retire);
  else if ('valide' in d) valider();
  else if (d.enleve) enlever(+d.enleve);
  else if ('prochain' in d) {
    const { s, j } = route();
    const l = PAR_ID[j].exercices;
    const i = l.findIndex((e) => e.id === vue.ouvert);
    const n = [...l.slice(i + 1), ...l.slice(0, i)].find((e) => S.seriesDe(s, EXERCICES[e.id]).length < visees(s, e));
    if (n) { ouvrir(n.id); document.querySelector(`#${n.id}>button`).focus({ preventScroll: true }); }
  }
  else if ('termine' in d) terminer();
  else if ('continuer' in d) { vue.confirme = false; const { s, j } = route(); app.querySelector('.fin').innerHTML = bas(s, j); }
  else if ('export' in d) exporter();
  else if ('demande' in d) { vue.efface = true; dessiner(); app.querySelector('[data-garde]').focus(); }
  else if ('garde' in d) { vue.efface = false; dessiner(); }
  else if ('efface' in d) { S.effacer(); Object.assign(vue, { efface: false, objectifs: null, fete: null }); location.hash = 'semaine'; toast('Données supprimées. Retour à la semaine 1.'); }
});
app.addEventListener('change', async (ev) => {
  const t = ev.target;
  if ('saisie' in t.dataset) { const kg = lire(t.value); if (kg != null) poser(kg); else t.value = fmt(S.poidsDepart(route().s, EXERCICES[vue.ouvert])); }
  else if (t.id === 'okg') { const kg = lire(t.value); if (kg != null) fixer(vue.edite, () => ({ kg })); else majObj(vue.edite); }
  else if (t.id === 'palier') { const id = vue.edite; S.etat.paliers[id] = +t.value; S.sauverReglages(); S.recalculer(EXERCICES[id], S.derniere().n); majObj(id); }
  else if (t.id === 'barre') { S.etat.barre = +t.value; S.sauverReglages(); majExo(vue.ouvert); }
  else if (t.id === 'fichier' && t.files[0]) {
    try { S.importer(await t.files[0].text()); vue.fete = null; location.hash = 'semaine'; toast(`Import réussi : ${pl(S.etat.semaines.length, 'semaine')}.`); }
    catch { t.value = ''; toast('Ce fichier ne vient pas de Palier. Choisis un export .json de l’app.'); }
  }
});
app.addEventListener('focusin', (ev) => { if ('saisie' in ev.target.dataset || ev.target.id === 'okg') ev.target.select(); });
app.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.matches('input')) ev.target.blur();
  if (ev.target.matches('[role=tab]') && /Arrow(Left|Right)/.test(ev.key)) {
    const l = [...app.querySelectorAll('[role=tab]')];
    l[(l.indexOf(ev.target) + (ev.key === 'ArrowRight' ? 1 : 4)) % 5].click();
  }
});
addEventListener('hashchange', dessiner);
document.addEventListener('visibilitychange', async () => { if (!document.hidden && await S.rafraichir() && !app.contains(document.activeElement?.closest('input'))) dessiner(); });

await S.charger(toast);
dessiner();
if ('serviceWorker' in navigator && self === top && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
