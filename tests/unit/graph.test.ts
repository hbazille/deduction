import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEngine } from '../helpers/engine.ts';

const ND = loadEngine();
const { logic: L, Graph } = ND;
/** Assertion nommée : le message dit ce qui est attendu. */
const check = (name: string, cond: unknown, detail?: unknown) =>
  assert.ok(cond, detail === undefined ? name : `${name} : ${JSON.stringify(detail)}`);

test('techniques avancées : ¬∀ et ¬∃ propagent dans les deux sens', () => {
  const both = (rule: string, inF: string, outF: string) => {
    // de l'entrée vers la sortie
    const g1 = Graph.fromStrings([inF], outF);
    const a = g1.addBox(rule, 0, 0).id;
    g1.connect({ box: g1.order[0], port: 'out' }, { box: a, port: 'in0' });
    const s1 = g1.solve();
    check(rule + " : sortie déduite de l'entrée", L.show(s1.U.full(s1.P[a].out)) === outF);
    // de la sortie vers l'entrée
    const g2 = Graph.fromStrings([], outF);
    const b = g2.addBox(rule, 0, 0).id;
    g2.connect({ box: b, port: 'out' }, { box: g2.goalId, port: 'in0' });
    const s2 = g2.solve();
    check(rule + ' : entrée déduite de la sortie', L.show(s2.U.full(s2.P[b].in0)) === inF);
  };
  both('notAllE', '¬∀x P(x)', '∃x ¬P(x)');
  both('notExE', '¬∃x (P(x) ∧ Q(x))', '∀x ¬(P(x) ∧ Q(x))');
  both('contrap', 'A → (B ∧ C)', '¬(B ∧ C) → ¬A');
  both('iffE', 'A ↔ (B ∨ C)', '(A → (B ∨ C)) ∧ ((B ∨ C) → A)');
  const g = Graph.fromStrings(['A ∧ B'], 'A');
  const a = g.addBox('notAllE', 0, 0).id;
  const r = g.connect({ box: g.order[0], port: 'out' }, { box: a, port: 'in0' });
  const se = g.solve();
  check("¬∀ refuse une entrée qui n'est pas « non pour tout »", !r.ok || !!se.errors.box[a]);
});

test('entrées non reliées : toutes les boîtes, « À montrer » comprise', () => {
  const g = Graph.fromStrings(['A'], 'A ∧ A');
  const i = g.addBox('andI', 0, 0).id;
  g.addBox('impI', 0, 0); // hors de la preuve : compte aussi
  g.connect({ box: g.order[0], port: 'out' }, { box: i, port: 'in0' });
  const keys = g.unlinkedInputs().map((m) => g.boxes[m.box].rule + '/' + m.port);
  check('entrées libres', JSON.stringify(keys.sort()) === JSON.stringify(['andI/in1', 'goal/in0', 'impI/r0in']), keys);
});

test('équivalence : double implication, puis les deux implications', () => {
  // ↔I : A → B et B → A donnent A ↔ B
  const g = Graph.fromStrings(['A → B', 'B → A'], 'A ↔ B');
  const i = g.addBox('iffI', 0, 0).id;
  g.connect({ box: g.order[0], port: 'out' }, { box: i, port: 'in0' });
  g.connect({ box: g.order[1], port: 'out' }, { box: i, port: 'in1' });
  g.connect({ box: i, port: 'out' }, { box: g.goalId, port: 'in0' });
  check('↔I : preuve complète', g.status().complete);
  // ↔E : de A ↔ B, on obtient B → A
  const h = Graph.fromStrings(['A ↔ B'], 'B → A');
  const e = h.addBox('iffE', 0, 0).id,
    r = h.addBox('andE2', 0, 0).id;
  h.connect({ box: h.order[0], port: 'out' }, { box: e, port: 'in0' });
  h.connect({ box: e, port: 'out' }, { box: r, port: 'in0' });
  h.connect({ box: r, port: 'out' }, { box: h.goalId, port: 'in0' });
  check('↔E : preuve complète', h.status().complete);
});

