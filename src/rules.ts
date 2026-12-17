/* =====================================================================
 * rules.ts — Les règles comme boîtes à entrées et sortie
 * ---------------------------------------------------------------------
 * Ports d'une boîte :
 *   in0, in1…   entrées extérieures (en haut de la boîte)
 *   rKh         sortie « hypothèse » à l'intérieur du cadre K
 *   rKin        entrée intérieure du cadre K (ce qu'on démontre dans le cadre)
 *   out         sortie (conclusion, en bas)
 * regions : [{ hyp, eigen }] — un cadre par élément.
 * schema(m, box) : formules des ports, avec des métavariables m.f('φ'), m.t().
 * prop(ctx) : pour les quantificateurs, déduit une formule quand une autre
 *   est connue ; renvoie 'done', 'wait' (pas encore assez d'information)
 *   ou { err, args }.
 * Chaque règle est décrite en un seul bloc def({...}) :
 *   id, label (sigle de la boîte), cat (couleur et groupe de la palette),
 *   ins, regions, schema, prop (ci-dessus),
 *   derived : (techniques avancées) règle qui résume un raisonnement faisable
 *           avec les règles de base ;
 *   mini  : aperçu de ce que produit la boîte, affiché dans la palette ;
 *   help  : la règle en notation formelle (fiche « Pour aller plus loin ») :
 *           { prem: [[formule, hypothèse déchargée?]…], concl, side? }.
 * L'ordre des def() est celui de la palette. Les textes (nom, description,
 * nom formel, phrase de la preuve rédigée) sont dans src/i18n/<langue>.ts,
 * rubrique rules ; tests/unit/rules.test.ts vérifie qu'il n'en manque aucun.
 * ===================================================================== */
import * as L from './logic.ts';
import type { Formula, Term, Unifier, QuantKind } from './logic.ts';
import type { Box } from './graph.ts';

const { And, Or, Imp, Iff, Not, Bot, Quant, Name, subst, hasFMeta, hasMeta, isQ } = L;

/** Formules des ports d'une boîte, par nom de port (in0, r0h, out…). */
export type Ports = Record<string, Formula>;
/** Fabrique de métavariables propres à une boîte : m.f('φ') formule, m.t('t') terme. */
export interface Metas {
  f(letter: string): Formula;
  t(letter: string): Term;
}
/** Résultat d'une propagation : fini, en attente d'information, ou erreur (clé de texte). */
export type PropResult = 'done' | 'wait' | { err: string; args?: Record<string, string | undefined> };
export interface PropContext {
  P: Ports;
  U: Unifier;
  m: Metas;
  box: Box;
}
export type Category = 'and' | 'imp' | 'or' | 'not' | 'quant' | 'adv';
export interface RegionSpec {
  hyp?: boolean;
  eigen?: boolean;
}
/** Règle en notation formelle : prémisses [formule, hypothèse déchargée ?], conclusion. */
export interface Help {
  prem: string[][];
  concl: string;
  side?: string;
}
interface RuleDef {
  id: string;
  label: string;
  cat: Category;
  derived?: boolean;
  mini: string;
  help: Help;
  ins?: number;
  regions?: RegionSpec[];
  schema(m: Metas, box: Box): Ports;
  prop?(ctx: PropContext): PropResult;
}
export interface Rule extends Omit<RuleDef, 'ins' | 'regions' | 'prop'> {
  ins: number;
  regions: RegionSpec[];
  prop: ((ctx: PropContext) => PropResult) | null;
}

const R: Record<string, Rule> = {};
const ORDER: string[] = []; // ordre de la palette : celui des définitions
const def = (r: RuleDef) => {
  R[r.id] = Object.assign({ ins: 0, regions: [], prop: null }, r) as Rule;
  ORDER.push(r.id);
};

// ---------------- Conjonction ----------------
def({
  id: 'andI',
  label: '∧I',
  cat: 'and',
  mini: 'φ ∧ ψ',
  help: { prem: [['φ'], ['ψ']], concl: 'φ ∧ ψ' },
  ins: 2,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: p, in1: q, out: And(p, q) };
  },
});
def({
  id: 'andE1',
  label: '∧E₁',
  cat: 'and',
  mini: '→ φ',
  help: { prem: [['φ ∧ ψ']], concl: 'φ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: And(p, q), out: p };
  },
});
def({
  id: 'andE2',
  label: '∧E₂',
  cat: 'and',
  mini: '→ ψ',
  help: { prem: [['φ ∧ ψ']], concl: 'ψ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: And(p, q), out: q };
  },
});

