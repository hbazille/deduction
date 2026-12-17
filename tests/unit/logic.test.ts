import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEngine } from '../helpers/engine.ts';

const ND = loadEngine();
const { logic: L } = ND;
/** Assertion nommée : le message dit ce qui est attendu. */
const check = (name: string, cond: unknown) => assert.ok(cond, name);

test('lecture et affichage des formules', () => {
  const rt = (s: string, exp?: string) => {
    const out = L.show(L.parse(s));
    check(`show(${s}) = ${out}`, out === exp);
  };
  rt('A & B -> C', '(A ∧ B) → C');
  rt('A -> B -> C', 'A → B → C');
  rt('A & B & C', 'A ∧ B ∧ C');
  rt('forall x. P(x) & Q(x)', '∀x (P(x) ∧ Q(x))');
  rt('forall x P(x) -> Q', '∀x P(x) → Q');
  rt('~(A | B)', '¬(A ∨ B)');
  rt('exists x forall y R(x, f(y))', '∃x ∀y R(x,f(y))');
  rt('forall x R(x, y)', '∀x R(x,y)');
  // équivalence : connecteur le plus faible ; imbriquée, elle est toujours parenthésée
  rt('A <-> B', 'A ↔ B');
  rt('A <=> B -> C', 'A ↔ (B → C)');
  rt('A -> B <-> C & D', '(A → B) ↔ (C ∧ D)');
  rt('A ↔ B ↔ C', 'A ↔ (B ↔ C)');
  rt('(A <-> B) <-> C', '(A ↔ B) ↔ C');
  rt('forall x. P(x) <-> Q(x)', '∀x (P(x) ↔ Q(x))');
  check('↔ ≠ →', !L.equal(L.parse('A <-> B'), L.parse('A -> B')));
  // renommage à l'affichage quand le nom lié est déjà pris
  check('affichage x1', L.show(L.subst(L.parse('forall x R(x, z)'), 'z', L.Name('x'))) === '∀x1 R(x1,x)');
  check('alpha', L.equal(L.parse('∀x P(x)'), L.parse('∀y P(y)')));
  // unification
});

test('unification : métavariables, lieurs, pas de capture', () => {
  const U = new L.Unifier();
  const f = L.And(L.FMeta('b1.φ'), L.FMeta('b1.ψ'));
  check('unif ∧', U.unify(f, L.parse('A & (B | C)')) && L.show(U.full(L.FMeta('b1.ψ'))) === 'B ∨ C');
  check('unif échec', !U.unify(L.FMeta('b1.φ'), L.parse('B')));
  const V = new L.Unifier();
  const g = L.parse('forall y R(x, y)');
  const h = L.subst(g, 'x', L.TMeta('b2.t'));
  check('unif sous lieur', V.unify(h, L.parse('forall z R(a, z)')) && L.show(V.full(h)) === '∀y R(a,y)');
  const W = new L.Unifier();
  const k = L.Quant('all', '#900', 'y', L.Atom('R', [L.TMeta('b3.t'), L.Name('#900')]));
  check('pas de capture', !W.unify(k, L.parse('forall y R(y, y)')));
});