test("mode manuel : un fil ne transmet rien, il faut écrire la formule d'abord", () => {
  const lv = ND.levels.byId.andI;
  check('andI est en mode manuel', lv.manual === true && ND.levels.byId.impI.manual === false);
  const g = Graph.fromLevel(lv);
  const a = g.addBox('andI', 0, 0).id;
  const r = g.connect({ box: g.order[0], port: 'out' }, { box: a, port: 'in0' });
  check('mode manuel : fil refusé vers une formule non écrite (' + r.err + ')', !r.ok && r.err === 'e_manualOpen');
  g.pin(a, 'in0', L.parse('B'));
  const r2 = g.connect({ box: g.order[0], port: 'out' }, { box: a, port: 'in0' });
  check('mode manuel : fil refusé entre formules différentes', !r2.ok && r2.err === 'e_mismatch');
  check(
    'mode manuel : la boîte applique sa règle',
    g.pin(a, 'in1', L.parse('C')).ok && L.show(g.solve().U.full(g.solve().P[a].out)) === 'B ∧ C',
  );
  const h = Graph.fromStrings(['A', 'B'], 'A & B');
  const b = h.addBox('andI', 0, 0).id;
  check(
    'mode automatique (bac à sable) : le fil complète la boîte',
    h.connect({ box: h.order[0], port: 'out' }, { box: b, port: 'in0' }).ok,
  );
});

test('formule écrite à la main, incompatible avec des fils : lesquels retirer ?', () => {
  const g = Graph.fromStrings(['A', 'B'], 'A & B');
  const a = g.addBox('andI', 0, 0).id;
  g.connect({ box: g.order[0], port: 'out' }, { box: a, port: 'in0' }); // A → gauche
  g.connect({ box: g.order[1], port: 'out' }, { box: a, port: 'in1' }); // B → droite
  g.connect({ box: a, port: 'out' }, { box: g.goalId, port: 'in0' }); // A ∧ B → objectif
  const nW = g.wires.length;
  check('formule incompatible refusée', !g.pin(a, 'in0', L.parse('C')).ok);
  const bad = g.pinConflicts(a, 'in0', L.parse('C'));
  const w0 = g.wires.find((w) => w.to.box === a && w.to.port === 'in0')!.id,
    wOut = g.wires.find((w) => w.from.box === a)!.id;
  check(
    'fils en conflit : entrée gauche et sortie (' + JSON.stringify(bad) + ')',
    bad && bad.length === 2 && bad.includes(w0) && bad.includes(wOut),
  );
  check("graphe intact après l'essai", g.wires.length === nW && !g.boxes[a].pins.in0);
  check("formule contraire à la règle : aucun fil n'y peut rien", g.pinConflicts(a, 'out', L.parse('A | B')) === null);
});

test("portée : l'hypothèse d'un cadre ne sort pas du cadre", () => {
  const g = Graph.fromStrings([], '(A -> A) & A');
  const f = g.addBox('impI', 0, 0).id,
    a = g.addBox('andI', 0, 0).id;
  const r = g.connect({ box: f, port: 'r0h' }, { box: a, port: 'in1' });
  check('portée hypothèse', !r.ok && r.err === 'e_scope');
  const x = g.addBox('andE1', 0, 0);
  x.parent = f + ':0';
  const r2 = g.connect({ box: x.id, port: 'out' }, { box: a, port: 'in1' });
  check('portée sortie', !r2.ok && r2.err === 'e_scopeOut');
});

test('formules incompatibles', () => {
  const g = Graph.fromStrings(['A -> B'], 'B');
  const a = g.addBox('andE1', 0, 0).id;
  const r = g.connect({ box: g.order[0], port: 'out' }, { box: a, port: 'in0' });
  check('incompatible ' + r.err, !r.ok && r.err === 'e_mismatch');
});

