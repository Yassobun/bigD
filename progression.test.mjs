import test from 'node:test';
import assert from 'node:assert/strict';
import { proposer } from '../js/progression.js';
import { SEANCES, EXERCICES } from '../js/programme.js';

const bench = { series: 4, palier: 2.5, materiel: 'barre' };
const o = (kg, series = 4) => ({ kg, series });
const va = (p, kg, series, sens) => assert.deepEqual([p.kg, p.series, p.sens], [kg, series, sens]);

test('aucune donnée : aucune proposition', () => {
  assert.equal(proposer(bench, []), null);
  assert.equal(proposer(bench, [{ series: [], objectif: null }]), null);
});
test('toutes les séries faites : un palier de plus', () => {
  va(proposer(bench, [{ series: [60, 60, 60, 60], objectif: null }]), 62.5, 4, 'hausse');
});
test('série manquante : même charge', () => {
  va(proposer(bench, [{ series: [60, 60, 60], objectif: o(60) }]), 60, 4, 'egal');
});
test('dernière série allégée : la charge ne monte pas et ne baisse pas', () => {
  va(proposer(bench, [{ series: [60, 60, 60, 50], objectif: null }]), 60, 4, 'egal');
  va(proposer(bench, [{ series: [60, 60, 60, 50], objectif: o(60) }]), 60, 4, 'egal');
});
test('objectif dépassé : on part de la charge vraiment tenue', () => {
  va(proposer(bench, [{ series: [65, 65, 65, 65], objectif: o(60) }]), 67.5, 4, 'hausse');
});
test('tout fait plus léger que l’objectif : on part de la charge faite', () => {
  va(proposer(bench, [{ series: [50, 50, 50, 50], objectif: o(60) }]), 52.5, 4, 'hausse');
});
test('exercice sauté : même objectif, ou dernière donnée connue', () => {
  va(proposer(bench, [{ series: [], objectif: o(60) }]), 60, 4, 'egal');
  va(proposer(bench, [{ series: [60, 60, 60, 60], objectif: null }, { series: [], objectif: null }]), 62.5, 4, 'hausse');
});
test('trois semaines bloqué : environ 10 % de moins', () => {
  const s = { series: [80, 80, 80], objectif: o(80) };
  va(proposer(bench, [s, s]), 80, 4, 'egal');
  va(proposer(bench, [s, s, s]), 70, 4, 'baisse');
});
test('sans charge : on ajoute une série, avec un plafond', () => {
  const g = { series: 4, palier: 0, materiel: 'series' };
  va(proposer(g, [{ series: [0, 0, 0, 0], objectif: null }]), 0, 5, 'hausse');
  va(proposer(g, [{ series: [0, 0, 0, 0, 0, 0], objectif: o(0, 6) }]), 0, 6, 'egal');
});
test('poids du corps : le lest démarre quand tout passe', () => {
  va(proposer({ series: 3, palier: 2.5, materiel: 'corps' }, [{ series: [0, 0, 0], objectif: null }]), 2.5, 3, 'hausse');
});
test('programme : 5 séances, 31 exercices, ids uniques', () => {
  assert.equal(SEANCES.length, 5);
  assert.equal(SEANCES.flatMap((s) => s.exercices).length, 31);
  assert.equal(Object.keys(EXERCICES).length, 31);
});
