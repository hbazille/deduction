/* =====================================================================
 * logic.ts — Logique du premier ordre : syntaxe, affichage, unification
 * ---------------------------------------------------------------------
 * Termes   : { k:'name', n }  { k:'app', f, args }  { k:'tmeta', id }
 * Formules : { k:'atom', p, args }  { k:'bot' }  { k:'not', a }
 *            { k:'and'|'or'|'imp'|'iff', a, b }
 *            { k:'all'|'ex', v, h, a }   v : nom interne unique (#12), h : nom affiché (x)
 *            { k:'fmeta', id }           formule inconnue (φ₃), à déterminer
 *
 * Les variables liées reçoivent des noms internes uniques « #n » : elles ne
 * peuvent jamais être capturées. L'affichage leur redonne un nom lisible.
 * Les noms en minuscule (x, a, s…) libres sont des constantes ou des
 * variables propres. Quantificateurs : portée minimale (∀x P(x) → Q se lit
 * (∀x P(x)) → Q) ; « ∀x. φ » étend la portée au maximum.
 * ===================================================================== */

// ---------- Types ----------
export type Term = { k: 'name'; n: string } | { k: 'app'; f: string; args: Term[] } | { k: 'tmeta'; id: string };
export type BinKind = 'and' | 'or' | 'imp' | 'iff';
export type QuantKind = 'all' | 'ex';
export type Formula =
  | { k: 'atom'; p: string; args: Term[] }
  | { k: 'bot' }
  | { k: 'not'; a: Formula }
  | { k: BinKind; a: Formula; b: Formula }
  | { k: QuantKind; v: string; h: string; a: Formula }
  | { k: 'fmeta'; id: string };
export type Binary = Extract<Formula, { k: BinKind }>;
export type Quantified = Extract<Formula, { k: QuantKind }>;
/** Noms liés : nom interne → nom affiché. */
type Env = Record<string, string>;

let binderCount = 0;
const newBinder = (): string => '#' + ++binderCount;

// ---------- Constructeurs ----------
const Name = (n: string): Term => ({ k: 'name', n });
const App = (f: string, args: Term[]): Term => ({ k: 'app', f, args });
const Atom = (p: string, args: Term[] = []): Formula => ({ k: 'atom', p, args });
const Bot: Formula = { k: 'bot' };
const Not = (a: Formula): Formula => ({ k: 'not', a });
const And = (a: Formula, b: Formula): Formula => ({ k: 'and', a, b });
const Or = (a: Formula, b: Formula): Formula => ({ k: 'or', a, b });
const Imp = (a: Formula, b: Formula): Formula => ({ k: 'imp', a, b });
const Iff = (a: Formula, b: Formula): Formula => ({ k: 'iff', a, b });
const Quant = (k: QuantKind, v: string, h: string, a: Formula): Formula => ({ k, v, h, a });
const FMeta = (id: string): Formula => ({ k: 'fmeta', id });
const TMeta = (id: string): Term => ({ k: 'tmeta', id });
const BIN: Record<string, 1> = { and: 1, or: 1, imp: 1, iff: 1 };
const isBinary = (f: Formula): f is Binary => f.k in BIN;
const isQ = (f: Formula): f is Quantified => f.k === 'all' || f.k === 'ex';

// ---------- Analyse ----------
/** Erreur de lecture : code (clé de texte pe_*) et précisions (position, caractère…). */
class ParseError extends Error {
  code: string;
  info: Record<string, unknown>;
  constructor(code: string, info: Record<string, unknown> = {}) {
    super(code);
    this.code = code;
    this.info = info;
  }
}
type Token = { t: string; v?: string; pos: number };
const SYMBOLS: [string, string][] = [
  ['<->', 'iff'],
  ['<=>', 'iff'],
  ['↔', 'iff'],
  ['->', 'imp'],
  ['=>', 'imp'],
  ['→', 'imp'],
  ['⇒', 'imp'],
  ['⊃', 'imp'],
  ['/\\', 'and'],
  ['∧', 'and'],
  ['&&', 'and'],
  ['&', 'and'],
  ['\\/', 'or'],
  ['∨', 'or'],
  ['||', 'or'],
  ['|', 'or'],
  ['¬', 'not'],
  ['~', 'not'],
  ['!', 'not'],
  ['⊥', 'bot'],
  ['∀', 'all'],
  ['∃', 'ex'],
  ['(', '('],
  [')', ')'],
  [',', ','],
  ['.', '.'],
];
const KEYWORDS: Record<string, string> = {
  forall: 'all',
  exists: 'ex',
  bot: 'bot',
  false: 'bot',
  not: 'not',
  and: 'and',
  or: 'or',
  iff: 'iff',
};

