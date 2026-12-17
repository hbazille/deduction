// Une solution par niveau, écrite avec un petit langage de construction :
//   P(i)   i-ème hypothèse          G        boîte « à montrer »
//   B(règle, cadre?)  pose une boîte (dans le cadre donné : R(boîte, k) = k-ième zone)
//   c(boîte, port, boîte, port)     tire un fil      w(boîte, port, 'formule')  écrit une formule
//   S[i]   i-ème boîte posée d'avance par le niveau (setup)
// Ports : 'out' (sortie), 'in0', 'in1'… (entrées), 'r0h' (hypothèse de cadre), 'r0in' (entrée de cadre).
import assert from 'node:assert/strict';
import type { Kit, Solution } from './solve.ts';

const O = 'out';
/** Vérification d'une étape intermédiaire (tutoriels). */
const check = (name: string, cond: unknown) => assert.ok(cond, name);
/** Chaîne de n boîtes ∀E branchées à la suite à partir de src (dans le cadre frame) ; renvoie la dernière. */
const instantiate = (B: Kit['B'], c: Kit['c'], src: string, n: number, frame?: string): string => {
  let out = src;
  for (let k = 0; k < n; k++) {
    const a = B('allE', frame);
    c(out, O, a, 'in0');
    out = a;
  }
  return out;
};