// ---------------- Implication ----------------
def({
  id: 'impI',
  label: '→I',
  cat: 'imp',
  mini: 'φ → ψ',
  help: { prem: [['ψ', 'φ']], concl: 'φ → ψ' },
  regions: [{ hyp: true }],
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { r0h: p, r0in: q, out: Imp(p, q) };
  },
});
def({
  id: 'impE',
  label: '→E',
  cat: 'imp',
  mini: '→ ψ',
  help: { prem: [['φ → ψ'], ['φ']], concl: 'ψ' },
  ins: 2,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: Imp(p, q), in1: p, out: q };
  },
});

// ---------------- Disjonction ----------------
def({
  id: 'orI1',
  label: '∨I₁',
  cat: 'or',
  mini: 'φ ∨ ψ',
  help: { prem: [['φ']], concl: 'φ ∨ ψ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: p, out: Or(p, q) };
  },
});
def({
  id: 'orI2',
  label: '∨I₂',
  cat: 'or',
  mini: 'φ ∨ ψ',
  help: { prem: [['ψ']], concl: 'φ ∨ ψ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: q, out: Or(p, q) };
  },
});
def({
  id: 'orE',
  label: '∨E',
  cat: 'or',
  mini: 'φ ∨ ψ ⇒',
  help: { prem: [['φ ∨ ψ'], ['χ', 'φ'], ['χ', 'ψ']], concl: 'χ' },
  ins: 1,
  regions: [{ hyp: true }, { hyp: true }],
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ'),
      c = m.f('χ');
    return { in0: Or(p, q), r0h: p, r0in: c, r1h: q, r1in: c, out: c };
  },
});

// ---------------- Négation, absurde ----------------
def({
  id: 'notI',
  label: '¬I',
  cat: 'not',
  mini: '¬φ',
  help: { prem: [['⊥', 'φ']], concl: '¬φ' },
  regions: [{ hyp: true }],
  schema: (m) => {
    const p = m.f('φ');
    return { r0h: p, r0in: Bot, out: Not(p) };
  },
});
def({
  id: 'notE',
  label: '¬E',
  cat: 'not',
  mini: '⊥',
  help: { prem: [['¬φ'], ['φ']], concl: '⊥' },
  ins: 2,
  schema: (m) => {
    const p = m.f('φ');
    return { in0: Not(p), in1: p, out: Bot };
  },
});
def({
  id: 'botE',
  label: '⊥E',
  cat: 'not',
  mini: '⊥ ⇒ φ',
  help: { prem: [['⊥']], concl: 'φ' },
  ins: 1,
  schema: (m) => ({ in0: Bot, out: m.f('φ') }),
});
// ¬¬E : de « non non φ », conclure φ (règle propre à la logique classique)
def({
  id: 'notNotE',
  label: '¬¬E',
  cat: 'not',
  mini: '¬¬φ ⇒ φ',
  help: { prem: [['¬¬φ']], concl: 'φ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ');
    return { in0: Not(Not(p)), out: p };
  },
});