function tokenize(s: string): Token[] {
  const toks: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    let hit: [string, string] | null = null;
    for (const [str, t] of SYMBOLS)
      if (s.startsWith(str, i)) {
        hit = [str, t];
        break;
      }
    if (hit) {
      toks.push({ t: hit[1], pos: i });
      i += hit[0].length;
      continue;
    }
    const m = /^[A-Za-z][A-Za-z0-9_']*/.exec(s.slice(i));
    if (m) {
      const w = m[0];
      toks.push(KEYWORDS[w] ? { t: KEYWORDS[w], pos: i } : { t: 'id', v: w, pos: i });
      i += w.length;
      continue;
    }
    throw new ParseError('pe_char', { c, pos: i });
  }
  toks.push({ t: 'eof', pos: s.length });
  return toks;
}
const isLower = (w: string | undefined) => /^[a-z]/.test(w || '');
const isUpper = (w: string | undefined) => /^[A-Z]/.test(w || '');

function makeParser(s: string) {
  const toks = tokenize(s);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const fail = (code: string, extra?: Record<string, unknown>): never => {
    throw new ParseError(code, Object.assign({ pos: peek().pos }, extra));
  };
  const expect = (t: string) => {
    if (peek().t !== t) fail('pe_expected', { what: t });
    return next();
  };

  // ↔ est le connecteur le plus faible ; A ↔ B ↔ C se lit A ↔ (B ↔ C), et s'affiche parenthésé
  function iff(): Formula {
    const a = imp();
    if (peek().t === 'iff') {
      next();
      return Iff(a, iff());
    }
    return a;
  }
  function imp(): Formula {
    const a = or();
    if (peek().t === 'imp') {
      next();
      return Imp(a, imp());
    }
    return a;
  }
  function or(): Formula {
    let a = and();
    while (peek().t === 'or') {
      next();
      a = Or(a, and());
    }
    return a;
  }
  function and(): Formula {
    let a = unary();
    while (peek().t === 'and') {
      next();
      a = And(a, unary());
    }
    return a;
  }
  function unary(): Formula {
    const t = peek();
    if (t.t === 'not') {
      next();
      return Not(unary());
    }
    if (t.t === 'all' || t.t === 'ex') {
      next();
      const v = next();
      if (v.t !== 'id' || !v.v || !isLower(v.v)) {
        p--;
        return fail('pe_var');
      }
      let body: Formula;
      if (peek().t === '.' || peek().t === ',') {
        next();
        body = iff();
      } else body = unary();
      const b = newBinder();
      return Quant(t.t, b, v.v, subst(body, v.v, Name(b)));
    }
    if (t.t === 'bot') {
      next();
      return Bot;
    }
    if (t.t === '(') {
      next();
      const f = iff();
      expect(')');
      return f;
    }
    if (t.t === 'id' && t.v && isUpper(t.v)) {
      next();
      let args: Term[] = [];
      if (peek().t === '(') {
        next();
        args = termList();
        expect(')');
      }
      return Atom(t.v, args);
    }
    if (t.t === 'id') fail('pe_lowerPred', { w: t.v });
    if (t.t === 'eof') fail('pe_eof');
    return fail('pe_formula');
  }
  function termList(): Term[] {
    const a = [term()];
    while (peek().t === ',') {
      next();
      a.push(term());
    }
    return a;
  }
  function term(): Term {
    const t = peek();
    if (t.t !== 'id' || !t.v || !isLower(t.v)) return fail('pe_term');
    next();
    if (peek().t === '(') {
      next();
      const args = termList();
      expect(')');
      return App(t.v, args);
    }
    return Name(t.v);
  }
  return {
    formula(): Formula {
      if (peek().t === 'eof') fail('pe_empty');
      const f = iff();
      if (peek().t !== 'eof') fail('pe_trailing');
      return f;
    },
    term(): Term {
      if (peek().t === 'eof') fail('pe_empty');
      const x = term();
      if (peek().t !== 'eof') fail('pe_trailing');
      return x;
    },
  };
}
const parse = (s: string): Formula => makeParser(s).formula();
const parseTerm = (s: string): Term => makeParser(s).term();