test('cycle', () => {
  const g = Graph.fromStrings([], 'A');
  const a = g.addBox('andE1', 0, 0).id,
    b = g.addBox('andE1', 0, 0).id;
  g.connect({ box: a, port: 'out' }, { box: b, port: 'in0' });
  const r = g.connect({ box: b, port: 'out' }, { box: a, port: 'in0' });
  check('cycle', !r.ok && r.err === 'e_cycle');
});

test('solidité : ∀y ∃x R(x,y) ⊢ ∃x ∀y R(x,y) est bloqué par les variables propres', () => {
  const g = Graph.fromStrings(['forall y exists x R(x,y)'], 'exists x forall y R(x,y)');
  const P1 = g.order[0],
    G = g.goalId;
  const i = g.addBox('exI', 0, 0).id;
  const f = g.addBox('allI', 0, 0).id;
  const a = g.addBox('allE', 0, 0);
  a.parent = f + ':0';
  const e = g.addBox('exE', 0, 0);
  e.parent = f + ':0';
  const steps = [
    [i, 'out', G, 'in0'],
    [f, 'out', i, 'in0'],
    [P1, 'out', a.id, 'in0'],
    [a.id, 'out', e.id, 'in0'],
    [e.id, 'out', f, 'r0in'],
  ];
  steps.forEach(([fb, fp, tb, tp]) => {
    const r = g.connect({ box: fb, port: fp }, { box: tb, port: tp });
    check('préparation ' + fp + tp + ' ' + r.err, r.ok);
  });
  const r = g.connect({ box: e.id, port: 'r0h' }, { box: e.id, port: 'r0in' });
  check('variable propre ∃E (' + r.err + ')', !r.ok && r.err === 'e_eigen');
});

test('formule imposée', () => {
  const g = Graph.fromStrings(['P(a)'], 'exists x P(x)');
  const i = g.addBox('exI', 0, 0).id;
  check('épingle', g.pin(i, 'out', L.parse('exists z P(z)')).ok);
  check('épingle refusée', !g.pin(i, 'in0', L.parse('Q(a)')).ok);
});

test("preuve enregistrée : refusée si elle ne correspond pas à l'énoncé, ou abîmée", () => {
  const lv = ND.levels.byId.impE;
  const g = Graph.fromLevel(lv);
  const e = g.addBox('impE', 10, 20).id;
  g.pin(e, 'in0', L.parse('A -> B'));
  const saved = JSON.parse(JSON.stringify(g.serialize()));
  check('relue sur le même niveau', Graph.restore(Graph.fromLevel(lv), saved));
  check('formule imposée relue', L.show(Graph.restore(Graph.fromLevel(lv), saved)!.boxes[e].pins.in0) === 'A → B');
  check('refusée sur un autre énoncé', !Graph.restore(Graph.fromLevel(ND.levels.byId.hyp), saved));
  check(
    'refusée si une formule est illisible',
    !Graph.restore(Graph.fromLevel(lv), {
      ...saved,
      boxes: { ...saved.boxes, [e]: { ...saved.boxes[e], pins: { in0: '((' } } },
    }),
  );
  check(
    'refusée si une règle est inconnue',
    !Graph.restore(Graph.fromLevel(lv), {
      ...saved,
      boxes: { ...saved.boxes, [e]: { ...saved.boxes[e], rule: 'zzz' } },
    }),
  );
  check(
    'refusée si un fil vise une boîte absente',
    !Graph.restore(Graph.fromLevel(lv), {
      ...saved,
      wires: [{ id: 'w9', from: { box: 'b99', port: 'out' }, to: { box: e, port: 'in1' } }],
    }),
  );
  check('refusée si le format est inconnu', !Graph.restore(Graph.fromLevel(lv), { ...saved, v: 99 }));
});