// ---------------- Quantificateurs ----------------
// ∀I : cadre avec une variable propre y ; on démontre φ(y), on conclut ∀x φ(x).
def({
  id: 'allI',
  label: '∀I',
  cat: 'quant',
  mini: '∀x φ',
  help: { prem: [['φ(y)']], concl: '∀x φ(x)', side: 'fresh' },
  regions: [{ eigen: true }],
  schema: (m) => ({ r0in: m.f('φ'), out: m.f('ψ') }),
  prop({ P, U, box }) {
    const y = box.eigen[0]!;
    const o = U.full(P.out);
    if (o.k === 'all' && !hasFMeta(o.a)) {
      return U.unify(P.r0in, subst(o.a, o.v, Name(y)))
        ? 'done'
        : { err: 'e_noInst', args: { p: L.show(o), g: L.show(U.full(P.r0in)) } };
    }
    if (o.k !== 'fmeta' && o.k !== 'all')
      return { err: 'e_needForm', args: { port: 'out', form: '∀x φ(x)', f: L.show(o) } };
    const i = U.full(P.r0in);
    if (hasMeta(i)) return 'wait';
    const b = L.newBinder();
    return U.unify(P.out, Quant('all', b, 'x', subst(i, y, Name(b)))) ? 'done' : { err: 'e_conflict' };
  },
});
// ∀E : de ∀x φ(x), déduire φ(t). Connaissant l'entrée, la sortie est φ(t) avec t à déterminer.
def({
  id: 'allE',
  label: '∀E',
  cat: 'quant',
  mini: '→ φ(t)',
  help: { prem: [['∀x φ(x)']], concl: 'φ(t)' },
  ins: 1,
  schema: (m) => ({ in0: m.f('φ'), out: m.f('ψ') }),
  prop({ P, U, m }) {
    const a = U.full(P.in0);
    if (a.k === 'fmeta' || (a.k === 'all' && hasFMeta(a.a))) return 'wait';
    if (a.k !== 'all') return { err: 'e_needForm', args: { port: 'in0', form: '∀x φ(x)', f: L.show(a) } };
    return U.unify(P.out, subst(a.a, a.v, m.t('t')))
      ? 'done'
      : { err: 'e_noInst', args: { p: L.show(a), g: L.show(U.full(P.out)) } };
  },
});
// ∃I : de φ(t), conclure ∃x φ(x). Connaissant la sortie, l'entrée est φ(t), t à déterminer.
def({
  id: 'exI',
  label: '∃I',
  cat: 'quant',
  mini: '∃x φ',
  help: { prem: [['φ(t)']], concl: '∃x φ(x)' },
  ins: 1,
  schema: (m) => ({ in0: m.f('φ'), out: m.f('ψ') }),
  prop({ P, U, m }) {
    const o = U.full(P.out);
    if (o.k === 'fmeta' || (o.k === 'ex' && hasFMeta(o.a))) return 'wait';
    if (o.k !== 'ex') return { err: 'e_needForm', args: { port: 'out', form: '∃x φ(x)', f: L.show(o) } };
    return U.unify(P.in0, subst(o.a, o.v, m.t('t')))
      ? 'done'
      : { err: 'e_noInst', args: { p: L.show(o), g: L.show(U.full(P.in0)) } };
  },
});
// ∃E : de ∃x φ(x), et d'une preuve de χ sous l'hypothèse φ(y) (y frais), conclure χ.
def({
  id: 'exE',
  label: '∃E',
  cat: 'quant',
  mini: '∃x φ ⇒',
  help: { prem: [['∃x φ(x)'], ['χ', 'φ(y)']], concl: 'χ', side: 'fresh' },
  ins: 1,
  regions: [{ hyp: true, eigen: true }],
  schema: (m) => {
    const c = m.f('χ');
    return { in0: m.f('φ'), r0h: m.f('ψ'), r0in: c, out: c };
  },
  prop({ P, U, box }) {
    const a = U.full(P.in0);
    if (a.k === 'fmeta' || (a.k === 'ex' && hasFMeta(a.a))) return 'wait';
    if (a.k !== 'ex') return { err: 'e_needForm', args: { port: 'in0', form: '∃x φ(x)', f: L.show(a) } };
    return U.unify(P.r0h, subst(a.a, a.v, Name(box.eigen[0]!))) ? 'done' : { err: 'e_conflict' };
  },
});