export const SOLUTIONS: Record<string, Solution> = {
  hyp: ({ P, G, c }) => c(P(1), O, G, 'in0'),
  // chapitre 1, mode manuel : on écrit les formules (w) avant de relier (c)
  andI: ({ P, G, B, c, w }) => {
    const a = B('andI');
    w(a, 'in0', 'A');
    w(a, 'in1', 'B');
    c(P(1), O, a, 'in0');
    c(P(2), O, a, 'in1');
    c(a, O, G, 'in0');
  },
  andE: ({ P, G, B, c, w }) => {
    const e = B('andE2');
    w(e, 'in0', 'A & B');
    c(P(1), O, e, 'in0');
    c(e, O, G, 'in0');
  },
  andComm: ({ P, G, B, c, w }) => {
    const i = B('andI'),
      e2 = B('andE2'),
      e1 = B('andE1');
    w(i, 'out', 'B & A');
    w(e2, 'in0', 'A & B');
    w(e1, 'in0', 'A & B');
    c(P(1), O, e2, 'in0');
    c(P(1), O, e1, 'in0');
    c(e2, O, i, 'in0');
    c(e1, O, i, 'in1');
    c(i, O, G, 'in0');
  },
  impI: ({ G, B, c }) => {
    const f = B('impI');
    c(f, 'r0h', f, 'r0in');
    c(f, O, G, 'in0');
  },
  impE: ({ P, G, B, c }) => {
    const e = B('impE');
    c(P(1), O, e, 'in0');
    c(P(2), O, e, 'in1');
    c(e, O, G, 'in0');
  },
  syll: ({ P, G, B, R, c }) => {
    const f = B('impI'),
      e1 = B('impE', R(f)),
      e2 = B('impE', R(f));
    c(P(2), O, e1, 'in0');
    c(e2, O, e1, 'in1');
    c(P(1), O, e2, 'in0');
    c(f, 'r0h', e2, 'in1');
    c(e1, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  curry: ({ P, G, B, R, c }) => {
    const f1 = B('impI'),
      f2 = B('impI', R(f1)),
      e = B('impE', R(f2)),
      a = B('andI', R(f2));
    c(P(1), O, e, 'in0');
    c(f1, 'r0h', a, 'in0');
    c(f2, 'r0h', a, 'in1');
    c(a, O, e, 'in1');
    c(e, O, f2, 'r0in');
    c(f2, O, f1, 'r0in');
    c(f1, O, G, 'in0');
  },
  weak: ({ G, B, R, c }) => {
    const f1 = B('impI'),
      f2 = B('impI', R(f1));
    c(f1, 'r0h', f2, 'r0in');
    c(f2, O, f1, 'r0in');
    c(f1, O, G, 'in0');
  },
  orI: ({ P, G, B, c }) => {
    const o = B('orI2');
    c(P(1), O, o, 'in0');
    c(o, O, G, 'in0');
  },
  orE: ({ P, G, B, R, c }) => {
    const e = B('orE'),
      i2 = B('orI2', R(e, 0)),
      i1 = B('orI1', R(e, 1));
    c(P(1), O, e, 'in0');
    c(e, 'r0h', i2, 'in0');
    c(i2, O, e, 'r0in');
    c(e, 'r1h', i1, 'in0');
    c(i1, O, e, 'r1in');
    c(e, O, G, 'in0');
  },
  orDist: ({ P, G, B, R, c }) => {
    const e = B('orE'),
      s = B('andE2');
    c(P(1), O, s, 'in0');
    c(s, O, e, 'in0');
    (
      [
        ['orI1', 0],
        ['orI2', 1],
      ] as const
    ).forEach(([oi, k]) => {
      const a = B('andI', R(e, k)),
        l = B('andE1', R(e, k)),
        o = B(oi, R(e, k));
      c(P(1), O, l, 'in0');
      c(l, O, a, 'in0');
      c(e, 'r' + k + 'h', a, 'in1');
      c(a, O, o, 'in0');
      c(o, O, e, 'r' + k + 'in');
    });
    c(e, O, G, 'in0');
  },
  notI: ({ P, G, B, R, c }) => {
    const n = B('notI'),
      ne = B('notE', R(n));
    c(n, 'r0h', ne, 'in0');
    c(P(1), O, ne, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, G, 'in0');
  },
  contra: ({ P, G, B, R, c }) => {
    const f = B('impI'),
      n = B('notI', R(f)),
      ne = B('notE', R(n)),
      ie = B('impE', R(n));
    c(f, 'r0h', ne, 'in0');
    c(ie, O, ne, 'in1');
    c(P(1), O, ie, 'in0');
    c(n, 'r0h', ie, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  exfalso: ({ P, G, B, c }) => {
    const b = B('botE'),
      ne = B('notE');
    c(P(2), O, ne, 'in0');
    c(P(1), O, ne, 'in1');
    c(ne, O, b, 'in0');
    c(b, O, G, 'in0');
  },
  deMorgan: ({ P, G, B, R, c }) => {
    const a = B('andI');
    [
      ['orI1', 'in0'],
      ['orI2', 'in1'],
    ].forEach(([oi, slot]) => {
      const n = B('notI'),
        ne = B('notE', R(n)),
        o = B(oi, R(n));
      c(P(1), O, ne, 'in0');
      c(o, O, ne, 'in1');
      c(n, 'r0h', o, 'in0');
      c(ne, O, n, 'r0in');
      c(n, O, a, slot);
    });
    c(a, O, G, 'in0');
  },
  absurd: ({ P, G, B, R, c }) => {
    const n = B('notI'),
      d = B('notNotE'),
      e1 = B('impE', R(n)),
      e2 = B('impE', R(n)),
      ne = B('notE', R(n));
    c(P(1), O, e1, 'in0');
    c(n, 'r0h', e1, 'in1');
    c(P(2), O, e2, 'in0');
    c(n, 'r0h', e2, 'in1');
    c(e2, O, ne, 'in0');
    c(e1, O, ne, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, d, 'in0');
    c(d, O, G, 'in0');
  },
  dne: ({ P, G, B, c }) => {
    const d = B('notNotE');
    c(P(1), O, d, 'in0');
    c(d, O, G, 'in0');
  },
  tnd: ({ G, B, R, c }) => {
    const r = B('notI'),
      rd = B('notNotE'),
      ne = B('notE', R(r)),
      o2 = B('orI2', R(r)),
      n = B('notI', R(r)),
      ne2 = B('notE', R(n)),
      o1 = B('orI1', R(n));
    c(r, 'r0h', ne, 'in0');
    c(o2, O, ne, 'in1');
    c(n, O, o2, 'in0');
    c(r, 'r0h', ne2, 'in0');
    c(o1, O, ne2, 'in1');
    c(n, 'r0h', o1, 'in0');
    c(ne2, O, n, 'r0in');
    c(ne, O, r, 'r0in');
    c(rd, O, G, 'in0');
    c(r, O, rd, 'in0');
  },
  allE: ({ P, G, B, c }) => {
    const e = B('allE');
    c(P(1), O, e, 'in0');
    c(e, O, G, 'in0');
  },
  socrates: ({ P, G, B, c }) => {
    const ie = B('impE'),
      ae = B('allE');
    c(P(1), O, ae, 'in0');
    c(ae, O, ie, 'in0');
    c(P(2), O, ie, 'in1');
    c(ie, O, G, 'in0');
  },
  allI: ({ P, G, B, R, c }) => {
    const f = B('allI'),
      e1 = B('andE1', R(f)),
      ae = B('allE', R(f));
    c(P(1), O, ae, 'in0');
    c(ae, O, e1, 'in0');
    c(e1, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  allSwap: ({ P, G, B, R, c }) => {
    const f1 = B('allI'),
      f2 = B('allI', R(f1)),
      a1 = B('allE', R(f2)),
      a2 = B('allE', R(f2));
    c(P(1), O, a2, 'in0');
    c(a2, O, a1, 'in0');
    c(a1, O, f2, 'r0in');
    c(f2, O, f1, 'r0in');
    c(f1, O, G, 'in0');
  },
  exI: ({ P, G, B, c }) => {
    const e = B('exI');
    c(P(1), O, e, 'in0');
    c(e, O, G, 'in0');
  },
  exE: ({ P, G, B, R, c }) => {
    const e = B('exE'),
      i = B('exI', R(e)),
      a = B('andE1', R(e));
    c(P(1), O, e, 'in0');
    c(e, 'r0h', a, 'in0');
    c(a, O, i, 'in0');
    c(i, O, e, 'r0in');
    c(e, O, G, 'in0');
  },
  allEx: ({ P, G, B, c }) => {
    const i = B('exI'),
      a = B('allE');
    c(P(1), O, a, 'in0');
    c(a, O, i, 'in0');
    c(i, O, G, 'in0');
  },
  notEx: ({ P, G, B, R, c }) => {
    const f = B('allI'),
      n = B('notI', R(f)),
      ne = B('notE', R(n)),
      i = B('exI', R(n));
    c(P(1), O, ne, 'in0');
    c(i, O, ne, 'in1');
    c(n, 'r0h', i, 'in0');
    c(ne, O, n, 'r0in');
    c(n, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  exAll: ({ P, G, B, R, c }) => {
    const f = B('allI'),
      e = B('exE', R(f)),
      i = B('exI', R(e)),
      a = B('allE', R(e));
    c(P(1), O, e, 'in0');
    c(e, 'r0h', a, 'in0');
    c(a, O, i, 'in0');
    c(i, O, e, 'r0in');
    c(e, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  notAll: ({ P, G, B, R, c }) => {
    const r = B('notI'),
      rd = B('notNotE'),
      ne = B('notE', R(r)),
      f = B('allI', R(r)),
      r2 = B('notI', R(f)),
      r2d = B('notNotE', R(f)),
      ne2 = B('notE', R(r2)),
      i = B('exI', R(r2));
    c(P(1), O, ne, 'in0');
    c(f, O, ne, 'in1');
    c(r, 'r0h', ne2, 'in0');
    c(i, O, ne2, 'in1');
    c(r2, 'r0h', i, 'in0');
    c(ne2, O, r2, 'r0in');
    c(r2d, O, f, 'r0in');
    c(ne, O, r, 'r0in');
    c(rd, O, G, 'in0');
    c(r, O, rd, 'in0');
    c(r2, O, r2d, 'in0');
  },
  // --- tutoriels (canevas préparé)
  unplug: ({ g, L, P, G, S, c, w }) => {
    const r = g.connect({ box: S[0], port: O }, { box: G, port: 'in0' });
    check('tutoriel débrancher : fil refusé', !r.ok && r.err === 'e_mismatch');
    check('tutoriel débrancher : 2 fils préparés', g.wires.length === 2);
    check('tutoriel débrancher : formule bloquée tant que le fil est branché', !g.pin(S[0], 'in0', L.parse('A')).ok);
    g.wires.slice().forEach((x) => g.disconnect(x.id));
    w(S[0], 'in0', 'A');
    w(S[0], 'in1', 'B');
    c(P(1), O, S[0], 'in0');
    c(P(2), O, S[0], 'in1');
    c(S[0], O, G, 'in0');
  },
  frameIn: ({ g, P, S, c }) => {
    const r = g.connect({ box: S[0], port: 'r0h' }, { box: S[1], port: 'in0' });
    check('tutoriel cadre : hypothèse refusée hors du cadre', !r.ok && r.err === 'e_scope');
    g.boxes[S[1]].parent = S[0] + ':0';
    c(S[0], 'r0h', S[1], 'in0');
    c(P(1), O, S[1], 'in1');
    c(S[1], O, S[0], 'r0in');
  },
  group: ({ g, S, c }) => {
    g.boxes[S[1]].parent = S[0] + ':0'; // seulement la boîte du haut
    const w = g.wires.find((x) => x.from.box === S[1] && x.to.box === S[2]);
    check('tutoriel groupe : fil rouge', !!w && !!g.solve().errors.wire[w.id]);
    g.boxes[S[2]].parent = S[0] + ':0';
    c(S[0], 'r0h', S[1], 'in0');
    c(S[2], O, S[0], 'r0in');
  },
  // --- entraînement
  andAssoc: ({ P, G, B, c, w }) => {
    const e1 = B('andE1'),
      a = B('andE1'),
      b = B('andE2'),
      cc = B('andE2'),
      i2 = B('andI'),
      i1 = B('andI');
    w(e1, 'in0', '(A & B) & C');
    w(cc, 'in0', '(A & B) & C');
    w(a, 'in0', 'A & B');
    w(b, 'in0', 'A & B');
    w(i2, 'out', 'B & C');
    w(i1, 'out', 'A & (B & C)');
    c(P(1), O, e1, 'in0');
    c(e1, O, a, 'in0');
    c(e1, O, b, 'in0');
    c(P(1), O, cc, 'in0');
    c(b, O, i2, 'in0');
    c(cc, O, i2, 'in1');
    c(a, O, i1, 'in0');
    c(i2, O, i1, 'in1');
    c(i1, O, G, 'in0');
  },
  swap: ({ P, G, B, R, c }) => {
    const f1 = B('impI'),
      f2 = B('impI', R(f1)),
      e1 = B('impE', R(f2)),
      e2 = B('impE', R(f2));
    c(P(1), O, e1, 'in0');
    c(f2, 'r0h', e1, 'in1');
    c(e1, O, e2, 'in0');
    c(f1, 'r0h', e2, 'in1');
    c(e2, O, f2, 'r0in');
    c(f2, O, f1, 'r0in');
    c(f1, O, G, 'in0');
  },
  impAnd: ({ P, G, B, R, c }) => {
    const f = B('impI'),
      a = B('andI', R(f)),
      e1 = B('impE', R(f)),
      e2 = B('impE', R(f));
    c(P(1), O, e1, 'in0');
    c(f, 'r0h', e1, 'in1');
    c(P(2), O, e2, 'in0');
    c(f, 'r0h', e2, 'in1');
    c(e1, O, a, 'in0');
    c(e2, O, a, 'in1');
    c(a, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  cases: ({ P, G, B, R, c }) => {
    const e = B('orE'),
      x = B('impE', R(e, 0)),
      y = B('impE', R(e, 1));
    c(P(1), O, e, 'in0');
    c(P(2), O, x, 'in0');
    c(e, 'r0h', x, 'in1');
    c(x, O, e, 'r0in');
    c(P(3), O, y, 'in0');
    c(e, 'r1h', y, 'in1');
    c(y, O, e, 'r1in');
    c(e, O, G, 'in0');
  },
  orAssoc: ({ P, G, B, R, c }) => {
    const e = B('orE'),
      e2 = B('orE', R(e, 0));
    const o = B('orI1', R(e2, 0)),
      o2 = B('orI1', R(e2, 1)),
      o3 = B('orI2', R(e2, 1)),
      o4 = B('orI2', R(e, 1)),
      o5 = B('orI2', R(e, 1));
    c(P(1), O, e, 'in0');
    c(e, 'r0h', e2, 'in0');
    c(e2, 'r0h', o, 'in0');
    c(o, O, e2, 'r0in');
    c(e2, 'r1h', o2, 'in0');
    c(o2, O, o3, 'in0');
    c(o3, O, e2, 'r1in');
    c(e2, O, e, 'r0in');
    c(e, 'r1h', o4, 'in0');
    c(o4, O, o5, 'in0');
    c(o5, O, e, 'r1in');
    c(e, O, G, 'in0');
  },
  tollens: ({ P, G, B, R, c }) => {
    const n = B('notI'),
      ne = B('notE', R(n)),
      ie = B('impE', R(n));
    c(P(2), O, ne, 'in0');
    c(ie, O, ne, 'in1');
    c(P(1), O, ie, 'in0');
    c(n, 'r0h', ie, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, G, 'in0');
  },
  nonContra: ({ G, B, R, c }) => {
    const n = B('notI'),
      ne = B('notE', R(n)),
      a2 = B('andE2', R(n)),
      a1 = B('andE1', R(n));
    c(n, 'r0h', a2, 'in0');
    c(n, 'r0h', a1, 'in0');
    c(a2, O, ne, 'in0');
    c(a1, O, ne, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, G, 'in0');
  },
  deMorgan2: ({ P, G, B, R, c }) => {
    const n = B('notI'),
      e = B('orE', R(n));
    const ne = B('notE', R(e, 0)),
      a1 = B('andE1', R(e, 0)),
      ne2 = B('notE', R(e, 1)),
      a2 = B('andE2', R(e, 1));
    c(P(1), O, e, 'in0');
    c(e, 'r0h', ne, 'in0');
    c(n, 'r0h', a1, 'in0');
    c(a1, O, ne, 'in1');
    c(ne, O, e, 'r0in');
    c(e, 'r1h', ne2, 'in0');
    c(n, 'r0h', a2, 'in0');
    c(a2, O, ne2, 'in1');
    c(ne2, O, e, 'r1in');
    c(e, O, n, 'r0in');
    c(n, O, G, 'in0');
  },
  peirce: ({ G, B, R, c }) => {
    const f = B('impI'),
      r = B('notI', R(f)),
      rd = B('notNotE', R(f)),
      ne = B('notE', R(r)),
      ie = B('impE', R(r)),
      g2 = B('impI', R(r)),
      b = B('botE', R(g2)),
      ne2 = B('notE', R(g2));
    c(r, 'r0h', ne2, 'in0');
    c(g2, 'r0h', ne2, 'in1');
    c(ne2, O, b, 'in0');
    c(b, O, g2, 'r0in');
    c(f, 'r0h', ie, 'in0');
    c(g2, O, ie, 'in1');
    c(r, 'r0h', ne, 'in0');
    c(ie, O, ne, 'in1');
    c(ne, O, r, 'r0in');
    c(rd, O, f, 'r0in');
    c(f, O, G, 'in0');
    c(r, O, rd, 'in0');
  },
  allImp: ({ P, G, B, R, c }) => {
    const f = B('allI'),
      e = B('impE', R(f)),
      a1 = B('allE', R(f)),
      a2 = B('allE', R(f));
    c(P(1), O, a1, 'in0');
    c(P(2), O, a2, 'in0');
    c(a1, O, e, 'in0');
    c(a2, O, e, 'in1');
    c(e, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  allAnd: ({ P, G, B, R, c }) => {
    const i = B('andI');
    [
      ['andE1', 'in0'],
      ['andE2', 'in1'],
    ].forEach(([el, slot]) => {
      const f = B('allI'),
        e = B(el, R(f)),
        a = B('allE', R(f));
      c(P(1), O, a, 'in0');
      c(a, O, e, 'in0');
      c(e, O, f, 'r0in');
      c(f, O, i, slot);
    });
    c(i, O, G, 'in0');
  },
  exImp: ({ P, G, B, R, c }) => {
    const e = B('exE'),
      x = B('exI', R(e)),
      ie = B('impE', R(e)),
      a = B('allE', R(e));
    c(P(1), O, e, 'in0');
    c(e, O, G, 'in0');
    c(x, O, e, 'r0in');
    c(P(2), O, a, 'in0');
    c(a, O, ie, 'in0');
    c(e, 'r0h', ie, 'in1');
    c(ie, O, x, 'in0');
  },
  barber: ({ G, B, R, c }) => {
    // supposer le barbier, le nommer, appliquer sa propriété à lui-même
    const n = B('notI'),
      e = B('exE', R(n)),
      a = B('allE', R(e)),
      ie = B('iffE', R(e)),
      l = B('andE1', R(e)),
      r = B('andE2', R(e));
    c(n, O, G, 'in0');
    c(n, 'r0h', e, 'in0');
    c(e, O, n, 'r0in');
    c(e, 'r0h', a, 'in0');
    c(a, O, ie, 'in0');
    c(ie, O, l, 'in0');
    c(ie, O, r, 'in0');
    // il ne se rase pas…
    const m = B('notI', R(e)),
      i1 = B('impE', R(m)),
      x1 = B('notE', R(m));
    c(l, O, i1, 'in0');
    c(m, 'r0h', i1, 'in1');
    c(i1, O, x1, 'in0');
    c(m, 'r0h', x1, 'in1');
    c(x1, O, m, 'r0in');
    // … donc il se rase : contradiction
    const i2 = B('impE', R(e)),
      x2 = B('notE', R(e));
    c(r, O, i2, 'in0');
    c(m, O, i2, 'in1');
    c(m, O, x2, 'in0');
    c(i2, O, x2, 'in1');
    c(x2, O, e, 'r0in');
  },
  unicorns: ({ P, G, B, R, c }) => {
    const a = B('andI');
    c(a, O, G, 'in0');
    // chaque « pour tout » : une licorne y contredirait l'hypothèse, d'où n'importe quoi
    ['in0', 'in1'].forEach((side) => {
      const u = B('allI'),
        i = B('impI', R(u)),
        e = B('exI', R(i)),
        n = B('notE', R(i)),
        b = B('botE', R(i));
      c(u, O, a, side);
      c(i, O, u, 'r0in');
      c(i, 'r0h', e, 'in0');
      c(P(1), O, n, 'in0');
      c(e, O, n, 'in1');
      c(n, O, b, 'in0');
      c(b, O, i, 'r0in');
    });
  },
  symTrans: ({ P, G, B, R, c }) => {
    // x est relié à un certain b ; par symétrie b l'est à x ; par transitivité, x l'est à x
    const u = B('allI'),
      a3 = B('allE', R(u)),
      e = B('exE', R(u)),
      s1 = B('allE', R(e)),
      s2 = B('allE', R(e)),
      is = B('impE', R(e)),
      t1 = B('allE', R(e)),
      t2 = B('allE', R(e)),
      t3 = B('allE', R(e)),
      ai = B('andI', R(e)),
      it = B('impE', R(e));
    c(P(3), O, a3, 'in0');
    c(a3, O, e, 'in0');
    c(P(1), O, s1, 'in0');
    c(s1, O, s2, 'in0');
    c(s2, O, is, 'in0');
    c(e, 'r0h', is, 'in1');
    c(P(2), O, t1, 'in0');
    c(t1, O, t2, 'in0');
    c(t2, O, t3, 'in0');
    c(e, 'r0h', ai, 'in0');
    c(is, O, ai, 'in1');
    c(t3, O, it, 'in0');
    c(ai, O, it, 'in1');
    c(it, O, e, 'r0in');
    c(e, O, u, 'r0in');
    c(u, O, G, 'in0');
  },
  lovers: ({ P, G, B, R, c }) => {
    // a aime quelqu'un, donc y aime a ; y aime donc quelqu'un, donc x aime y
    const u1 = B('allI'),
      u2 = B('allI', R(u1)),
      x1 = B('exI', R(u2)),
      a1 = B('allE', R(u2)),
      a2 = B('allE', R(u2)),
      i1 = B('impE', R(u2)),
      x2 = B('exI', R(u2)),
      b1 = B('allE', R(u2)),
      b2 = B('allE', R(u2)),
      i2 = B('impE', R(u2));
    c(P(2), O, x1, 'in0');
    c(P(1), O, a1, 'in0');
    c(a1, O, a2, 'in0');
    c(a2, O, i1, 'in0');
    c(x1, O, i1, 'in1');
    c(i1, O, x2, 'in0');
    c(P(1), O, b1, 'in0');
    c(b1, O, b2, 'in0');
    c(b2, O, i2, 'in0');
    c(x2, O, i2, 'in1');
    c(i2, O, u2, 'r0in');
    c(u2, O, u1, 'r0in');
    c(u1, O, G, 'in0');
  },
  doubleEdge: ({ P, G, B, R, c }) => {
    // supposer ¬I(x) rend vraie G(x) → ¬I(x), d'où F(x) et H(x), puis une contradiction
    const u = B('allI'),
      d = B('notNotE', R(u)),
      n = B('notI', R(u)),
      f = B('impI', R(n)),
      a2 = B('allE', R(n)),
      e2 = B('impE', R(n)),
      fa = B('andE1', R(n)),
      ha = B('andE2', R(n)),
      o = B('orI1', R(n)),
      a1 = B('allE', R(n)),
      e1 = B('impE', R(n)),
      ne = B('notE', R(n));
    c(n, O, d, 'in0');
    c(d, O, u, 'r0in');
    c(u, O, G, 'in0');
    c(n, 'r0h', f, 'r0in');
    c(P(2), O, a2, 'in0');
    c(a2, O, e2, 'in0');
    c(f, O, e2, 'in1');
    c(e2, O, fa, 'in0');
    c(e2, O, ha, 'in0');
    c(fa, O, o, 'in0');
    c(P(1), O, a1, 'in0');
    c(a1, O, e1, 'in0');
    c(o, O, e1, 'in1');
    c(e1, O, ne, 'in0');
    c(ha, O, ne, 'in1');
    c(ne, O, n, 'r0in');
  },
  extraHyp: ({ P, G, B, R, c }) => {
    // la première hypothèse sert deux fois ; la deuxième est inutile
    const u = B('allI'),
      a1 = B('allE', R(u)),
      e1 = B('exE', R(u)),
      o1 = B('orI1', R(e1)),
      p1 = B('allE', R(e1)),
      p2 = B('allE', R(e1)),
      i1 = B('impE', R(e1)),
      a2 = B('allE', R(e1)),
      e2 = B('exE', R(e1)),
      o2 = B('orI1', R(e2)),
      q = B('allE', R(e2)),
      i2 = B('impE', R(e2)),
      x = B('exI', R(e2));
    c(P(1), O, a1, 'in0');
    c(a1, O, e1, 'in0');
    c(e1, 'r0h', o1, 'in0');
    c(P(3), O, p1, 'in0');
    c(p1, O, p2, 'in0');
    c(p2, O, i1, 'in0');
    c(o1, O, i1, 'in1');
    c(P(1), O, a2, 'in0');
    c(a2, O, e2, 'in0');
    c(e2, 'r0h', o2, 'in0');
    c(i1, O, q, 'in0');
    c(q, O, i2, 'in0');
    c(o2, O, i2, 'in1');
    c(i2, O, x, 'in0');
    c(x, O, e2, 'r0in');
    c(e2, O, e1, 'r0in');
    c(e1, O, u, 'r0in');
    c(u, O, G, 'in0');
  },
  // algèbres de Boole
  meetComm: ({ P, G, B, R, c }) => {
    const u1 = B('allI'),
      u2 = B('allI', R(u1)),
      inf = instantiate(B, c, P(1), 2, R(u2)),
      l = B('andE1', R(u2)),
      r = B('andE2', R(u2)),
      ai = B('andI', R(u2)),
      k = B('impE', R(u2));
    c(inf, O, l, 'in0');
    c(inf, O, r, 'in0');
    c(r, O, ai, 'in0');
    c(l, O, ai, 'in1');
    c(instantiate(B, c, P(2), 3, R(u2)), O, k, 'in0');
    c(ai, O, k, 'in1');
    c(k, O, u2, 'r0in');
    c(u2, O, u1, 'r0in');
    c(u1, O, G, 'in0');
  },
  meetMono: ({ P, G, B, R, c }) => {
    const u = B('allI'),
      inf = instantiate(B, c, P(1), 2, R(u)),
      l = B('andE1', R(u)),
      r = B('andE2', R(u)),
      a1 = B('andI', R(u)),
      t = B('impE', R(u)),
      a2 = B('andI', R(u)),
      k = B('impE', R(u));
    c(inf, O, l, 'in0');
    c(inf, O, r, 'in0');
    // m(a,z) ≤ a ≤ b
    c(l, O, a1, 'in0');
    c(P(4), O, a1, 'in1');
    c(instantiate(B, c, P(3), 3, R(u)), O, t, 'in0');
    c(a1, O, t, 'in1');
    // m(a,z) ≤ b et m(a,z) ≤ z, donc m(a,z) ≤ m(b,z)
    c(t, O, a2, 'in0');
    c(r, O, a2, 'in1');
    c(instantiate(B, c, P(2), 3, R(u)), O, k, 'in0');
    c(a2, O, k, 'in1');
    c(k, O, u, 'r0in');
    c(u, O, G, 'in0');
  },
  meetCompl: ({ P, G, B, c }) => {
    const inf = instantiate(B, c, P(1), 2),
      l = B('andE1'),
      r = B('andE2'),
      a1 = B('andI'),
      t1 = B('impE'),
      a2 = B('andI'),
      k = B('impE'),
      a3 = B('andI'),
      t2 = B('impE');
    c(inf, O, l, 'in0');
    c(inf, O, r, 'in0');
    // m(a,c(b)) ≤ a ≤ b
    c(l, O, a1, 'in0');
    c(P(5), O, a1, 'in1');
    c(instantiate(B, c, P(3), 3), O, t1, 'in0');
    c(a1, O, t1, 'in1');
    // m(a,c(b)) ≤ b et ≤ c(b), donc ≤ m(b,c(b))
    c(t1, O, a2, 'in0');
    c(r, O, a2, 'in1');
    c(instantiate(B, c, P(2), 3), O, k, 'in0');
    c(a2, O, k, 'in1');
    // m(b,c(b)) ≤ o
    c(k, O, a3, 'in0');
    c(instantiate(B, c, P(4), 1), O, a3, 'in1');
    c(instantiate(B, c, P(3), 3), O, t2, 'in0');
    c(a3, O, t2, 'in1');
    c(t2, O, G, 'in0');
  },
  epsInduction: ({ P, G, B, R, c }) => {
    // démontrer la condition de la récurrence : si aucun élément de x ne s'appartient, x non plus
    const ie = B('impE'),
      u = B('allI'),
      i = B('impI', R(u)),
      n = B('notI', R(i)),
      a = B('allE', R(n)),
      k = B('impE', R(n)),
      ne = B('notE', R(n));
    c(P(1), O, ie, 'in0');
    c(u, O, ie, 'in1');
    c(ie, O, G, 'in0');
    c(i, O, u, 'r0in');
    c(n, O, i, 'r0in');
    c(i, 'r0h', a, 'in0');
    c(a, O, k, 'in0');
    c(n, 'r0h', k, 'in1');
    c(k, O, ne, 'in0');
    c(n, 'r0h', ne, 'in1');
    c(ne, O, n, 'r0in');
  },
  powerSelf: ({ P, G, B, R, c }) => {
    // a est une partie de a (∀z (F(z,a) → F(z,a))), donc a appartient à l'ensemble de ses parties
    const u = B('allI'),
      a1 = B('allE', R(u)),
      e = B('exE', R(u)),
      inst = B('allE', R(e)),
      ie = B('iffE', R(e)),
      back = B('andE2', R(e)),
      g = B('allI', R(e)),
      i = B('impI', R(g)),
      k = B('impE', R(e)),
      x = B('exI', R(e));
    c(P(1), O, a1, 'in0');
    c(a1, O, e, 'in0');
    c(e, 'r0h', inst, 'in0');
    c(inst, O, ie, 'in0');
    c(ie, O, back, 'in0');
    c(i, 'r0h', i, 'r0in');
    c(i, O, g, 'r0in');
    c(back, O, k, 'in0');
    c(g, O, k, 'in1');
    c(k, O, x, 'in0');
    c(x, O, e, 'r0in');
    c(e, O, u, 'r0in');
    c(u, O, G, 'in0');
  },
  noUniversal: ({ P, G, B, R, c }) => {
    // un ensemble u qui contient tout ; v : ses éléments qui ne s'appartiennent pas ; v ∈ v ?
    const n = B('notI'),
      e1 = B('exE', R(n)),
      a = B('allE', R(e1)),
      e2 = B('exE', R(e1)),
      inst = B('allE', R(e2)),
      ie = B('iffE', R(e2)),
      c1 = B('andE1', R(e2)),
      c2 = B('andE2', R(e2)),
      m = B('notI', R(e2)),
      k1 = B('impE', R(m)),
      k2 = B('andE2', R(m)),
      ne1 = B('notE', R(m)),
      fu = B('allE', R(e2)),
      ai = B('andI', R(e2)),
      k3 = B('impE', R(e2)),
      ne2 = B('notE', R(e2));
    c(n, O, G, 'in0');
    c(n, 'r0h', e1, 'in0');
    c(e1, O, n, 'r0in');
    c(P(1), O, a, 'in0');
    c(a, O, e2, 'in0');
    c(e2, O, e1, 'r0in');
    c(e2, 'r0h', inst, 'in0');
    c(inst, O, ie, 'in0');
    c(ie, O, c1, 'in0');
    c(ie, O, c2, 'in0');
    c(c1, O, k1, 'in0');
    c(m, 'r0h', k1, 'in1');
    c(k1, O, k2, 'in0');
    c(k2, O, ne1, 'in0');
    c(m, 'r0h', ne1, 'in1');
    c(ne1, O, m, 'r0in');
    c(e1, 'r0h', fu, 'in0');
    c(fu, O, ai, 'in0');
    c(m, O, ai, 'in1');
    c(c2, O, k3, 'in0');
    c(ai, O, k3, 'in1');
    c(m, O, ne2, 'in0');
    c(k3, O, ne2, 'in1');
    c(ne2, O, e2, 'r0in');
  },
  omnipotence: ({ P, G, B, R, c }) => {
    // nommer l'être omnipotent, puis confronter « il peut soulever » et « il ne peut pas »
    const e = B('exE'),
      a = B('allE', R(e)),
      i = B('impE', R(e)),
      pc = B('andE1', R(e)),
      p = B('andE1', R(e)),
      ns = B('andE2', R(e)),
      s = B('andE2', R(e)),
      n = B('notE', R(e));
    c(P(2), O, e, 'in0');
    c(e, 'r0h', pc, 'in0');
    c(pc, O, p, 'in0');
    c(e, 'r0h', ns, 'in0');
    c(P(1), O, a, 'in0');
    c(a, O, i, 'in0');
    c(p, O, i, 'in1');
    c(i, O, s, 'in0');
    c(ns, O, n, 'in0');
    c(s, O, n, 'in1');
    c(n, O, e, 'r0in');
    c(e, O, G, 'in0');
  },
  liar: ({ G, B, R, c }) => {
    // supposer l'implication, puis réfuter P(a) : elle donne ∀x ¬P(x), donc ¬P(a)
    const f = B('impI'),
      n = B('notI', R(f)),
      ie = B('impE', R(n)),
      ae = B('allE', R(n)),
      ne = B('notE', R(n));
    c(f, 'r0h', ie, 'in0');
    c(n, 'r0h', ie, 'in1');
    c(ie, O, ae, 'in0');
    c(ae, O, ne, 'in0');
    c(n, 'r0h', ne, 'in1');
    c(ne, O, n, 'r0in');
    c(n, O, f, 'r0in');
    c(f, O, G, 'in0');
  },
  contraction: ({ G, B, R, c }) => {
    // supposer A → (A → B), puis A ; A sert deux fois
    const f1 = B('impI'),
      f2 = B('impI', R(f1)),
      e1 = B('impE', R(f2)),
      e2 = B('impE', R(f2));
    c(f1, 'r0h', e1, 'in0');
    c(f2, 'r0h', e1, 'in1');
    c(e1, O, e2, 'in0');
    c(f2, 'r0h', e2, 'in1');
    c(e2, O, f2, 'r0in');
    c(f2, O, f1, 'r0in');
    c(f1, O, G, 'in0');
  },
  eitherImp: ({ G, B, R, c }) => {
    const t = B('lem'),
      o = B('orE');
    c(t, O, o, 'in0');
    c(o, O, G, 'in0');
    // A : alors B → A
    const q1 = B('orI2', R(o, 0)),
      f1 = B('impI', R(o, 0));
    c(o, 'r0h', f1, 'r0in');
    c(f1, O, q1, 'in0');
    c(q1, O, o, 'r0in');
    // non A : alors A → B
    const q2 = B('orI1', R(o, 1)),
      f2 = B('impI', R(o, 1)),
      n = B('notE', R(f2)),
      be = B('botE', R(f2));
    c(o, 'r1h', n, 'in0');
    c(f2, 'r0h', n, 'in1');
    c(n, O, be, 'in0');
    c(be, O, f2, 'r0in');
    c(f2, O, q2, 'in0');
    c(q2, O, o, 'r1in');
  },
  orToImp: ({ P, G, B, R, c }) => {
    // supposer A, puis raisonner par cas sur ¬A ∨ B
    const f = B('impI'),
      o = B('orE', R(f));
    c(f, O, G, 'in0');
    c(P(1), O, o, 'in0');
    c(o, O, f, 'r0in');
    const n = B('notE', R(o, 0)),
      be = B('botE', R(o, 0));
    c(o, 'r0h', n, 'in0');
    c(f, 'r0h', n, 'in1');
    c(n, O, be, 'in0');
    c(be, O, o, 'r0in');
    c(o, 'r1h', o, 'r1in');
  },
  impToOr: ({ P, G, B, R, c }) => {
    // tiers exclu sur A, puis cas : A donne B, d'où ¬A ∨ B ; ¬A donne ¬A ∨ B
    const t = B('lem'),
      o = B('orE');
    c(t, O, o, 'in0');
    c(o, O, G, 'in0');
    const e = B('impE', R(o, 0)),
      q = B('orI2', R(o, 0));
    c(P(1), O, e, 'in0');
    c(o, 'r0h', e, 'in1');
    c(e, O, q, 'in0');
    c(q, O, o, 'r0in');
    const q2 = B('orI1', R(o, 1));
    c(o, 'r1h', q2, 'in0');
    c(q2, O, o, 'r1in');
  },
  blame: ({ G, B, R, c }) => {
    const f = B('impI'),
      t = B('lem', R(f)),
      o = B('orE', R(f));
    c(t, O, o, 'in0');
    c(o, O, f, 'r0in');
    c(f, O, G, 'in0');
    // tout le monde est accusé : il y a un innocent, c'est lui qui convient
    const ie = B('impE', R(o, 0)),
      e1 = B('exE', R(o, 0)),
      x1 = B('exI', R(e1)),
      f1 = B('impI', R(e1));
    c(f, 'r0h', ie, 'in0');
    c(o, 'r0h', ie, 'in1');
    c(ie, O, e1, 'in0');
    c(e1, 'r0h', f1, 'r0in');
    c(f1, O, x1, 'in0');
    c(x1, O, e1, 'r0in');
    c(e1, O, o, 'r0in');
    // quelqu'un n'est pas accusé : c'est lui qui convient
    const n = B('notAllE', R(o, 1)),
      e2 = B('exE', R(o, 1)),
      x2 = B('exI', R(e2)),
      f2 = B('impI', R(e2)),
      ne = B('notE', R(f2)),
      be = B('botE', R(f2));
    c(o, 'r1h', n, 'in0');
    c(n, O, e2, 'in0');
    c(e2, O, o, 'r1in');
    c(x2, O, e2, 'r0in');
    c(f2, O, x2, 'in0');
    c(be, O, f2, 'r0in');
    c(ne, O, be, 'in0');
    c(e2, 'r0h', ne, 'in0');
    c(f2, 'r0h', ne, 'in1');
  },
  drinker: ({ G, B, R, c }) => {
    const t = B('lem'),
      o = B('orE');
    c(t, O, o, 'in0');
    c(o, O, G, 'in0');
    // tout le monde boit : n'importe qui convient
    const i1 = B('exI', R(o, 0)),
      f1 = B('impI', R(o, 0));
    c(f1, O, i1, 'in0');
    c(o, 'r0h', f1, 'r0in');
    c(i1, O, o, 'r0in');
    // quelqu'un ne boit pas : c'est lui qui convient
    const n = B('notAllE', R(o, 1)),
      e = B('exE', R(o, 1)),
      i2 = B('exI', R(e)),
      f2 = B('impI', R(e)),
      ne = B('notE', R(f2)),
      be = B('botE', R(f2));
    c(o, 'r1h', n, 'in0');
    c(n, O, e, 'in0');
    c(e, O, o, 'r1in');
    c(i2, O, e, 'r0in');
    c(f2, O, i2, 'in0');
    c(be, O, f2, 'r0in');
    c(ne, O, be, 'in0');
    c(e, 'r0h', ne, 'in0');
    c(f2, 'r0h', ne, 'in1');
  },
  exOr: ({ P, G, B, R, c }) => {
    const e = B('exE'),
      o = B('orE', R(e));
    const x1 = B('exI', R(o, 0)),
      i1 = B('orI1', R(o, 0)),
      x2 = B('exI', R(o, 1)),
      i2 = B('orI2', R(o, 1));
    c(P(1), O, e, 'in0');
    c(e, O, G, 'in0');
    c(o, O, e, 'r0in');
    c(e, 'r0h', o, 'in0');
    c(i1, O, o, 'r0in');
    c(x1, O, i1, 'in0');
    c(o, 'r0h', x1, 'in0');
    c(i2, O, o, 'r1in');
    c(x2, O, i2, 'in0');
    c(o, 'r1h', x2, 'in0');
  },
};