// ---------- Noms ----------
function termNames(t: Term, acc: Set<string> = new Set()): Set<string> {
  if (t.k === 'name') acc.add(t.n);
  else if (t.k === 'app') t.args.forEach((a) => termNames(a, acc));
  return acc;
}
function freeNames(f: Formula, acc: Set<string> = new Set(), bound: string[] = []): Set<string> {
  switch (f.k) {
    case 'atom':
      f.args.forEach((t) =>
        termNames(t).forEach((n) => {
          if (!bound.includes(n)) acc.add(n);
        }),
      );
      break;
    case 'not':
      freeNames(f.a, acc, bound);
      break;
    case 'all':
    case 'ex':
      freeNames(f.a, acc, bound.concat(f.v));
      break;
    case 'and':
    case 'or':
    case 'imp':
    case 'iff':
      freeNames(f.a, acc, bound);
      freeNames(f.b, acc, bound);
      break;
  }
  return acc;
}
function fresh(base: string, used: Set<string>): string {
  const root = base.replace(/[0-9']+$/, '') || 'x';
  if (!used.has(root)) return root;
  for (let i = 1; ; i++) if (!used.has(root + i)) return root + i;
}

// ---------- Substitution f[s/x] (les métavariables sont opaques) ----------
function substTerm(t: Term, x: string, s: Term): Term {
  if (t.k === 'name') return t.n === x ? s : t;
  if (t.k === 'app')
    return App(
      t.f,
      t.args.map((a) => substTerm(a, x, s)),
    );
  return t;
}
function subst(f: Formula, x: string, s: Term): Formula {
  switch (f.k) {
    case 'atom':
      return Atom(
        f.p,
        f.args.map((a) => substTerm(a, x, s)),
      );
    case 'not':
      return Not(subst(f.a, x, s));
    case 'all':
    case 'ex': {
      if (f.v === x) return f;
      if (termNames(s).has(f.v)) {
        // capture (impossible avec des noms internes, par sécurité)
        const b = newBinder();
        return Quant(f.k, b, f.h, subst(subst(f.a, f.v, Name(b)), x, s));
      }
      return Quant(f.k, f.v, f.h, subst(f.a, x, s));
    }
    case 'and':
    case 'or':
    case 'imp':
    case 'iff':
      return { k: f.k, a: subst(f.a, x, s), b: subst(f.b, x, s) };
    default:
      return f;
  }
}

// ---------- Égalité modulo α ----------
function eqName(a: string, b: string, ea: string[], eb: string[]): boolean {
  const i = ea.lastIndexOf(a),
    j = eb.lastIndexOf(b);
  return i < 0 && j < 0 ? a === b : i === j;
}
function eqTerm(s: Term, t: Term, ea: string[] = [], eb: string[] = []): boolean {
  if (s.k === 'name') return t.k === 'name' && eqName(s.n, t.n, ea, eb);
  if (s.k === 'tmeta') return t.k === 'tmeta' && s.id === t.id;
  if (t.k !== 'app') return false;
  return s.f === t.f && s.args.length === t.args.length && s.args.every((a, i) => eqTerm(a, t.args[i], ea, eb));
}
function equal(a: Formula, b: Formula, ea: string[] = [], eb: string[] = []): boolean {
  if (a.k !== b.k) return false;
  switch (a.k) {
    case 'atom': {
      const c = b as typeof a;
      return a.p === c.p && a.args.length === c.args.length && a.args.every((t, i) => eqTerm(t, c.args[i], ea, eb));
    }
    case 'bot':
      return true;
    case 'fmeta':
      return a.id === (b as typeof a).id;
    case 'not':
      return equal(a.a, (b as typeof a).a, ea, eb);
    case 'all':
    case 'ex': {
      const c = b as typeof a;
      return equal(a.a, c.a, ea.concat(a.v), eb.concat(c.v));
    }
    default: {
      const c = b as typeof a;
      return equal(a.a, c.a, ea, eb) && equal(a.b, c.b, ea, eb);
    }
  }
}

// ---------- Unification ----------
// Lie des métavariables de formule (φ) et de terme (t). Les lieurs sont
// « ouverts » avec un nom temporaire §n qu'aucune métavariable ne peut capturer.
let openCount = 0;
/** Unificateur : associe des formules aux métavariables φ, et des termes aux métavariables t. */
class Unifier {
  fb: Record<string, Formula> = {};
  tb: Record<string, Term> = {};
  rf(f: Formula): Formula {
    while (f.k === 'fmeta' && this.fb[f.id]) f = this.fb[f.id];
    return f;
  }
  rt(t: Term): Term {
    while (t.k === 'tmeta' && this.tb[t.id]) t = this.tb[t.id];
    return t;
  }
  fullT(t: Term): Term {
    t = this.rt(t);
    return t.k === 'app'
      ? App(
          t.f,
          t.args.map((a) => this.fullT(a)),
        )
      : t;
  }
  full(f: Formula): Formula {
    f = this.rf(f);
    switch (f.k) {
      case 'atom':
        return Atom(
          f.p,
          f.args.map((a) => this.fullT(a)),
        );
      case 'not':
        return Not(this.full(f.a));
      case 'all':
      case 'ex':
        return Quant(f.k, f.v, f.h, this.full(f.a));
      case 'and':
      case 'or':
      case 'imp':
      case 'iff':
        return { k: f.k, a: this.full(f.a), b: this.full(f.b) };
      default:
        return f;
    }
  }
  unify(a: Formula, b: Formula): boolean {
    const sf = Object.assign({}, this.fb),
      st = Object.assign({}, this.tb);
    const ok = this.u(a, b);
    if (!ok) {
      this.fb = sf;
      this.tb = st;
    }
    return ok;
  }
  u(a: Formula, b: Formula): boolean {
    a = this.rf(a);
    b = this.rf(b);
    if (a.k === 'fmeta' && b.k === 'fmeta' && a.id === b.id) return true;
    if (a.k === 'fmeta') return this.bindF(a.id, b);
    if (b.k === 'fmeta') return this.bindF(b.id, a);
    if (a.k !== b.k) return false;
    switch (a.k) {
      case 'bot':
        return true;
      case 'atom': {
        const c = b as typeof a;
        return a.p === c.p && a.args.length === c.args.length && a.args.every((t, i) => this.ut(t, c.args[i]));
      }
      case 'not':
        return this.u(a.a, (b as typeof a).a);
      case 'all':
      case 'ex': {
        const c = b as typeof a;
        const z = Name('§' + ++openCount);
        return this.u(subst(this.full(a.a), a.v, z), subst(this.full(c.a), c.v, z));
      }
      default: {
        const c = b as Binary;
        return this.u(a.a, c.a) && this.u(a.b, c.b);
      }
    }
  }
  ut(s: Term, t: Term): boolean {
    s = this.rt(s);
    t = this.rt(t);
    if (s.k === 'tmeta' && t.k === 'tmeta' && s.id === t.id) return true;
    if (s.k === 'tmeta') return this.bindT(s.id, t);
    if (t.k === 'tmeta') return this.bindT(t.id, s);
    if (s.k === 'name') return t.k === 'name' && s.n === t.n;
    if (t.k !== 'app') return false;
    const u = t;
    return s.f === u.f && s.args.length === u.args.length && s.args.every((a, i) => this.ut(a, u.args[i]));
  }
  bindF(id: string, f: Formula): boolean {
    const v = this.full(f);
    if (occursF(id, v) || [...freeNames(v)].some(isOpen)) return false;
    this.fb[id] = v;
    return true;
  }
  bindT(id: string, t: Term): boolean {
    const v = this.fullT(t);
    if (occursT(id, v) || [...termNames(v)].some(isOpen)) return false;
    this.tb[id] = v;
    return true;
  }
}
const isOpen = (n: string) => n[0] === '§';
function occursT(id: string, t: Term): boolean {
  return t.k === 'tmeta' ? t.id === id : t.k === 'app' ? t.args.some((a) => occursT(id, a)) : false;
}
function occursF(id: string, f: Formula): boolean {
  switch (f.k) {
    case 'fmeta':
      return f.id === id;
    case 'atom':
      return f.args.some((t) => occursT(id, t));
    case 'not':
    case 'all':
    case 'ex':
      return occursF(id, f.a);
    case 'and':
    case 'or':
    case 'imp':
    case 'iff':
      return occursF(id, f.a) || occursF(id, f.b);
    default:
      return false;
  }
}
function hasFMeta(f: Formula): boolean {
  switch (f.k) {
    case 'fmeta':
      return true;
    case 'not':
    case 'all':
    case 'ex':
      return hasFMeta(f.a);
    case 'and':
    case 'or':
    case 'imp':
    case 'iff':
      return hasFMeta(f.a) || hasFMeta(f.b);
    default:
      return false;
  }
}
function hasTMeta(f: Formula): boolean {
  const tm = (t: Term): boolean => t.k === 'tmeta' || (t.k === 'app' && t.args.some(tm));
  switch (f.k) {
    case 'atom':
      return f.args.some(tm);
    case 'not':
    case 'all':
    case 'ex':
      return hasTMeta(f.a);
    case 'and':
    case 'or':
    case 'imp':
    case 'iff':
      return hasTMeta(f.a) || hasTMeta(f.b);
    default:
      return false;
  }
}
const hasMeta = (f: Formula): boolean => hasFMeta(f) || hasTMeta(f);

// ---------- Affichage ----------
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number | string): string =>
  String(n)
    .split('')
    .map((d) => SUB[+d] || d)
    .join('');
/** Nom affiché d'une métavariable « boîte.lettre » : φ₃, t₅… */
const metaLabel = (id: string): string => {
  const [box, l] = String(id).split('.');
  return (l || 'φ') + sub(box.replace(/\D/g, ''));
};
function showTerm(t: Term, env: Env = {}): string {
  if (t.k === 'name') return env[t.n] || t.n;
  if (t.k === 'tmeta') return metaLabel(t.id);
  return t.f + '(' + t.args.map((a) => showTerm(a, env)).join(',') + ')';
}
const SYM: Record<BinKind, string> = { iff: '↔', imp: '→', or: '∨', and: '∧' };
// Les connecteurs binaires différents imbriqués sont toujours parenthésés.
function show(f: Formula, ctx = 0, env: Env = {}): string {
  switch (f.k) {
    case 'atom':
      return f.p + (f.args.length ? '(' + f.args.map((t) => showTerm(t, env)).join(',') + ')' : '');
    case 'bot':
      return '⊥';
    case 'fmeta':
      return metaLabel(f.id);
    case 'not':
      return '¬' + show(f.a, 4, env);
    case 'all':
    case 'ex': {
      const taken = new Set<string>();
      freeNames(f.a).forEach((n) => {
        if (n !== f.v) taken.add(env[n] || n);
      });
      const base = f.h || 'x';
      let name = base;
      for (let i = 1; taken.has(name); i++) name = base + i;
      return (f.k === 'all' ? '∀' : '∃') + name + ' ' + show(f.a, 4, Object.assign({}, env, { [f.v]: name }));
    }
    default: {
      const side = (c: Formula, isLeft: boolean) => {
        if (!BIN[c.k]) return show(c, 4, env);
        // → se chaîne à droite, ∧ et ∨ à gauche ; ↔ imbriqué est toujours parenthésé
        const chain = c.k === f.k && f.k !== 'iff' && (f.k === 'imp' ? !isLeft : isLeft);
        return chain ? show(c, 0, env) : '(' + show(c, 0, env) + ')';
      };
      const s = side(f.a, true) + ' ' + SYM[f.k] + ' ' + side(f.b, false);
      return ctx > 0 ? '(' + s + ')' : s;
    }
  }
}

export {
  metaLabel,
  Name,
  App,
  Atom,
  Bot,
  Not,
  And,
  Or,
  Imp,
  Iff,
  Quant,
  FMeta,
  TMeta,
  BIN,
  isQ,
  newBinder,
  ParseError,
  parse,
  parseTerm,
  show,
  showTerm,
  sub,
  termNames,
  freeNames,
  fresh,
  subst,
  substTerm,
  equal,
  eqTerm,
  Unifier,
  hasFMeta,
  hasTMeta,
  hasMeta,
  isBinary,
};