// ---------------- Techniques avancées (niveaux de défi) ----------------
// Règles dérivées : chacune résume un raisonnement déjà fait avec les règles de base.
// A ou non A (tiers exclu) : sans entrée, φ ∨ ¬φ.
def({
  id: 'lem',
  label: 'TE',
  cat: 'adv',
  derived: true,
  mini: 'φ ∨ ¬φ',
  help: { prem: [], concl: 'φ ∨ ¬φ' },
  ins: 0,
  schema: (m) => {
    const p = m.f('φ');
    return { out: Or(p, Not(p)) };
  },
});
// Nier un « pour tout » : de ¬∀x φ(x), déduire ∃x ¬φ(x) ; et nier un « il existe » :
// de ¬∃x φ(x), déduire ∀x ¬φ(x). On propage dans les deux sens (entrée → sortie, ou l'inverse).
const negQuant =
  (from: QuantKind, to: QuantKind, formIn: string, formOut: string) =>
  ({ P, U }: PropContext): PropResult => {
    const a = U.full(P.in0),
      o = U.full(P.out);
    if (a.k !== 'fmeta') {
      if (a.k !== 'not' || (a.a.k !== from && a.a.k !== 'fmeta'))
        return { err: 'e_needForm', args: { port: 'in0', form: formIn, f: L.show(a) } };
      const q = a.a;
      if (isQ(q) && q.k === from && !hasFMeta(q.a)) {
        const b = L.newBinder();
        return U.unify(P.out, Quant(to, b, q.h, Not(subst(q.a, q.v, Name(b))))) ? 'done' : { err: 'e_conflict' };
      }
    }
    if (o.k !== 'fmeta') {
      if (!isQ(o) || o.k !== to || (o.a.k !== 'not' && o.a.k !== 'fmeta'))
        return { err: 'e_needForm', args: { port: 'out', form: formOut, f: L.show(o) } };
      const body = o.a;
      if (body.k === 'not' && !hasFMeta(body)) {
        const b = L.newBinder();
        return U.unify(P.in0, Not(Quant(from, b, o.h, subst(body.a, o.v, Name(b))))) ? 'done' : { err: 'e_conflict' };
      }
    }
    return 'wait';
  };
def({
  id: 'notAllE',
  label: '¬∀',
  cat: 'adv',
  derived: true,
  mini: '→ ∃x ¬φ',
  help: { prem: [['¬∀x φ(x)']], concl: '∃x ¬φ(x)' },
  ins: 1,
  schema: (m) => ({ in0: m.f('φ'), out: m.f('ψ') }),
  prop: negQuant('all', 'ex', '¬∀x φ(x)', '∃x ¬φ(x)'),
});
def({
  id: 'notExE',
  label: '¬∃',
  cat: 'adv',
  derived: true,
  mini: '→ ∀x ¬φ',
  help: { prem: [['¬∃x φ(x)']], concl: '∀x ¬φ(x)' },
  ins: 1,
  schema: (m) => ({ in0: m.f('φ'), out: m.f('ψ') }),
  prop: negQuant('ex', 'all', '¬∃x φ(x)', '∀x ¬φ(x)'),
});
// Contraposition : de φ → ψ, déduire ¬ψ → ¬φ.
def({
  id: 'contrap',
  label: 'CP',
  cat: 'adv',
  derived: true,
  mini: '→ ¬ψ → ¬φ',
  help: { prem: [['φ → ψ']], concl: '¬ψ → ¬φ' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: Imp(p, q), out: Imp(Not(q), Not(p)) };
  },
});

// ---------------- Équivalence (niveaux de défi) ----------------
// Un connecteur à part entière, avec ses deux règles : on n'y résume pas d'autres règles.
// ↔E : de φ ↔ ψ, déduire les deux implications.
def({
  id: 'iffE',
  label: '↔E',
  cat: 'adv',
  mini: '→ (φ → ψ) ∧ (ψ → φ)',
  help: { prem: [['φ ↔ ψ']], concl: '(φ → ψ) ∧ (ψ → φ)' },
  ins: 1,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: Iff(p, q), out: And(Imp(p, q), Imp(q, p)) };
  },
});
// ↔I : des deux implications, conclure φ ↔ ψ (preuve par double implication).
def({
  id: 'iffI',
  label: '↔I',
  cat: 'adv',
  mini: 'φ ↔ ψ',
  help: { prem: [['φ → ψ'], ['ψ → φ']], concl: 'φ ↔ ψ' },
  ins: 2,
  schema: (m) => {
    const p = m.f('φ'),
      q = m.f('ψ');
    return { in0: Imp(p, q), in1: Imp(q, p), out: Iff(p, q) };
  },
});

// Liste des ports d'une règle, dans l'ordre d'affichage
function ports(rule: Rule): { ins: string[]; regs: { hyp: string | null; input: string; eigen: boolean }[] } {
  const ins: string[] = [];
  for (let i = 0; i < rule.ins; i++) ins.push('in' + i);
  const regs = rule.regions.map((r, k) => ({
    hyp: r.hyp ? 'r' + k + 'h' : null,
    input: 'r' + k + 'in',
    eigen: !!r.eigen,
  }));
  return { ins, regs };
}

export { R, ORDER, ports };
