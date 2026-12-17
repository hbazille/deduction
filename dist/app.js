/* Atelier de déduction naturelle — © 2026 Hugo Bazille — CC BY-NC-SA 4.0.
 * Fichier produit par « npm run build » à partir de src/ : ne pas le modifier à la main. */
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/config.ts
  var config = {
    // false (pour les élèves) : les niveaux s'ouvrent au fil de la progression.
    // true : tous les niveaux sont ouverts d'emblée (relecture, démonstration en classe).
    // Après un changement : npm run build.
    unlockAll: false,
    // nombre d'actions que « Annuler » (Ctrl + Z) peut défaire
    historyLimit: 300,
    // zoom de la zone de travail : bornes et pas (boutons, Ctrl + molette)
    zoom: { min: 0.4, max: 1.6, step: 0.1, minAutoFit: 0.5 },
    // décalage d'une copie collée (Ctrl + V) par rapport à l'original, en pixels
    pasteOffset: 30,
    // nombre maximal d'exercices du bac à sable gardés dans « Mes exercices validés »
    maxCustomExercises: 50,
    // délai avant la fenêtre de victoire, et avant la bulle d'aide d'une règle (ms)
    winDelay: 400,
    tipDelay: 250
  };

  // src/logic.ts
  var logic_exports = {};
  __export(logic_exports, {
    And: () => And,
    App: () => App,
    Atom: () => Atom,
    BIN: () => BIN,
    Bot: () => Bot,
    FMeta: () => FMeta,
    Iff: () => Iff,
    Imp: () => Imp,
    Name: () => Name,
    Not: () => Not,
    Or: () => Or,
    ParseError: () => ParseError,
    Quant: () => Quant,
    TMeta: () => TMeta,
    Unifier: () => Unifier,
    eqTerm: () => eqTerm,
    equal: () => equal,
    freeNames: () => freeNames,
    fresh: () => fresh,
    hasFMeta: () => hasFMeta,
    hasMeta: () => hasMeta,
    hasTMeta: () => hasTMeta,
    isBinary: () => isBinary,
    isQ: () => isQ,
    metaLabel: () => metaLabel,
    newBinder: () => newBinder,
    parse: () => parse,
    parseTerm: () => parseTerm,
    show: () => show,
    showTerm: () => showTerm,
    sub: () => sub,
    subst: () => subst,
    substTerm: () => substTerm,
    termNames: () => termNames
  });
  var binderCount = 0;
  var newBinder = () => "#" + ++binderCount;
  var Name = (n) => ({ k: "name", n });
  var App = (f, args) => ({ k: "app", f, args });
  var Atom = (p, args = []) => ({ k: "atom", p, args });
  var Bot = { k: "bot" };
  var Not = (a) => ({ k: "not", a });
  var And = (a, b) => ({ k: "and", a, b });
  var Or = (a, b) => ({ k: "or", a, b });
  var Imp = (a, b) => ({ k: "imp", a, b });
  var Iff = (a, b) => ({ k: "iff", a, b });
  var Quant = (k, v, h, a) => ({ k, v, h, a });
  var FMeta = (id) => ({ k: "fmeta", id });
  var TMeta = (id) => ({ k: "tmeta", id });
  var BIN = { and: 1, or: 1, imp: 1, iff: 1 };
  var isBinary = (f) => f.k in BIN;
  var isQ = (f) => f.k === "all" || f.k === "ex";
  var ParseError = class extends Error {
    constructor(code, info = {}) {
      super(code);
      __publicField(this, "code");
      __publicField(this, "info");
      this.code = code;
      this.info = info;
    }
  };
  var SYMBOLS = [
    ["<->", "iff"],
    ["<=>", "iff"],
    ["↔", "iff"],
    ["->", "imp"],
    ["=>", "imp"],
    ["→", "imp"],
    ["⇒", "imp"],
    ["⊃", "imp"],
    ["/\\", "and"],
    ["∧", "and"],
    ["&&", "and"],
    ["&", "and"],
    ["\\/", "or"],
    ["∨", "or"],
    ["||", "or"],
    ["|", "or"],
    ["¬", "not"],
    ["~", "not"],
    ["!", "not"],
    ["⊥", "bot"],
    ["∀", "all"],
    ["∃", "ex"],
    ["(", "("],
    [")", ")"],
    [",", ","],
    [".", "."]
  ];
  var KEYWORDS = {
    forall: "all",
    exists: "ex",
    bot: "bot",
    false: "bot",
    not: "not",
    and: "and",
    or: "or",
    iff: "iff"
  };
  function tokenize(s) {
    const toks = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      let hit = null;
      for (const [str, t9] of SYMBOLS)
        if (s.startsWith(str, i)) {
          hit = [str, t9];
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
        toks.push(KEYWORDS[w] ? { t: KEYWORDS[w], pos: i } : { t: "id", v: w, pos: i });
        i += w.length;
        continue;
      }
      throw new ParseError("pe_char", { c, pos: i });
    }
    toks.push({ t: "eof", pos: s.length });
    return toks;
  }
  var isLower = (w) => /^[a-z]/.test(w || "");
  var isUpper = (w) => /^[A-Z]/.test(w || "");
  function makeParser(s) {
    const toks = tokenize(s);
    let p = 0;
    const peek = () => toks[p];
    const next = () => toks[p++];
    const fail = (code, extra) => {
      throw new ParseError(code, Object.assign({ pos: peek().pos }, extra));
    };
    const expect = (t9) => {
      if (peek().t !== t9) fail("pe_expected", { what: t9 });
      return next();
    };
    function iff() {
      const a = imp();
      if (peek().t === "iff") {
        next();
        return Iff(a, iff());
      }
      return a;
    }
    function imp() {
      const a = or();
      if (peek().t === "imp") {
        next();
        return Imp(a, imp());
      }
      return a;
    }
    function or() {
      let a = and();
      while (peek().t === "or") {
        next();
        a = Or(a, and());
      }
      return a;
    }
    function and() {
      let a = unary();
      while (peek().t === "and") {
        next();
        a = And(a, unary());
      }
      return a;
    }
    function unary() {
      const t9 = peek();
      if (t9.t === "not") {
        next();
        return Not(unary());
      }
      if (t9.t === "all" || t9.t === "ex") {
        next();
        const v = next();
        if (v.t !== "id" || !v.v || !isLower(v.v)) {
          p--;
          return fail("pe_var");
        }
        let body;
        if (peek().t === "." || peek().t === ",") {
          next();
          body = iff();
        } else body = unary();
        const b = newBinder();
        return Quant(t9.t, b, v.v, subst(body, v.v, Name(b)));
      }
      if (t9.t === "bot") {
        next();
        return Bot;
      }
      if (t9.t === "(") {
        next();
        const f = iff();
        expect(")");
        return f;
      }
      if (t9.t === "id" && t9.v && isUpper(t9.v)) {
        next();
        let args = [];
        if (peek().t === "(") {
          next();
          args = termList();
          expect(")");
        }
        return Atom(t9.v, args);
      }
      if (t9.t === "id") fail("pe_lowerPred", { w: t9.v });
      if (t9.t === "eof") fail("pe_eof");
      return fail("pe_formula");
    }
    function termList() {
      const a = [term()];
      while (peek().t === ",") {
        next();
        a.push(term());
      }
      return a;
    }
    function term() {
      const t9 = peek();
      if (t9.t !== "id" || !t9.v || !isLower(t9.v)) return fail("pe_term");
      next();
      if (peek().t === "(") {
        next();
        const args = termList();
        expect(")");
        return App(t9.v, args);
      }
      return Name(t9.v);
    }
    return {
      formula() {
        if (peek().t === "eof") fail("pe_empty");
        const f = iff();
        if (peek().t !== "eof") fail("pe_trailing");
        return f;
      },
      term() {
        if (peek().t === "eof") fail("pe_empty");
        const x = term();
        if (peek().t !== "eof") fail("pe_trailing");
        return x;
      }
    };
  }
  var parse = (s) => makeParser(s).formula();
  var parseTerm = (s) => makeParser(s).term();
  function termNames(t9, acc = /* @__PURE__ */ new Set()) {
    if (t9.k === "name") acc.add(t9.n);
    else if (t9.k === "app") t9.args.forEach((a) => termNames(a, acc));
    return acc;
  }
  function freeNames(f, acc = /* @__PURE__ */ new Set(), bound = []) {
    switch (f.k) {
      case "atom":
        f.args.forEach(
          (t9) => termNames(t9).forEach((n) => {
            if (!bound.includes(n)) acc.add(n);
          })
        );
        break;
      case "not":
        freeNames(f.a, acc, bound);
        break;
      case "all":
      case "ex":
        freeNames(f.a, acc, bound.concat(f.v));
        break;
      case "and":
      case "or":
      case "imp":
      case "iff":
        freeNames(f.a, acc, bound);
        freeNames(f.b, acc, bound);
        break;
    }
    return acc;
  }
  function fresh(base2, used) {
    const root = base2.replace(/[0-9']+$/, "") || "x";
    if (!used.has(root)) return root;
    for (let i = 1; ; i++) if (!used.has(root + i)) return root + i;
  }
  function substTerm(t9, x, s) {
    if (t9.k === "name") return t9.n === x ? s : t9;
    if (t9.k === "app")
      return App(
        t9.f,
        t9.args.map((a) => substTerm(a, x, s))
      );
    return t9;
  }
  function subst(f, x, s) {
    switch (f.k) {
      case "atom":
        return Atom(
          f.p,
          f.args.map((a) => substTerm(a, x, s))
        );
      case "not":
        return Not(subst(f.a, x, s));
      case "all":
      case "ex": {
        if (f.v === x) return f;
        if (termNames(s).has(f.v)) {
          const b = newBinder();
          return Quant(f.k, b, f.h, subst(subst(f.a, f.v, Name(b)), x, s));
        }
        return Quant(f.k, f.v, f.h, subst(f.a, x, s));
      }
      case "and":
      case "or":
      case "imp":
      case "iff":
        return { k: f.k, a: subst(f.a, x, s), b: subst(f.b, x, s) };
      default:
        return f;
    }
  }
  function eqName(a, b, ea, eb) {
    const i = ea.lastIndexOf(a), j = eb.lastIndexOf(b);
    return i < 0 && j < 0 ? a === b : i === j;
  }
  function eqTerm(s, t9, ea = [], eb = []) {
    if (s.k === "name") return t9.k === "name" && eqName(s.n, t9.n, ea, eb);
    if (s.k === "tmeta") return t9.k === "tmeta" && s.id === t9.id;
    if (t9.k !== "app") return false;
    return s.f === t9.f && s.args.length === t9.args.length && s.args.every((a, i) => eqTerm(a, t9.args[i], ea, eb));
  }
  function equal(a, b, ea = [], eb = []) {
    if (a.k !== b.k) return false;
    switch (a.k) {
      case "atom": {
        const c = b;
        return a.p === c.p && a.args.length === c.args.length && a.args.every((t9, i) => eqTerm(t9, c.args[i], ea, eb));
      }
      case "bot":
        return true;
      case "fmeta":
        return a.id === b.id;
      case "not":
        return equal(a.a, b.a, ea, eb);
      case "all":
      case "ex": {
        const c = b;
        return equal(a.a, c.a, ea.concat(a.v), eb.concat(c.v));
      }
      default: {
        const c = b;
        return equal(a.a, c.a, ea, eb) && equal(a.b, c.b, ea, eb);
      }
    }
  }
  var openCount = 0;
  var Unifier = class {
    constructor() {
      __publicField(this, "fb", {});
      __publicField(this, "tb", {});
    }
    rf(f) {
      while (f.k === "fmeta" && this.fb[f.id]) f = this.fb[f.id];
      return f;
    }
    rt(t9) {
      while (t9.k === "tmeta" && this.tb[t9.id]) t9 = this.tb[t9.id];
      return t9;
    }
    fullT(t9) {
      t9 = this.rt(t9);
      return t9.k === "app" ? App(
        t9.f,
        t9.args.map((a) => this.fullT(a))
      ) : t9;
    }
    full(f) {
      f = this.rf(f);
      switch (f.k) {
        case "atom":
          return Atom(
            f.p,
            f.args.map((a) => this.fullT(a))
          );
        case "not":
          return Not(this.full(f.a));
        case "all":
        case "ex":
          return Quant(f.k, f.v, f.h, this.full(f.a));
        case "and":
        case "or":
        case "imp":
        case "iff":
          return { k: f.k, a: this.full(f.a), b: this.full(f.b) };
        default:
          return f;
      }
    }
    unify(a, b) {
      const sf = Object.assign({}, this.fb), st = Object.assign({}, this.tb);
      const ok = this.u(a, b);
      if (!ok) {
        this.fb = sf;
        this.tb = st;
      }
      return ok;
    }
    u(a, b) {
      a = this.rf(a);
      b = this.rf(b);
      if (a.k === "fmeta" && b.k === "fmeta" && a.id === b.id) return true;
      if (a.k === "fmeta") return this.bindF(a.id, b);
      if (b.k === "fmeta") return this.bindF(b.id, a);
      if (a.k !== b.k) return false;
      switch (a.k) {
        case "bot":
          return true;
        case "atom": {
          const c = b;
          return a.p === c.p && a.args.length === c.args.length && a.args.every((t9, i) => this.ut(t9, c.args[i]));
        }
        case "not":
          return this.u(a.a, b.a);
        case "all":
        case "ex": {
          const c = b;
          const z = Name("§" + ++openCount);
          return this.u(subst(this.full(a.a), a.v, z), subst(this.full(c.a), c.v, z));
        }
        default: {
          const c = b;
          return this.u(a.a, c.a) && this.u(a.b, c.b);
        }
      }
    }
    ut(s, t9) {
      s = this.rt(s);
      t9 = this.rt(t9);
      if (s.k === "tmeta" && t9.k === "tmeta" && s.id === t9.id) return true;
      if (s.k === "tmeta") return this.bindT(s.id, t9);
      if (t9.k === "tmeta") return this.bindT(t9.id, s);
      if (s.k === "name") return t9.k === "name" && s.n === t9.n;
      if (t9.k !== "app") return false;
      const u = t9;
      return s.f === u.f && s.args.length === u.args.length && s.args.every((a, i) => this.ut(a, u.args[i]));
    }
    bindF(id, f) {
      const v = this.full(f);
      if (occursF(id, v) || [...freeNames(v)].some(isOpen)) return false;
      this.fb[id] = v;
      return true;
    }
    bindT(id, t9) {
      const v = this.fullT(t9);
      if (occursT(id, v) || [...termNames(v)].some(isOpen)) return false;
      this.tb[id] = v;
      return true;
    }
  };
  var isOpen = (n) => n[0] === "§";
  function occursT(id, t9) {
    return t9.k === "tmeta" ? t9.id === id : t9.k === "app" ? t9.args.some((a) => occursT(id, a)) : false;
  }
  function occursF(id, f) {
    switch (f.k) {
      case "fmeta":
        return f.id === id;
      case "atom":
        return f.args.some((t9) => occursT(id, t9));
      case "not":
      case "all":
      case "ex":
        return occursF(id, f.a);
      case "and":
      case "or":
      case "imp":
      case "iff":
        return occursF(id, f.a) || occursF(id, f.b);
      default:
        return false;
    }
  }
  function hasFMeta(f) {
    switch (f.k) {
      case "fmeta":
        return true;
      case "not":
      case "all":
      case "ex":
        return hasFMeta(f.a);
      case "and":
      case "or":
      case "imp":
      case "iff":
        return hasFMeta(f.a) || hasFMeta(f.b);
      default:
        return false;
    }
  }
  function hasTMeta(f) {
    const tm = (t9) => t9.k === "tmeta" || t9.k === "app" && t9.args.some(tm);
    switch (f.k) {
      case "atom":
        return f.args.some(tm);
      case "not":
      case "all":
      case "ex":
        return hasTMeta(f.a);
      case "and":
      case "or":
      case "imp":
      case "iff":
        return hasTMeta(f.a) || hasTMeta(f.b);
      default:
        return false;
    }
  }
  var hasMeta = (f) => hasFMeta(f) || hasTMeta(f);
  var SUB = "₀₁₂₃₄₅₆₇₈₉";
  var sub = (n) => String(n).split("").map((d) => SUB[+d] || d).join("");
  var metaLabel = (id) => {
    const [box, l] = String(id).split(".");
    return (l || "φ") + sub(box.replace(/\D/g, ""));
  };
  function showTerm(t9, env = {}) {
    if (t9.k === "name") return env[t9.n] || t9.n;
    if (t9.k === "tmeta") return metaLabel(t9.id);
    return t9.f + "(" + t9.args.map((a) => showTerm(a, env)).join(",") + ")";
  }
  var SYM = { iff: "↔", imp: "→", or: "∨", and: "∧" };
  function show(f, ctx = 0, env = {}) {
    switch (f.k) {
      case "atom":
        return f.p + (f.args.length ? "(" + f.args.map((t9) => showTerm(t9, env)).join(",") + ")" : "");
      case "bot":
        return "⊥";
      case "fmeta":
        return metaLabel(f.id);
      case "not":
        return "¬" + show(f.a, 4, env);
      case "all":
      case "ex": {
        const taken = /* @__PURE__ */ new Set();
        freeNames(f.a).forEach((n) => {
          if (n !== f.v) taken.add(env[n] || n);
        });
        const base2 = f.h || "x";
        let name = base2;
        for (let i = 1; taken.has(name); i++) name = base2 + i;
        return (f.k === "all" ? "∀" : "∃") + name + " " + show(f.a, 4, Object.assign({}, env, { [f.v]: name }));
      }
      default: {
        const side2 = (c, isLeft) => {
          if (!BIN[c.k]) return show(c, 4, env);
          const chain = c.k === f.k && f.k !== "iff" && (f.k === "imp" ? !isLeft : isLeft);
          return chain ? show(c, 0, env) : "(" + show(c, 0, env) + ")";
        };
        const s = side2(f.a, true) + " " + SYM[f.k] + " " + side2(f.b, false);
        return ctx > 0 ? "(" + s + ")" : s;
      }
    }
  }

  // src/rules.ts
  var rules_exports = {};
  __export(rules_exports, {
    ORDER: () => ORDER,
    R: () => R,
    ports: () => ports
  });
  var { And: And2, Or: Or2, Imp: Imp2, Iff: Iff2, Not: Not2, Bot: Bot2, Quant: Quant2, Name: Name2, subst: subst2, hasFMeta: hasFMeta2, hasMeta: hasMeta2, isQ: isQ2 } = logic_exports;
  var R = {};
  var ORDER = [];
  var def = (r) => {
    R[r.id] = Object.assign({ ins: 0, regions: [], prop: null }, r);
    ORDER.push(r.id);
  };
  def({
    id: "andI",
    label: "∧I",
    cat: "and",
    mini: "φ ∧ ψ",
    help: { prem: [["φ"], ["ψ"]], concl: "φ ∧ ψ" },
    ins: 2,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: p, in1: q, out: And2(p, q) };
    }
  });
  def({
    id: "andE1",
    label: "∧E₁",
    cat: "and",
    mini: "→ φ",
    help: { prem: [["φ ∧ ψ"]], concl: "φ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: And2(p, q), out: p };
    }
  });
  def({
    id: "andE2",
    label: "∧E₂",
    cat: "and",
    mini: "→ ψ",
    help: { prem: [["φ ∧ ψ"]], concl: "ψ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: And2(p, q), out: q };
    }
  });
  def({
    id: "impI",
    label: "→I",
    cat: "imp",
    mini: "φ → ψ",
    help: { prem: [["ψ", "φ"]], concl: "φ → ψ" },
    regions: [{ hyp: true }],
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { r0h: p, r0in: q, out: Imp2(p, q) };
    }
  });
  def({
    id: "impE",
    label: "→E",
    cat: "imp",
    mini: "→ ψ",
    help: { prem: [["φ → ψ"], ["φ"]], concl: "ψ" },
    ins: 2,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: Imp2(p, q), in1: p, out: q };
    }
  });
  def({
    id: "orI1",
    label: "∨I₁",
    cat: "or",
    mini: "φ ∨ ψ",
    help: { prem: [["φ"]], concl: "φ ∨ ψ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: p, out: Or2(p, q) };
    }
  });
  def({
    id: "orI2",
    label: "∨I₂",
    cat: "or",
    mini: "φ ∨ ψ",
    help: { prem: [["ψ"]], concl: "φ ∨ ψ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: q, out: Or2(p, q) };
    }
  });
  def({
    id: "orE",
    label: "∨E",
    cat: "or",
    mini: "φ ∨ ψ ⇒",
    help: { prem: [["φ ∨ ψ"], ["χ", "φ"], ["χ", "ψ"]], concl: "χ" },
    ins: 1,
    regions: [{ hyp: true }, { hyp: true }],
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ"), c = m.f("χ");
      return { in0: Or2(p, q), r0h: p, r0in: c, r1h: q, r1in: c, out: c };
    }
  });
  def({
    id: "notI",
    label: "¬I",
    cat: "not",
    mini: "¬φ",
    help: { prem: [["⊥", "φ"]], concl: "¬φ" },
    regions: [{ hyp: true }],
    schema: (m) => {
      const p = m.f("φ");
      return { r0h: p, r0in: Bot2, out: Not2(p) };
    }
  });
  def({
    id: "notE",
    label: "¬E",
    cat: "not",
    mini: "⊥",
    help: { prem: [["¬φ"], ["φ"]], concl: "⊥" },
    ins: 2,
    schema: (m) => {
      const p = m.f("φ");
      return { in0: Not2(p), in1: p, out: Bot2 };
    }
  });
  def({
    id: "botE",
    label: "⊥E",
    cat: "not",
    mini: "⊥ ⇒ φ",
    help: { prem: [["⊥"]], concl: "φ" },
    ins: 1,
    schema: (m) => ({ in0: Bot2, out: m.f("φ") })
  });
  def({
    id: "notNotE",
    label: "¬¬E",
    cat: "not",
    mini: "¬¬φ ⇒ φ",
    help: { prem: [["¬¬φ"]], concl: "φ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ");
      return { in0: Not2(Not2(p)), out: p };
    }
  });
  def({
    id: "allI",
    label: "∀I",
    cat: "quant",
    mini: "∀x φ",
    help: { prem: [["φ(y)"]], concl: "∀x φ(x)", side: "fresh" },
    regions: [{ eigen: true }],
    schema: (m) => ({ r0in: m.f("φ"), out: m.f("ψ") }),
    prop({ P, U, box }) {
      const y = box.eigen[0];
      const o = U.full(P.out);
      if (o.k === "all" && !hasFMeta2(o.a)) {
        return U.unify(P.r0in, subst2(o.a, o.v, Name2(y))) ? "done" : { err: "e_noInst", args: { p: show(o), g: show(U.full(P.r0in)) } };
      }
      if (o.k !== "fmeta" && o.k !== "all")
        return { err: "e_needForm", args: { port: "out", form: "∀x φ(x)", f: show(o) } };
      const i = U.full(P.r0in);
      if (hasMeta2(i)) return "wait";
      const b = newBinder();
      return U.unify(P.out, Quant2("all", b, "x", subst2(i, y, Name2(b)))) ? "done" : { err: "e_conflict" };
    }
  });
  def({
    id: "allE",
    label: "∀E",
    cat: "quant",
    mini: "→ φ(t)",
    help: { prem: [["∀x φ(x)"]], concl: "φ(t)" },
    ins: 1,
    schema: (m) => ({ in0: m.f("φ"), out: m.f("ψ") }),
    prop({ P, U, m }) {
      const a = U.full(P.in0);
      if (a.k === "fmeta" || a.k === "all" && hasFMeta2(a.a)) return "wait";
      if (a.k !== "all") return { err: "e_needForm", args: { port: "in0", form: "∀x φ(x)", f: show(a) } };
      return U.unify(P.out, subst2(a.a, a.v, m.t("t"))) ? "done" : { err: "e_noInst", args: { p: show(a), g: show(U.full(P.out)) } };
    }
  });
  def({
    id: "exI",
    label: "∃I",
    cat: "quant",
    mini: "∃x φ",
    help: { prem: [["φ(t)"]], concl: "∃x φ(x)" },
    ins: 1,
    schema: (m) => ({ in0: m.f("φ"), out: m.f("ψ") }),
    prop({ P, U, m }) {
      const o = U.full(P.out);
      if (o.k === "fmeta" || o.k === "ex" && hasFMeta2(o.a)) return "wait";
      if (o.k !== "ex") return { err: "e_needForm", args: { port: "out", form: "∃x φ(x)", f: show(o) } };
      return U.unify(P.in0, subst2(o.a, o.v, m.t("t"))) ? "done" : { err: "e_noInst", args: { p: show(o), g: show(U.full(P.in0)) } };
    }
  });
  def({
    id: "exE",
    label: "∃E",
    cat: "quant",
    mini: "∃x φ ⇒",
    help: { prem: [["∃x φ(x)"], ["χ", "φ(y)"]], concl: "χ", side: "fresh" },
    ins: 1,
    regions: [{ hyp: true, eigen: true }],
    schema: (m) => {
      const c = m.f("χ");
      return { in0: m.f("φ"), r0h: m.f("ψ"), r0in: c, out: c };
    },
    prop({ P, U, box }) {
      const a = U.full(P.in0);
      if (a.k === "fmeta" || a.k === "ex" && hasFMeta2(a.a)) return "wait";
      if (a.k !== "ex") return { err: "e_needForm", args: { port: "in0", form: "∃x φ(x)", f: show(a) } };
      return U.unify(P.r0h, subst2(a.a, a.v, Name2(box.eigen[0]))) ? "done" : { err: "e_conflict" };
    }
  });
  def({
    id: "lem",
    label: "TE",
    cat: "adv",
    derived: true,
    mini: "φ ∨ ¬φ",
    help: { prem: [], concl: "φ ∨ ¬φ" },
    ins: 0,
    schema: (m) => {
      const p = m.f("φ");
      return { out: Or2(p, Not2(p)) };
    }
  });
  var negQuant = (from, to, formIn, formOut) => ({ P, U }) => {
    const a = U.full(P.in0), o = U.full(P.out);
    if (a.k !== "fmeta") {
      if (a.k !== "not" || a.a.k !== from && a.a.k !== "fmeta")
        return { err: "e_needForm", args: { port: "in0", form: formIn, f: show(a) } };
      const q = a.a;
      if (isQ2(q) && q.k === from && !hasFMeta2(q.a)) {
        const b = newBinder();
        return U.unify(P.out, Quant2(to, b, q.h, Not2(subst2(q.a, q.v, Name2(b))))) ? "done" : { err: "e_conflict" };
      }
    }
    if (o.k !== "fmeta") {
      if (!isQ2(o) || o.k !== to || o.a.k !== "not" && o.a.k !== "fmeta")
        return { err: "e_needForm", args: { port: "out", form: formOut, f: show(o) } };
      const body = o.a;
      if (body.k === "not" && !hasFMeta2(body)) {
        const b = newBinder();
        return U.unify(P.in0, Not2(Quant2(from, b, o.h, subst2(body.a, o.v, Name2(b))))) ? "done" : { err: "e_conflict" };
      }
    }
    return "wait";
  };
  def({
    id: "notAllE",
    label: "¬∀",
    cat: "adv",
    derived: true,
    mini: "→ ∃x ¬φ",
    help: { prem: [["¬∀x φ(x)"]], concl: "∃x ¬φ(x)" },
    ins: 1,
    schema: (m) => ({ in0: m.f("φ"), out: m.f("ψ") }),
    prop: negQuant("all", "ex", "¬∀x φ(x)", "∃x ¬φ(x)")
  });
  def({
    id: "notExE",
    label: "¬∃",
    cat: "adv",
    derived: true,
    mini: "→ ∀x ¬φ",
    help: { prem: [["¬∃x φ(x)"]], concl: "∀x ¬φ(x)" },
    ins: 1,
    schema: (m) => ({ in0: m.f("φ"), out: m.f("ψ") }),
    prop: negQuant("ex", "all", "¬∃x φ(x)", "∀x ¬φ(x)")
  });
  def({
    id: "contrap",
    label: "CP",
    cat: "adv",
    derived: true,
    mini: "→ ¬ψ → ¬φ",
    help: { prem: [["φ → ψ"]], concl: "¬ψ → ¬φ" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: Imp2(p, q), out: Imp2(Not2(q), Not2(p)) };
    }
  });
  def({
    id: "iffE",
    label: "↔E",
    cat: "adv",
    mini: "→ (φ → ψ) ∧ (ψ → φ)",
    help: { prem: [["φ ↔ ψ"]], concl: "(φ → ψ) ∧ (ψ → φ)" },
    ins: 1,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: Iff2(p, q), out: And2(Imp2(p, q), Imp2(q, p)) };
    }
  });
  def({
    id: "iffI",
    label: "↔I",
    cat: "adv",
    mini: "φ ↔ ψ",
    help: { prem: [["φ → ψ"], ["ψ → φ"]], concl: "φ ↔ ψ" },
    ins: 2,
    schema: (m) => {
      const p = m.f("φ"), q = m.f("ψ");
      return { in0: Imp2(p, q), in1: Imp2(q, p), out: Iff2(p, q) };
    }
  });
  function ports(rule) {
    const ins = [];
    for (let i = 0; i < rule.ins; i++) ins.push("in" + i);
    const regs = rule.regions.map((r, k) => ({
      hyp: r.hyp ? "r" + k + "h" : null,
      input: "r" + k + "in",
      eigen: !!r.eigen
    }));
    return { ins, regs };
  }

  // src/graph.ts
  var EIGEN_NAMES = ["y", "z", "u", "v", "w", "x"];
  var FIXED = /* @__PURE__ */ new Set(["prem", "goal"]);
  var SAVE_VERSION = 1;
  var isInput = (port) => /^in\d$|^r\din$/.test(port);
  var isSource = (port) => port === "out" || /^r\dh$/.test(port);
  function boundHints(f, set) {
    if (isQ(f)) set.add(f.h);
    if ("a" in f) boundHints(f.a, set);
    if ("b" in f) boundHints(f.b, set);
  }
  var Graph = class _Graph {
    constructor(premises, goal) {
      __publicField(this, "nid", 0);
      __publicField(this, "boxes", {});
      __publicField(this, "order", []);
      __publicField(this, "wires", []);
      __publicField(this, "goalId");
      __publicField(this, "manual", false);
      __publicField(this, "setupIds", []);
      premises.forEach((f, i) => this.make({ rule: "prem", f, label: "P" + (i + 1), x: 40 + i * 230, y: 30 }));
      const gx = Math.max(40, premises.length * 230 / 2 - 60);
      this.goalId = this.make({ rule: "goal", f: goal, x: gx, y: 560 }).id;
    }
    static fromStrings(prem, goal) {
      return new _Graph(prem.map(parse), parse(goal));
    }
    // Niveau, avec éventuellement un canevas préparé (tutoriels) :
    // setup = { boxes:[{ rule, x, y, w, h, in:[indice, cadre], pins:{ port: 'formule' } }], wires:[[de, port, vers, port]] }
    // Une référence de boîte est un indice dans setup.boxes, 'P1', 'P2'… ou 'G'.
    static fromLevel(lv) {
      const g2 = _Graph.fromStrings(lv.premises, lv.goal);
      g2.manual = !!lv.manual;
      g2.setupIds = [];
      if (!lv.setup) return g2;
      const prem = g2.order.filter((id) => g2.boxes[id].rule === "prem");
      const ref = (r) => r === "G" ? g2.goalId : typeof r === "string" ? prem[+r.slice(1) - 1] : g2.setupIds[r];
      (lv.setup.boxes || []).forEach((sb) => {
        const b = g2.addBox(sb.rule, sb.x, sb.y);
        if (sb.w) b.w = sb.w;
        if (sb.h) b.h = sb.h;
        if (sb.in) b.parent = g2.setupIds[sb.in[0]] + ":" + (sb.in[1] || 0);
        if (sb.pins) Object.entries(sb.pins).forEach(([port, f]) => b.pins[port] = parse(f));
        g2.setupIds.push(b.id);
      });
      (lv.setup.wires || []).forEach(([a, pa, b, pb]) => {
        const r = g2.connect({ box: ref(a), port: pa }, { box: ref(b), port: pb });
        if (!r.ok && typeof console !== "undefined") console.warn("setup", lv.id, r);
      });
      return g2;
    }
    make(o) {
      const id = "b" + ++this.nid;
      const b = Object.assign({ id, x: 0, y: 0, w: 0, h: 0, parent: null, eigen: [], pins: {} }, o);
      this.boxes[id] = b;
      this.order.push(id);
      return b;
    }
    // ---------- Construction ----------
    // noms à éviter pour une nouvelle variable propre : noms libres, variables propres déjà
    // prises, et noms des variables liées de l'énoncé (« soit y » à côté de ∀y prêterait à confusion)
    usedNames() {
      const used = /* @__PURE__ */ new Set();
      for (const id of this.order) {
        const b = this.boxes[id];
        if (b.f) {
          freeNames(b.f, used);
          boundHints(b.f, used);
        }
        Object.values(b.pins).forEach((f) => freeNames(f, used));
        b.eigen.forEach((y) => y && used.add(y));
      }
      return used;
    }
    addBox(ruleId, x, y) {
      const rule = R[ruleId];
      const used = this.usedNames();
      const eigen = rule.regions.map((r) => {
        if (!r.eigen) return null;
        const y0 = EIGEN_NAMES.find((n) => !used.has(n)) || fresh("y", used);
        used.add(y0);
        return y0;
      });
      const framed = rule.regions.length > 0;
      return this.make({ rule: ruleId, x, y, eigen, w: framed ? 230 * rule.regions.length : 0, h: framed ? 190 : 0 });
    }
    removeBox(id) {
      const b = this.boxes[id];
      if (!b || b.rule === "prem" || b.rule === "goal") return false;
      for (const c of this.order) if (this.boxes[c].parent?.split(":")[0] === id) this.boxes[c].parent = b.parent;
      this.wires = this.wires.filter((w) => w.from.box !== id && w.to.box !== id);
      delete this.boxes[id];
      this.order = this.order.filter((x) => x !== id);
      return true;
    }
    descendants(id) {
      const out = [];
      const inside2 = (b) => {
        let r = b.parent;
        while (r) {
          const owner = r.split(":")[0];
          if (owner === id) return true;
          r = this.boxes[owner].parent;
        }
        return false;
      };
      for (const c of this.order) if (c !== id && inside2(this.boxes[c])) out.push(c);
      return out;
    }
    moveBox(id, dx, dy) {
      [id, ...this.descendants(id)].forEach((c) => {
        this.boxes[c].x += dx;
        this.boxes[c].y += dy;
      });
    }
    depth(id) {
      let d = 0, r = this.boxes[id].parent;
      while (r) {
        d++;
        r = this.boxes[r.split(":")[0]].parent;
      }
      return d;
    }
    // ---------- Portée ----------
    /** Emplacement d'un port : le cadre où il se trouve (« b3:0 »), ou null au niveau principal. */
    loc(box, port) {
      return /^r\d/.test(port) ? box + ":" + port[1] : this.boxes[box].parent;
    }
    // le cadre a contient-il (ou est-il) le cadre r ?
    contains(a, r) {
      if (a === null) return true;
      while (r) {
        if (r === a) return true;
        r = this.boxes[r.split(":")[0]].parent;
      }
      return false;
    }
    wireInto(box, port) {
      return this.wires.find((w) => w.to.box === box && w.to.port === port);
    }
    inputsOf(b) {
      if (b.rule === "prem") return [];
      if (b.rule === "goal") return ["in0"];
      const p = ports(R[b.rule]);
      return p.ins.concat(p.regs.map((r) => r.input));
    }
    // la boîte s dépend-elle (par ses entrées) de la boîte t ?
    dependsOn(s, t9, seen = /* @__PURE__ */ new Set()) {
      if (s === t9) return true;
      if (seen.has(s)) return false;
      seen.add(s);
      return this.inputsOf(this.boxes[s]).some((p) => {
        const w = this.wireInto(s, p);
        return !!w && w.from.port === "out" && this.dependsOn(w.from.box, t9, seen);
      });
    }
    // ---------- Résolution ----------
    solve() {
      const U = new Unifier();
      const P = {};
      const errors = { box: {}, wire: {} };
      const metas = (id) => ({
        f: (l) => FMeta(id + "." + l),
        t: (l) => TMeta(id + "." + l)
      });
      for (const id of this.order) {
        const b = this.boxes[id];
        if (b.rule === "prem") P[id] = { out: b.f };
        else if (b.rule === "goal") P[id] = { in0: b.f };
        else P[id] = R[b.rule].schema(metas(id), b);
      }
      for (const id of this.order) {
        for (const [port, f] of Object.entries(this.boxes[id].pins)) {
          if (P[id][port] && !U.unify(P[id][port], f))
            errors.box[id] = { err: "e_pin", args: { f: show(f), g: show(U.full(P[id][port])) } };
        }
      }
      const manualWires = [];
      for (const w of this.wires) {
        if (!this.contains(this.loc(w.from.box, w.from.port), this.loc(w.to.box, w.to.port))) {
          errors.wire[w.id] = { err: "e_scope" };
          continue;
        }
        if (this.manual) {
          manualWires.push(w);
          continue;
        }
        const a = P[w.from.box][w.from.port], c = P[w.to.box][w.to.port];
        if (!U.unify(a, c))
          errors.wire[w.id] = { err: "e_mismatch", args: { a: show(U.full(a)), b: show(U.full(c)) } };
      }
      const state2 = {};
      for (let changed2 = true, guard = 0; changed2 && guard < 50; guard++) {
        changed2 = false;
        for (const id of this.order) {
          const b = this.boxes[id], rule = R[b.rule];
          if (!rule || !rule.prop || state2[id] === "done" || state2[id] === "err") continue;
          const r = rule.prop({ P: P[id], U, m: metas(id), box: b });
          if (r === "done") {
            state2[id] = "done";
            changed2 = true;
          } else if (r !== "wait") {
            state2[id] = "err";
            errors.box[id] = r;
          } else state2[id] = "wait";
        }
      }
      for (const w of manualWires) {
        const a = U.full(P[w.from.box][w.from.port]), c = U.full(P[w.to.box][w.to.port]);
        if (hasMeta(a) || hasMeta(c))
          errors.wire[w.id] = { err: "e_manualOpen", args: { f: show(hasMeta(a) ? a : c) } };
        else if (!equal(a, c)) errors.wire[w.id] = { err: "e_mismatch", args: { a: show(a), b: show(c) } };
      }
      const pending = Object.keys(state2).filter((id) => state2[id] === "wait");
      for (const id of this.order) {
        const b = this.boxes[id];
        if (errors.box[id] || !b.eigen.some(Boolean)) continue;
        const y = b.eigen[0], R0 = id + ":0";
        const bad = [];
        const fv = (f) => freeNames(U.full(f)).has(y);
        if (fv(P[id].out)) bad.push(show(U.full(P[id].out)));
        if (b.rule === "exE" && fv(P[id].in0)) bad.push(show(U.full(P[id].in0)));
        this.sources(id, "r0in", errors).forEach((s) => {
          if (s.port !== "out" && this.contains(R0, this.loc(s.box, s.port))) return;
          const f = P[s.box][s.port];
          if (fv(f)) bad.push(show(U.full(f)));
        });
        if (bad.length) errors.box[id] = { err: "e_eigen", args: { y, f: bad[0] } };
      }
      return { U, P, errors, pending };
    }
    // hypothèses et prémisses dont dépend une entrée
    sources(box, port, errors, acc = [], seen = /* @__PURE__ */ new Set()) {
      const w = this.wireInto(box, port);
      if (!w || errors && errors.wire[w.id]) return acc;
      const key = w.from.box + "/" + w.from.port;
      if (seen.has(key)) return acc;
      seen.add(key);
      const src = this.boxes[w.from.box];
      if (w.from.port !== "out" || src.rule === "prem") acc.push(w.from);
      else this.inputsOf(src).forEach((p) => this.sources(src.id, p, errors, acc, seen));
      return acc;
    }
    // ---------- Fils ----------
    connect(a, b) {
      let from = a, to = b;
      if (isInput(a.port) && isSource(b.port)) {
        from = b;
        to = a;
      }
      if (!isSource(from.port) || !isInput(to.port)) return { ok: false, err: "e_direction" };
      if (from.box === to.box && from.port === "out") return { ok: false, err: "e_cycle" };
      if (!this.contains(this.loc(from.box, from.port), this.loc(to.box, to.port))) {
        return { ok: false, err: from.port === "out" ? "e_scopeOut" : "e_scope" };
      }
      if (from.port === "out" && this.dependsOn(from.box, to.box)) return { ok: false, err: "e_cycle" };
      const before = this.solve();
      const old = this.wireInto(to.box, to.port);
      const keep = this.wires;
      const w = { id: "w" + ++this.nid, from, to };
      this.wires = this.wires.filter((x) => x !== old).concat(w);
      const after = this.solve();
      const fresh2 = after.errors.wire[w.id] || Object.keys(after.errors.box).filter((k) => !before.errors.box[k]).map((k) => after.errors.box[k])[0];
      if (fresh2) {
        this.wires = keep;
        return { ok: false, ...fresh2 };
      }
      return { ok: true, wire: w };
    }
    disconnect(wireId) {
      this.wires = this.wires.filter((w) => w.id !== wireId);
    }
    /** Impose (ou, sans f, retire) la formule d'un port ; refusé si elle crée une erreur. */
    pin(box, port, f) {
      const b = this.boxes[box];
      const before = this.solve();
      const old = b.pins[port];
      if (f) b.pins[port] = f;
      else delete b.pins[port];
      const after = this.solve();
      const fresh2 = Object.keys(after.errors.box).filter((k) => !before.errors.box[k]).map((k) => after.errors.box[k])[0] || Object.keys(after.errors.wire).filter((k) => !before.errors.wire[k]).map((k) => after.errors.wire[k])[0];
      if (fresh2 && f) {
        if (old) b.pins[port] = old;
        else delete b.pins[port];
        return { ok: false, ...fresh2 };
      }
      return { ok: true };
    }
    // Une formule refusée par pin() l'est-elle à cause de fils déjà branchés ?
    // Renvoie la liste des fils à retirer pour qu'elle soit acceptée (les autres fils de la
    // boîte sont gardés s'ils restent compatibles), ou null si la formule contredit la règle
    // de la boîte elle-même. Le graphe est laissé exactement dans son état d'origine.
    pinConflicts(box, port, f) {
      const b = this.boxes[box];
      const keepWires = this.wires, keepPin = b.pins[port];
      const mine = keepWires.filter((w) => w.from.box === box || w.to.box === box);
      this.wires = keepWires.filter((w) => !mine.includes(w));
      let bad = null;
      if (this.pin(box, port, f).ok) {
        bad = [];
        for (const w of mine) {
          const before = this.solve();
          this.wires.push(w);
          const after = this.solve();
          const fresh2 = after.errors.wire[w.id] || Object.keys(after.errors.box).some((k) => !before.errors.box[k]) || Object.keys(after.errors.wire).some((k) => !before.errors.wire[k]);
          if (fresh2) {
            this.wires.pop();
            bad.push(w.id);
          }
        }
      }
      this.wires = keepWires;
      if (keepPin) b.pins[port] = keepPin;
      else delete b.pins[port];
      return bad;
    }
    /** Entrées non reliées de toutes les boîtes, « À montrer » comprise, reliées à la preuve ou non. */
    unlinkedInputs() {
      const list2 = [];
      for (const id of this.order)
        for (const port of this.inputsOf(this.boxes[id])) if (!this.wireInto(id, port)) list2.push({ box: id, port });
      return list2;
    }
    // ---------- État de la preuve ----------
    status(sol = this.solve()) {
      const reach = /* @__PURE__ */ new Set(), missing = [], bad = [];
      const visit = (id) => {
        if (reach.has(id)) return;
        reach.add(id);
        if (sol.errors.box[id]) bad.push(id);
        if (sol.pending.includes(id)) bad.push(id);
        for (const p of this.inputsOf(this.boxes[id])) {
          const w = this.wireInto(id, p);
          if (!w) {
            missing.push({ box: id, port: p });
            continue;
          }
          if (sol.errors.wire[w.id]) bad.push(w.id);
          visit(w.from.box);
        }
      };
      visit(this.goalId);
      return { reach, missing, bad, complete: missing.length === 0 && bad.length === 0 };
    }
    toJSON() {
      return {
        nid: this.nid,
        boxes: this.boxes,
        order: this.order,
        wires: this.wires,
        goalId: this.goalId,
        manual: !!this.manual
      };
    }
    static fromJSON(o) {
      const g2 = Object.create(_Graph.prototype);
      Object.assign(g2, JSON.parse(JSON.stringify(o)));
      return g2;
    }
    // ---------- Enregistrement durable ----------
    // Forme stable pour le stockage du navigateur : les formules imposées y sont écrites en
    // texte (relues avec L.parse), les hypothèses et le but n'y sont pas (ils viennent du niveau).
    serialize() {
      const boxes = {};
      for (const id of this.order) {
        const b = this.boxes[id];
        const o = { rule: b.rule, x: b.x, y: b.y, w: b.w, h: b.h };
        if (b.z != null) o.z = b.z;
        if (!FIXED.has(b.rule)) {
          o.parent = b.parent;
          o.eigen = b.eigen;
          o.pins = Object.fromEntries(Object.entries(b.pins).map(([port, f]) => [port, show(f)]));
        }
        boxes[id] = o;
      }
      const wires = this.wires.map((w) => ({ id: w.id, from: { ...w.from }, to: { ...w.to } }));
      return { v: SAVE_VERSION, nid: this.nid, order: this.order.slice(), boxes, wires };
    }
    /**
     * Reconstruit une preuve enregistrée (serialize) sur le graphe neuf d'un même énoncé
     * (Graph.fromLevel). Renvoie null si l'enregistrement ne correspond pas à cet énoncé
     * (niveau modifié depuis) ou s'il est abîmé : on repart alors de zéro.
     */
    static restore(base2, data) {
      if (!data || data.v !== SAVE_VERSION || !Array.isArray(data.order) || !data.boxes) return null;
      const fixed = base2.order.filter((id) => FIXED.has(base2.boxes[id].rule));
      const inData = (id) => data.boxes[id] && data.boxes[id].rule === base2.boxes[id].rule;
      if (!fixed.every(inData) || fixed.length !== data.order.filter((id) => FIXED.has(data.boxes[id]?.rule)).length) {
        return null;
      }
      const boxes = {};
      try {
        for (const id of data.order) {
          const o = data.boxes[id];
          if (!o) return null;
          const pos = { x: +o.x || 0, y: +o.y || 0, w: +o.w || 0, h: +o.h || 0 };
          if (o.z != null) pos.z = +o.z;
          if (fixed.includes(id)) {
            boxes[id] = Object.assign(base2.boxes[id], pos);
            continue;
          }
          if (!R[o.rule]) return null;
          const pins = Object.fromEntries(Object.entries(o.pins || {}).map(([port, f]) => [port, parse(f)]));
          boxes[id] = { id, rule: o.rule, ...pos, parent: o.parent || null, eigen: o.eigen || [], pins };
        }
      } catch {
        return null;
      }
      const known = (id) => !!boxes[id];
      const wires = (data.wires || []).filter((w) => w && w.from && w.to);
      if (!wires.every((w) => known(w.from.box) && known(w.to.box))) return null;
      if (!Object.values(boxes).every((b) => !b.parent || known(b.parent.split(":")[0]))) return null;
      const g2 = base2;
      g2.boxes = boxes;
      g2.order = data.order.slice();
      g2.wires = wires.map((w) => ({ id: w.id, from: { ...w.from }, to: { ...w.to } }));
      g2.nid = Math.max(base2.nid, +data.nid || 0);
      g2.setupIds = [];
      return g2;
    }
  };

  // src/levels.ts
  var globalND = () => {
    const g2 = globalThis;
    return g2.ND ?? (g2.ND = {});
  };
  var levelIndex = () => globalND().levelIndex ?? { chapters: [] };
  var loaded = {};
  function addLevel(lv) {
    if (!lv || !lv.id) {
      console.error("Niveau sans identifiant :", lv);
      return;
    }
    if (loaded[lv.id]) console.warn("Identifiant de niveau en double :", lv.id);
    loaded[lv.id] = lv;
  }
  var chapterLevels = (c) => c.themes ? c.themes.flatMap((th) => th.levels) : c.levels || [];
  function files() {
    return levelIndex().chapters.flatMap(
      (c) => chapterLevels(c).map((id) => ({ id, ch: c.id, src: `levels/${c.dir}/${id}.js` }))
    );
  }
  var STAR_STEPS = [6, 11, 16, 21];
  var starsFor = (boxes, intuitions) => {
    const score = boxes + 5 * intuitions;
    return 1 + STAR_STEPS.filter((step) => score > step).length;
  };
  function assemble() {
    LV.chapters.length = 0;
    LV.levels.length = 0;
    LV.missing.length = 0;
    for (const c of levelIndex().chapters) {
      LV.chapters.push({
        id: c.id,
        title: c.title,
        bonus: !!c.bonus,
        rules: c.rules || [],
        themes: (c.themes || []).map((th) => th.title),
        unlockAfter: c.unlockAfter
      });
      const themeOf = {};
      (c.themes || []).forEach((th, k) => th.levels.forEach((id) => themeOf[id] = k));
      for (const id of chapterLevels(c)) {
        if (!loaded[id]) {
          LV.missing.push(`levels/${c.dir}/${id}.js`);
          continue;
        }
        const lv = loaded[id];
        lv.ch = c.id;
        lv.bonus = !!c.bonus;
        if (id in themeOf) lv.theme = themeOf[id];
        if (lv.manual === void 0) lv.manual = !!c.manual;
        LV.levels.push(lv);
      }
    }
    if (LV.missing.length) console.error("Niveaux introuvables :", LV.missing.join(", "));
    for (const k of Object.keys(LV.byId)) delete LV.byId[k];
    LV.levels.forEach((lv) => LV.byId[lv.id] = lv);
    let prev = null;
    for (const lv of LV.levels) {
      if (lv.bonus) {
        lv.req = [];
        continue;
      }
      let req = Array.isArray(lv.requires) ? lv.requires : prev ? [prev] : [];
      req = req.filter((r) => {
        if (LV.byId[r]) return true;
        console.error(`Niveau « ${lv.id} » : prérequis inconnu « ${r} »`);
        return false;
      });
      lv.req = req;
      if (!lv.optional) prev = lv.id;
    }
    const memo = {};
    const anc = (id, stack = []) => {
      if (memo[id]) return memo[id];
      if (stack.includes(id)) {
        console.error("Cycle dans les prérequis :", stack.concat(id).join(" → "));
        return /* @__PURE__ */ new Set();
      }
      const set = /* @__PURE__ */ new Set();
      LV.byId[id].req.forEach((r) => {
        set.add(r);
        anc(r, stack.concat(id)).forEach((x) => set.add(x));
      });
      return memo[id] = set;
    };
    LV.levels.forEach((lv) => lv.ancestors = anc(lv.id));
    const base2 = new Set(LV.levels.filter((l) => !l.bonus).map((l) => l.id));
    LV.levels.forEach((lv) => {
      if (lv.bonus) lv.ancestors = base2;
    });
  }
  var baseCount = (done) => LV.levels.filter((l) => !l.bonus && done.has(l.id)).length;
  var bonusThreshold = () => {
    const c = LV.chapters.find((ch) => ch.bonus);
    return c && c.unlockAfter != null ? c.unlockAfter : LV.levels.filter((l) => !l.bonus && !l.optional).length;
  };
  var baseDone = (done) => LV.chapters.some((c) => c.bonus && c.unlockAfter != null) ? baseCount(done) >= bonusThreshold() : LV.levels.every((l) => l.bonus || l.optional || done.has(l.id));
  var layoutCache = /* @__PURE__ */ new Map();
  function layout(geometryFor = () => ({ slot: 122, row: 84, nodeH: 56, gap: 12 }), maxWidth = Infinity) {
    const key = String(geometryFor) + maxWidth;
    if (!layoutCache.has(key)) layoutCache.set(key, computeLayout(geometryFor, maxWidth));
    return layoutCache.get(key);
  }
  function computeLayout(geometryFor, maxWidth) {
    const levels2 = LV.levels.filter((l) => !l.bonus);
    const kids = {};
    levels2.forEach((l) => l.req.forEach((r) => (kids[r] = kids[r] || []).push(l.id)));
    const height = {};
    const hOf = (id) => height[id] !== void 0 ? height[id] : height[id] = Math.max(-1, ...(kids[id] || []).map(hOf)) + 1;
    const rank = {};
    levels2.forEach((l, i) => {
      hOf(l.id);
      rank[l.id] = i;
    });
    const chIndex = (id) => LV.chapters.findIndex((c) => c.id === LV.byId[id].ch);
    const layer = {}, layers = [];
    let left = levels2.map((l) => l.id);
    while (left.length) {
      const k = layers.length;
      const before = (id) => left.some((o) => chIndex(o) < chIndex(id));
      const ready = left.filter(
        (id) => LV.byId[id].req.every((r) => layer[r] !== void 0 && layer[r] < k) && !before(id)
      );
      ready.sort((a, b) => rank[a] - rank[b]);
      const row = ready.slice(0, maxWidth);
      row.forEach((id) => layer[id] = k);
      layers.push(row);
      left = left.filter((id) => layer[id] === void 0);
    }
    const x = {};
    const place = () => layers.forEach((row) => row.forEach((id, i) => x[id] = i - (row.length - 1) / 2));
    place();
    const avg = (ids) => ids.length ? ids.reduce((a, id) => a + x[id], 0) / ids.length : null;
    const leaf = (id) => !(kids[id] || []).length;
    const outside = (row, key) => {
      const inner = row.filter((id) => !leaf(id)), leaves = row.filter(leaf);
      if (!inner.length || !leaves.length) return;
      const mid = inner.reduce((a, id) => a + key[id], 0) / inner.length;
      const toLeft = leaves.filter((id) => key[id] < mid), toRight = leaves.filter((id) => key[id] >= mid);
      while (toLeft.length > toRight.length + 1) toRight.unshift(toLeft.pop());
      while (toRight.length > toLeft.length + 1) toLeft.push(toRight.shift());
      row.splice(0, row.length, ...toLeft, ...inner, ...toRight);
    };
    for (let pass = 0; pass < 8; pass++) {
      const down = pass % 2 === 0;
      const order = down ? layers.slice(1) : layers.slice(0, -1).reverse();
      order.forEach((row) => {
        const key = {};
        row.forEach((id, i) => {
          const k = avg(down ? LV.byId[id].req : kids[id] || []);
          key[id] = k === null ? x[id] : k + i * 1e-3;
        });
        row.sort((a, b) => key[a] - key[b]);
        outside(row, key);
        row.forEach((id, i) => x[id] = i - (row.length - 1) / 2);
      });
    }
    const maxRow = Math.max(...layers.map((r) => r.length));
    const shift = layers.map(() => 0), gap = layers.map(() => -1);
    const crossings = reduceCrossings(layers, layer, levels2, leaf, geometryFor(maxRow), shift, gap);
    const xs = {};
    layers.forEach((r, k) => r.forEach((id) => xs[id] = slotX(r, r.indexOf(id), shift[k], gap[k])));
    return { layers, x: xs, layer, kids, crossings, bonus: LV.levels.filter((l) => l.bonus).map((l) => l.id) };
  }
  var SAMPLES = 41;
  function curve(x1, y1, x2, y2) {
    const dy = Math.max(18, (y2 - y1) / 2);
    const pts = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const t9 = i / SAMPLES;
      const u = 1 - t9;
      const b = [u * u * u, 3 * u * u * t9, 3 * u * t9 * t9, t9 * t9 * t9];
      pts.push([
        b[0] * x1 + b[1] * x1 + b[2] * x2 + b[3] * x2,
        b[0] * y1 + b[1] * (y1 + dy) + b[2] * (y2 - dy) + b[3] * y2
      ]);
    }
    return pts;
  }
  var side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  var segmentsCross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  function curveCrossings(A, B) {
    if (A.x1 < B.x0 || B.x1 < A.x0 || A.y1 < B.y0 || B.y1 < A.y0) return 0;
    let n = 0;
    for (let i = 0; i < SAMPLES; i++) {
      for (let j = 0; j < SAMPLES; j++) {
        if (segmentsCross(A.pts[i], A.pts[i + 1], B.pts[j], B.pts[j + 1])) n++;
      }
    }
    return n;
  }
  function slotX(r, i, shift, gap) {
    const n = r.length + (gap >= 0 ? 1 : 0);
    return i + (gap >= 0 && i > gap ? 1 : 0) - (n - 1) / 2 + shift;
  }
  function reduceCrossings(layers, layer, levels2, leaf, geometry, shift = layers.map(() => 0), gap = layers.map(() => -1)) {
    const { slot, row, nodeH } = geometry;
    const edges = levels2.flatMap((l) => l.req.map((r) => ({ from: r, to: l.id })));
    const maxLen = Math.max(...layers.map((r) => r.length));
    const posX = (id) => {
      const k = layer[id];
      const r = layers[k];
      return slotX(r, r.indexOf(id), shift[k], gap[k]) * slot;
    };
    const shape = (e) => {
      const x1 = posX(e.from);
      const x2 = posX(e.to);
      const y1 = layer[e.from] * row + nodeH;
      const y2 = layer[e.to] * row;
      return {
        pts: curve(x1, y1, x2, y2),
        x0: Math.min(x1, x2),
        x1: Math.max(x1, x2),
        y0: y1,
        y1: y2,
        dx: Math.abs(x2 - x1)
      };
    };
    const shareNode = (a, b) => a.from === b.from || a.to === b.to || a.from === b.to || a.to === b.from;
    const nodeW = slot - (geometry.gap ?? slot / 10);
    const throughNodes = (e, s) => {
      let n = 0;
      for (let m = layer[e.from] + 1; m < layer[e.to]; m++) {
        const top = m * row;
        for (const id of layers[m]) {
          const cx = posX(id);
          if (s.pts.some(([px, py]) => py >= top && py <= top + nodeH && Math.abs(px - cx) <= nodeW / 2)) n++;
        }
      }
      return n;
    };
    function cost() {
      const shapes = edges.map(shape);
      let crossings = 0;
      for (let i = 0; i < edges.length; i++) {
        crossings += throughNodes(edges[i], shapes[i]);
        for (let j = i + 1; j < edges.length; j++) {
          if (!shareNode(edges[i], edges[j])) crossings += curveCrossings(shapes[i], shapes[j]);
        }
      }
      let inside2 = 0;
      layers.forEach((r) => r.forEach((id, i) => leaf(id) && (inside2 += Math.min(i, r.length - 1 - i))));
      const length = shapes.reduce((a, s) => a + s.dx, 0) / slot;
      const shifted = shift.reduce((a, s) => a + Math.abs(s), 0) + gap.filter((g2) => g2 >= 0).length * 0.3;
      return crossings * 1e6 + inside2 * 1e3 + shifted * 100 + length;
    }
    let best = cost();
    for (const withShift of [false, true])
      for (let pass = 0; pass < 20; pass++) {
        let improved = false;
        if (withShift)
          layers.forEach((r, k) => {
            const aside = r.every(leaf) || r.some((id) => LV.byId[id]?.optional);
            if (!aside) return;
            const fromGap = gap[k];
            let bestGap = fromGap;
            for (let g2 = -1; g2 < r.length - 1; g2++) {
              if (g2 === fromGap || g2 >= 0 && r.length + 1 > maxLen) continue;
              gap[k] = g2;
              const c = cost();
              if (c < best - 1e-9) {
                best = c;
                bestGap = g2;
              }
            }
            gap[k] = bestGap;
            if (bestGap !== fromGap) improved = true;
            const room = (maxLen - r.length - (gap[k] >= 0 ? 1 : 0)) / 2;
            const from = shift[k];
            let bestShift = from;
            for (const s of [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2]) {
              if (s === from || Math.abs(s) > room) continue;
              shift[k] = s;
              const c = cost();
              if (c < best - 1e-9) {
                best = c;
                bestShift = s;
              }
            }
            shift[k] = bestShift;
            if (bestShift !== from) improved = true;
          });
        for (const r of layers) {
          if (r.length < 2) continue;
          for (const id of r.slice()) {
            const from = r.indexOf(id);
            let bestAt = from;
            for (let to = 0; to < r.length; to++) {
              if (to === from) continue;
              r.splice(r.indexOf(id), 1);
              r.splice(to, 0, id);
              const c = cost();
              if (c < best - 1e-9) {
                best = c;
                bestAt = to;
              }
            }
            r.splice(r.indexOf(id), 1);
            r.splice(bestAt, 0, id);
            if (bestAt !== from) improved = true;
          }
          for (let i = 0; i < r.length; i++) {
            for (let j = i + 1; j < r.length; j++) {
              [r[i], r[j]] = [r[j], r[i]];
              const c = cost();
              if (c < best - 1e-9) {
                best = c;
                improved = true;
              } else [r[i], r[j]] = [r[j], r[i]];
            }
          }
        }
        if (!improved) break;
      }
    return Math.floor(best / 1e6);
  }
  function rulesFor(id) {
    const lv = LV.byId[id], set = new Set(lv.rules || []);
    const ch = LV.chapters.find((c) => c.id === lv.ch);
    if (ch) ch.rules.forEach((r) => set.add(r));
    lv.ancestors.forEach((a) => (LV.byId[a].rules || []).forEach((r) => set.add(r)));
    return set;
  }
  var isUnlocked = (id, done) => LV.byId[id].bonus ? baseDone(done) : LV.byId[id].req.every((r) => done.has(r));
  function load() {
    globalND().addLevel = addLevel;
    return new Promise((resolve) => {
      if (!globalND().levelIndex) {
        console.error("levels/index.js est absent.");
        resolve();
        return;
      }
      const list2 = files();
      let left = list2.length;
      const done = () => {
        if (--left <= 0) {
          assemble();
          resolve();
        }
      };
      if (!left) done();
      list2.forEach((f) => {
        const s = document.createElement("script");
        s.src = f.src;
        s.onload = done;
        s.onerror = () => {
          console.error("Impossible de charger " + f.src);
          done();
        };
        document.head.appendChild(s);
      });
    });
  }
  var LV = {
    chapters: [],
    levels: [],
    byId: {},
    missing: [],
    STAR_STEPS,
    addLevel,
    files,
    load,
    assemble,
    starsFor,
    baseCount,
    bonusThreshold,
    baseDone,
    layout,
    reduceCrossings,
    rulesFor,
    isUnlocked
  };

  // src/export.ts
  var export_exports = {};
  __export(export_exports, {
    text: () => text,
    tree: () => tree,
    treeHTML: () => treeHTML,
    treeLatex: () => treeLatex
  });

  // src/i18n/fr.ts
  var fr = {
    strings: {
      appTitle: "Atelier de déduction naturelle",
      tutoBadge: "tutoriel",
      manualLab: "Formules à écrire",
      manualNote: "Dans ce chapitre, les boîtes ne devinent rien : cliquez sur une étiquette pour <b>écrire sa formule</b> (la boîte complète alors ses autres formules selon sa règle), puis reliez. Un fil n'est accepté qu'entre deux formules <b>identiques</b>.",
      newsLab: "Nouveauté",
      newsOk: "Compris",
      unlockedOne: "Niveau débloqué :",
      unlockedMany: "Niveaux débloqués :",
      allReqDone: "Vous avez terminé le parcours principal. Les niveaux qui restent sont des défis pour aller plus loin.",
      notation: "Comment lire",
      moreTitle: "Pour aller plus loin",
      ruleTreeIntro: "En logique, on écrit cette règle comme un petit arbre : ce qu'il faut avoir au-dessus du trait, ce qu'on obtient en dessous. Les crochets désignent une hypothèse qu'on a le droit d'utiliser seulement pour la branche du dessous.",
      formalName: "Nom formel",
      hyps: "Hypothèses",
      noHyp: "aucune",
      // après « Hypothèses : »
      noHypList: "aucune hypothèse",
      // seul, dans la liste des exercices du bac à sable
      toProve: "À montrer",
      and: "et",
      readNone: "<b>Objectif :</b> sans aucune hypothèse, démontrer {g}.",
      readOne: "<b>Objectif :</b> sachant {h}, démontrer {g}.",
      readMany: "<b>Objectif :</b> sachant {h}, démontrer {g}.",
      levels: "Niveaux",
      sandbox: "Bac à sable",
      undo: "Annuler",
      reset: "Recommencer",
      hint: "Indice",
      hintMore: "Un autre indice",
      goal: "À montrer",
      premise: "Hypothèse",
      recenter: "Recentrer",
      difficulty: "Difficulté : {n} sur 5",
      seek: "Entrée à justifier",
      seekTip: "Aller à une entrée qui n'est reliée à rien (cliquer à nouveau pour passer à la suivante)",
      allLinked: "Toutes les entrées sont reliées.",
      unlinkedAt: "Entrée non reliée {i} sur {n}",
      wiresBehind: "Fils en retrait",
      wiresBehindOffTip: "Faire passer les fils sous les boîtes qui ne les concernent pas (désactivé : les fils passent par-dessus tout)",
      wiresBehindOnTip: "Activé : un fil passe sous les boîtes qui ne le concernent pas. Cliquer pour le remettre par-dessus tout.",
      resetTip: "Remettre le niveau dans son état de départ (Ctrl + Z pour revenir en arrière)",
      treeBtn: "Arbre de preuve",
      textBtn: "Preuve rédigée",
      treeTitle: "Arbre de preuve",
      textTitle: "Preuve rédigée",
      treeIntro: "Chaque trait horizontal est une étape du raisonnement : au-dessus, ce qui est utilisé ; au-dessous, ce qui en est déduit, avec à droite le nom de la règle. Une hypothèse entre crochets, suivie d'un numéro, est une supposition : elle est levée par la règle qui porte le même numéro.",
      textIntro: "Le même raisonnement, rédigé comme dans une copie. Les étapes en retrait se déroulent sous une supposition, qui cesse de valoir à la fin du retrait.",
      copyLatex: "Copier en LaTeX",
      copyText: "Copier le texte",
      copied: "Copié dans le presse-papiers.",
      copyFail: "La copie a été refusée par le navigateur.",
      recenterTip: "Ramener toute la preuve dans la zone visible (touche C)",
      rulesTitle: "Règles",
      newBadge: "nouveau",
      noRuleYet: "Aucune règle pour l'instant : ce niveau se résout avec un seul fil.",
      palHelp: "Faites glisser une règle sur la zone de travail, ou cliquez dessus pour la placer au centre.",
      howTitle: "Comment faire",
      howAll: "L'ensemble des commandes est décrit sous le bouton ? (en haut à droite).",
      assume: "Supposons",
      botImpI: "et montrons que",
      botShow: "montrons que",
      botContra: "et aboutissons à une contradiction",
      letFresh: "Soit {y} quelconque",
      letSuch: "Soit {y} tel que",
      remove: "Supprimer",
      removeWire: "Supprimer ce fil",
      level: "Niveau {n}",
      progress: "{d} / {t} niveaux réussis",
      stGoal: "Reliez une sortie à l'entrée de « À montrer ».",
      stMissing: "{n} entrée(s) à relier en amont du but",
      stErrors: "{n} erreur(s) à corriger en amont du but",
      complete: "Preuve complète",
      zoomOut: "Dézoomer",
      zoomIn: "Zoomer",
      tipIn: "Entrée : à relier à une sortie. Un clic sur l'étiquette permet d'en écrire la formule.",
      tipOut: "Sortie : tirer un fil depuis le point jusqu'à une entrée. Un clic sur l'étiquette permet d'en écrire la formule.",
      pendingQ: "Formule indéterminée : reliez cette boîte, ou cliquez sur l'une de ses étiquettes.",
      fixedPort: "La formule de ce port est fixée par l'exercice.",
      pinHoles: "Remplacez {list} : ces parties de la formule ne sont pas encore connues.",
      pinTitle: "Imposer une formule",
      pinText: "Formule actuelle : <b>{f}</b>. Saisissez la formule que doit porter ce port (utile notamment pour ∃I ou ∀E). Laissez le champ vide pour retirer la contrainte.",
      pinRemove: "Retirer la contrainte",
      pinConflict1: "Cette formule convient à la boîte, mais pas au fil déjà branché qui est surligné en orange : il faudrait le retirer.",
      pinConflictN: "Cette formule convient à la boîte, mais pas aux {n} fils déjà branchés qui sont surlignés en orange : il faudrait les retirer.",
      pinFix1: "Supprimer ce fil et appliquer la formule",
      pinFixN: "Supprimer ces {n} fils et appliquer la formule",
      cancel: "Annuler",
      confirm: "Valider",
      preview: "Lu comme",
      syntaxHelp: "Clavier : ~ ou ! pour ¬, & pour ∧, | pour ∨, -> pour →, <-> pour ↔, forall x, exists x, bot pour ⊥. Prédicats en majuscule P(x), termes en minuscule a, x, f(a).",
      e_mismatch: "Ces formules sont incompatibles : {a} ne peut pas coïncider avec {b}.",
      e_scope: "Cette hypothèse n'est utilisable qu'à l'intérieur de son cadre : placez la boîte destinataire dans ce cadre.",
      e_scopeOut: "Cette boîte se trouve dans un cadre : son résultat dépend d'une supposition faite dans ce cadre et ne peut donc pas en sortir.",
      e_cycle: "Ce fil créerait une boucle : une conclusion ne peut pas servir à se démontrer elle-même.",
      e_direction: "Un fil va d'une sortie (en bas d'une boîte) vers une entrée (en haut).",
      e_needForm: "Une formule de la forme {form} est attendue ici, et non {f}.",
      e_noInst: "{g} n'est pas un cas particulier de {p}.",
      e_eigen: "{y} doit rester un objet quelconque : il ne doit pas apparaître dans {f}.",
      e_pin: "La formule imposée {f} est incompatible avec {g}.",
      e_conflict: "Formules incompatibles.",
      e_manualOpen: "Dans ce chapitre, les fils ne complètent pas les formules : écrivez d'abord la formule de ce port ({f}) en cliquant sur son étiquette, puis reliez.",
      pe_char: "Caractère inattendu « {c} ».",
      pe_expected: "Il manque « {what} ».",
      pe_var: "Après ∀ ou ∃, il faut une variable en minuscule.",
      pe_lowerPred: "« {w} » commence par une minuscule : c'est un terme. Les prédicats commencent par une majuscule.",
      pe_eof: "Formule incomplète.",
      pe_formula: "Formule attendue ici.",
      pe_term: "Terme attendu (nom en minuscule).",
      pe_trailing: "Texte en trop après la formule.",
      pe_empty: "Rien n'est écrit.",
      winTitle: "Preuve complète !",
      winText: "Toutes les entrées en amont du résultat sont reliées, sans erreur. Le niveau est enregistré.",
      toLevels: "Liste des niveaux",
      resumed: "Preuve reprise là où vous l'aviez laissée.",
      showSolution: "Revoir ma preuve réussie",
      showSolutionTip: "Remplacer la preuve affichée par celle qui a réussi (Ctrl + Z pour revenir)",
      inProgress: "en cours",
      exportBtn: "Exporter",
      exportTip: "Télécharger un fichier contenant votre progression, vos preuves et vos exercices (pour les retrouver sur un autre appareil)",
      importBtn: "Importer",
      importTip: "Reprendre une progression enregistrée dans un fichier exporté",
      exported: "Progression exportée dans un fichier.",
      importBad: "Ce fichier n'est pas une sauvegarde de l'atelier.",
      importAsk: "Niveaux réussis dans ce fichier : {n}. Il remplacera votre progression actuelle (niveaux réussis : {cur}) et vos preuves enregistrées.",
      importYes: "Remplacer",
      imported: "Progression importée. Niveaux réussis : {n}.",
      importFail: "Impossible d'enregistrer la progression dans ce navigateur (stockage plein ou désactivé).",
      copied1: "1 boîte copiée (Ctrl + V pour la coller)",
      copiedN: "{n} boîtes copiées (Ctrl + V pour les coller)",
      pasteNone: "Ces boîtes utilisent des règles qui ne sont pas disponibles ici.",
      catAdv: "Avancé",
      bonusSep: "Défis : ouverts après {n} niveaux réussis du parcours principal ({k} sur {n})",
      bonusSepOpen: "Défis",
      bonusTitle: "De nouveaux défis",
      bonusDone: "Preuve complète ! Vous avez réussi {n} niveaux du parcours principal.",
      bonusText: "De nouveaux niveaux sont ouverts. Leurs démonstrations seraient très longues avec les seules règles de base : vous y disposerez donc de <b>techniques avancées</b>. Chacune résume en une boîte un raisonnement que l'on peut mener avec les règles déjà connues.",
      bonusIff: "Certains défis utilisent aussi l'<b>équivalence</b> : « φ ↔ ψ » (au clavier : <kbd>&lt;-&gt;</kbd>) se lit « φ si et seulement si ψ » et signifie que chacune des deux affirmations implique l'autre. Deux boîtes permettent de l'utiliser :",
      bonusLevels: "Nouveaux niveaux :",
      stay: "Revoir ma preuve",
      allDone: "Vous avez terminé l'ensemble des niveaux. Félicitations. Le bac à sable vous permet désormais de composer vos propres exercices.",
      sbTitle: "Bac à sable",
      sbPremises: "Prémisses (une par ligne)",
      sbGoal: "À montrer",
      sbStart: "Créer l'exercice",
      sbText: "Toutes les règles sont disponibles.",
      sbIntro: "Choisissez des hypothèses et une formule à démontrer. L'exercice ne sera <b>validé</b> qu'une fois que vous l'aurez démontré : c'est la garantie qu'il est réalisable. Il rejoint alors vos exercices validés.",
      sbPending: "Exercice à valider",
      sbPendingText: "Démontrez-le pour établir qu'il est réalisable ; il sera alors ajouté à vos exercices validés.",
      sbValid: "Exercice validé",
      sbValidText: "Cet exercice a été démontré : il est réalisable, et figure dans vos exercices validés (liste des niveaux).",
      sbWinNew: "L'exercice est validé : il est réalisable, et il a été ajouté à vos exercices validés.",
      sbWinAgain: "Cet exercice, déjà validé, est de nouveau démontré.",
      mineTitle: "Mes exercices validés",
      mineNone: "Aucun exercice validé pour l'instant.",
      available: "disponible",
      dagHelp: "Chaque flèche relie un niveau à ceux qu'il débloque. Survolez un niveau pour en voir l'énoncé et ses liens.",
      resetProgress: "Effacer ma progression",
      resetConfirm: "Effacer toute la progression ? Cliquer à nouveau pour confirmer.",
      locked: "verrouillé",
      done: "réussi",
      close: "Fermer",
      ruleHelp: "Survolez une règle pour en afficher la description.",
      fresh: "y frais",
      tipHow: "À faire glisser sur la zone de travail ; un clic la place au centre.",
      helpTitle: "Aide : souris et raccourcis",
      licenseTitle: "Licence",
      licenseIntro: "© 2026 Hugo Bazille. L'Atelier de déduction naturelle (code, niveaux et textes) est mis à disposition selon les termes de la licence <b>Creative Commons Attribution – Pas d'utilisation commerciale – Partage dans les mêmes conditions 4.0 International</b> (CC BY-NC-SA 4.0). Vous pouvez le partager, le copier, le distribuer et l'adapter, par exemple pour vos cours, aux conditions suivantes :",
      licenseList: [
        ["Attribution", "citer l'auteur, indiquer la licence et signaler les modifications éventuelles."],
        ["Pas d'utilisation commerciale", "ne pas en faire un usage commercial."],
        ["Partage dans les mêmes conditions", "diffuser vos adaptations sous la même licence."]
      ],
      licenseOther: "Tout autre usage, notamment commercial, demande l'accord de l'auteur.",
      licenseLink: "Lire le résumé de la licence sur le site de Creative Commons",
      cookiesTitle: "Cookies et données locales",
      cookiesIntro: "Cette page utilise un cookie et le stockage local de votre navigateur pour garder votre travail. Ces données restent sur votre appareil : la page ne les envoie à aucun serveur, et n'utilise ni cookie publicitaire ni mesure d'audience.",
      cookiesWarn: "<b>Attention :</b> effacer les cookies et données des sites de votre navigateur (« Cookies et autres données des sites », « Cookies et données de sites », « Données de sites web »… selon le navigateur) supprime définitivement ces données.",
      cookiesExport: "Pour ne rien perdre, ou pour continuer sur un autre appareil, utilisez <b>Exporter</b> dans la carte des niveaux : toute votre sauvegarde est téléchargée dans un fichier, que <b>Importer</b> recharge.",
      helpBtn: "Aide et raccourcis clavier (?)",
      helpMouse: "À la souris",
      helpKeys: "Au clavier",
      helpMouseList: [
        ["Glisser une règle de la palette", "poser une boîte sur la zone de travail (un clic la pose au centre)"],
        ["Tirer d'une sortie ● vers une entrée ●", "relier par un fil"],
        ["Tirer depuis une entrée reliée", "débrancher (ou rebrancher ailleurs) son fil"],
        ["Clic sur un fil, puis ×", "supprimer le fil"],
        ["Clic sur un port", "imposer la formule de ce port"],
        ["Tirer une boîte", "la déplacer (avec la sélection, et le contenu d'un cadre)"],
        ["Rectangle sur le fond", "sélectionner plusieurs boîtes"],
        ["Maj + clic, Ctrl + clic", "ajouter ou retirer une boîte de la sélection"],
        ["Bord ou coin d'une boîte", "la redimensionner"],
        ["Clic droit sur une boîte", "arrière-plan, premier plan, supprimer"],
        ["Molette, Alt + glisser, bouton du milieu", "faire défiler la zone de travail"],
        ["Bouton ⟲ Recommencer", "remettre le niveau dans son état de départ (Ctrl + Z pour revenir en arrière)"],
        ["Bouton ⌖ Recentrer", "ramener toute la preuve dans la zone visible"],
        [
          "Boutons Arbre de preuve, Preuve rédigée",
          "une fois la preuve complète : l'afficher sous forme d'arbre, ou rédigée"
        ],
        ["Ctrl + molette", "zoomer"]
      ],
      helpKeysList: [
        ["Ctrl + Z", "annuler"],
        ["Suppr, Retour arrière", "supprimer la sélection (boîtes ou fil)"],
        ["Ctrl + A", "sélectionner toutes les boîtes"],
        [
          "Ctrl + C, Ctrl + V",
          "copier les boîtes sélectionnées, puis les coller : elles sont dupliquées avec leurs fils internes"
        ],
        ["Échap", "désélectionner, fermer une fenêtre"],
        ["Tab, Entrée", "sur une règle de la palette : la poser au centre de la zone de travail"],
        ["Entrée", "dans une fenêtre de formule : valider"],
        ["C", "recentrer : ramener toute la preuve dans la zone visible (aussi le bouton ⌖ Recentrer)"],
        ["?, F1", "ouvrir cette aide"]
      ],
      helpMac: "Sur Mac, Ctrl correspond à la touche ⌘.",
      selCount: "{n} sélectionnée(s)",
      toBack: "Arrière-plan",
      toFront: "Premier plan",
      toBackTip: "Passer derrière les autres boîtes",
      toFrontTip: "Passer devant les autres boîtes"
    },
    /** conseils « Comment faire » (liste et niveaux : tips.ts) */
    tips: {
      save: "Votre travail est <b>enregistré automatiquement</b> : en revenant à un niveau, même plus tard, vous retrouvez votre preuve là où vous l'aviez laissée. Le bouton ⟲ Recommencer repart de zéro (Ctrl + Z pour revenir en arrière).",
      wire: "Tirez un fil d'une <b>sortie</b> (● sous une boîte) vers une <b>entrée</b> (● au-dessus d'une autre). Un fil n'est possible qu'entre deux formules <b>identiques</b>.",
      place: "Faites glisser une règle de la palette sur la zone de travail pour y placer une boîte (un clic sur la règle la place au centre).",
      writeFormula: "Pour écrire la formule d'une entrée ou d'une sortie, cliquez sur son étiquette. La boîte complète ses autres formules selon sa règle. Reliez ensuite : un fil n'est accepté qu'entre deux formules identiques.",
      autoFill: "Désormais, les formules se complètent <b>d'elles-mêmes</b> quand on relie les boîtes. Un clic sur une étiquette permet toujours d'en forcer une manuellement, lorsque rien d'autre ne la détermine.",
      unplug: "Pour débrancher un fil, faites-le glisser depuis l'entrée où il aboutit et relâchez-le dans le vide. <b>Ctrl + Z</b> annule la dernière action.",
      frameScope: "L'hypothèse d'un cadre n'est utilisable que par les boîtes placées <b>à l'intérieur</b> de ce cadre.",
      moveResize: "Une boîte se déplace en la faisant glisser par son titre ou par l'une de ses étiquettes ; elle se redimensionne par n'importe quel bord ou coin.",
      multiSelect: "Un rectangle tracé sur le fond sélectionne plusieurs boîtes (Maj + clic en ajoute une), que l'on déplace ensuite d'un seul tenant. Le clic droit propose : arrière-plan, premier plan, supprimer."
    },
    rules: {
      andI: {
        name: "Démontrer un « et »",
        desc: "Pour démontrer « φ et ψ », il suffit de démontrer φ, puis ψ.",
        formal: "introduction de la conjonction",
        proof: "De {0} et {1}, on déduit {f}."
      },
      andE1: {
        name: "Exploiter un « et » (gauche)",
        desc: "De « φ et ψ », on déduit φ.",
        formal: "élimination de la conjonction (gauche)",
        proof: "De {0}, on déduit en particulier {f}."
      },
      andE2: {
        name: "Exploiter un « et » (droite)",
        desc: "De « φ et ψ », on déduit ψ.",
        formal: "élimination de la conjonction (droite)",
        proof: "De {0}, on déduit en particulier {f}."
      },
      impI: {
        name: "Démontrer un « si… alors »",
        desc: "Pour démontrer « si φ, alors ψ », on suppose φ et l'on démontre ψ.",
        formal: "introduction de l'implication",
        proof: { start: "Supposons {f}.", end: "Ainsi, {f}." }
      },
      impE: {
        name: "Exploiter un « si… alors »",
        desc: "De « si φ, alors ψ » et de φ, on déduit ψ.",
        formal: "élimination de l'implication (modus ponens)",
        proof: "De {0} et {1}, on déduit {f}."
      },
      orI1: {
        name: "Démontrer un « ou » (gauche)",
        desc: "Pour démontrer « φ ou ψ », il suffit de démontrer φ.",
        formal: "introduction de la disjonction (gauche)",
        proof: "De {0}, on déduit {f}."
      },
      orI2: {
        name: "Démontrer un « ou » (droite)",
        desc: "Pour démontrer « φ ou ψ », il suffit de démontrer ψ.",
        formal: "introduction de la disjonction (droite)",
        proof: "De {0}, on déduit {f}."
      },
      orE: {
        name: "Raisonner par disjonction de cas",
        desc: "De « φ ou ψ », si χ se déduit de φ comme de ψ, on déduit χ.",
        formal: "élimination de la disjonction",
        proof: {
          cases: "D'après {0}, on a {a} ; raisonnons par cas.",
          case1: "Premier cas : supposons {f}.",
          case2: "Second cas : supposons {f}.",
          end: "Dans les deux cas, {f}."
        }
      },
      notI: {
        name: "Réfuter",
        desc: "Pour réfuter φ, c'est-à-dire démontrer « non φ », on suppose φ et l'on aboutit à une contradiction (⊥).",
        formal: "introduction de la négation",
        proof: {
          start: "Supposons {f}.",
          absurd: "Supposons, par l'absurde, {f}.",
          end: "Cette supposition mène à une contradiction ; donc {f}."
        }
      },
      notE: {
        name: "Établir une contradiction",
        desc: "Disposer à la fois de « non φ » et de φ constitue une contradiction (⊥).",
        formal: "élimination de la négation",
        proof: "{0} et {1} sont contradictoires : {f}."
      },
      botE: {
        name: "Conclure d'une contradiction",
        desc: "D'une contradiction (⊥), on peut déduire n'importe quelle affirmation φ.",
        formal: "élimination de l'absurde (ex falso)",
        proof: "La contradiction {0} permet de conclure {f}."
      },
      notNotE: {
        name: "Éliminer une double négation",
        desc: "De « non non φ », on déduit φ.",
        formal: "élimination de la double négation (règle classique)",
        proof: "De {0}, par élimination de la double négation, on déduit {f}."
      },
      allI: {
        name: "Démontrer un « pour tout »",
        desc: "Pour démontrer « pour tout x, φ(x) », on considère un objet y quelconque et l'on démontre φ(y).",
        formal: "introduction du quantificateur universel",
        proof: { start: "Soit {y} un objet quelconque.", end: "Comme {y} est quelconque, {f}." }
      },
      allE: {
        name: "Exploiter un « pour tout »",
        desc: "De « pour tout x, φ(x) », on déduit φ(t) pour n'importe quel objet t.",
        formal: "élimination du quantificateur universel",
        proof: "En particulier, d'après {0}, {f}."
      },
      exI: {
        name: "Démontrer un « il existe »",
        desc: "Pour démontrer « il existe x tel que φ(x) », on fournit un exemple t et l'on démontre φ(t).",
        formal: "introduction du quantificateur existentiel",
        proof: "De {0}, on déduit {f}."
      },
      exE: {
        name: "Exploiter un « il existe »",
        desc: "De « il existe x tel que φ(x) », on nomme y un tel objet et l'on exploite φ(y) ; la conclusion χ ne doit pas faire intervenir y.",
        formal: "élimination du quantificateur existentiel",
        proof: {
          start: "D'après {0}, un tel objet existe ; notons-le {y}. On a alors {h}.",
          end: "Cette conclusion ne faisant pas intervenir {y}, {f}."
        }
      },
      lem: {
        name: "A ou non A",
        desc: "Sans aucune entrée : pour toute formule φ, on dispose de « φ ou non φ ».",
        formal: "tiers exclu (règle dérivée)",
        label: "TE",
        proof: "Par le tiers exclu, {f}."
      },
      notAllE: {
        name: "Nier un « pour tout »",
        desc: "De « il est faux que, pour tout x, φ(x) », on déduit « il existe x tel que non φ(x) ».",
        formal: "loi de De Morgan pour ∀ (règle dérivée)",
        proof: "De {0}, on déduit {f} (négation d'un « pour tout »)."
      },
      notExE: {
        name: "Nier un « il existe »",
        desc: "De « il n'existe pas de x tel que φ(x) », on déduit « pour tout x, non φ(x) ».",
        formal: "loi de De Morgan pour ∃ (règle dérivée)",
        proof: "De {0}, on déduit {f} (négation d'un « il existe »)."
      },
      contrap: {
        name: "Contraposer",
        desc: "De « si φ alors ψ », on déduit « si non ψ, alors non φ ».",
        formal: "contraposition (règle dérivée)",
        proof: "De {0}, par contraposition, on déduit {f}."
      },
      iffE: {
        name: "Déduire les deux implications",
        desc: "De « φ si et seulement si ψ », on déduit « si φ, alors ψ » et « si ψ, alors φ ».",
        formal: "élimination de l'équivalence",
        proof: "De {0}, on déduit les deux implications : {f}."
      },
      iffI: {
        name: "Prouver par double implication",
        desc: "Pour démontrer « φ si et seulement si ψ », il suffit de démontrer « si φ, alors ψ » et « si ψ, alors φ ».",
        formal: "introduction de l'équivalence",
        proof: "De {0} et {1}, on déduit {f}."
      }
    },
    proof: {
      intro: "Hypothèses :",
      none: "Aucune hypothèse.",
      hyp: "hypothèse",
      direct: "L'hypothèse {0} est exactement ce qu'il fallait démontrer : {f}.",
      end: "Ce qui achève la démonstration."
    }
  };

  // src/i18n/en.ts
  var en = {
    strings: {
      appTitle: "Natural Deduction Workshop",
      tutoBadge: "tutorial",
      manualLab: "Write the formulas",
      manualNote: "In this chapter, boxes guess nothing: click a label to <b>write its formula</b> (the box then completes its other formulas according to its rule), then connect. A wire is only accepted between two <b>identical</b> formulas.",
      newsLab: "New",
      newsOk: "Got it",
      unlockedOne: "Level unlocked:",
      unlockedMany: "Levels unlocked:",
      allReqDone: "You have completed the main path. The remaining levels are challenges for going further.",
      notation: "How to read it",
      moreTitle: "Going further",
      ruleTreeIntro: "In logic, this rule is written as a small tree: what you need above the line, what you get below it. Brackets mark a hypothesis that may be used only in the branch beneath.",
      formalName: "Formal name",
      hyps: "Hypotheses",
      noHyp: "none",
      noHypList: "no hypothesis",
      toProve: "To prove",
      and: "and",
      readNone: "<b>Goal:</b> with no hypothesis, prove {g}.",
      readOne: "<b>Goal:</b> given {h}, prove {g}.",
      readMany: "<b>Goal:</b> given {h}, prove {g}.",
      levels: "Levels",
      sandbox: "Sandbox",
      undo: "Undo",
      reset: "Restart",
      hint: "Hint",
      hintMore: "Another hint",
      goal: "To prove",
      premise: "Hypothesis",
      recenter: "Recenter",
      difficulty: "Difficulty: {n} out of 5",
      seek: "Unjustified input",
      seekTip: "Go to an input that is not connected to anything (click again for the next one)",
      allLinked: "All inputs are connected.",
      unlinkedAt: "Unconnected input {i} of {n}",
      wiresBehind: "Tucked wires",
      wiresBehindOffTip: "Run wires under the boxes they have nothing to do with (off: wires run over everything)",
      wiresBehindOnTip: "On: a wire runs under the boxes it has nothing to do with. Click to put wires over everything again.",
      resetTip: "Put the level back in its starting state (Ctrl + Z to go back)",
      treeBtn: "Proof tree",
      textBtn: "Written proof",
      treeTitle: "Proof tree",
      textTitle: "Written proof",
      treeIntro: "Each horizontal line is a step of the reasoning: above it, what is used; below it, what is deduced, with the rule's name on the right. A hypothesis in brackets followed by a number is an assumption: it is discharged by the rule bearing the same number.",
      textIntro: "The same reasoning, written out as in a paper. Indented steps take place under an assumption, which ceases to hold at the end of the indentation.",
      copyLatex: "Copy as LaTeX",
      copyText: "Copy the text",
      copied: "Copied to the clipboard.",
      copyFail: "The browser refused the copy.",
      recenterTip: "Bring the whole proof back into view (C key)",
      rulesTitle: "Rules",
      newBadge: "new",
      noRuleYet: "No rule yet: this level is solved with a single wire.",
      palHelp: "Drag a rule onto the work area (or click it to drop it in the middle).",
      howTitle: "How it works",
      howAll: "All commands: the ? button at the top right.",
      assume: "Assume",
      botImpI: "and let us show",
      botShow: "let us show",
      botContra: "and reach a contradiction",
      letFresh: "Let {y} be arbitrary",
      letSuch: "Let {y} be such that",
      remove: "Delete",
      removeWire: "Delete this wire",
      level: "Level {n}",
      progress: "{d} / {t} levels solved",
      stGoal: "Connect an output to the input of “To prove”.",
      stMissing: "{n} input(s) left to connect above the goal",
      stErrors: "{n} error(s) to fix above the goal",
      complete: "Proof complete",
      zoomOut: "Zoom out",
      zoomIn: "Zoom in",
      tipIn: "Input: connect it to an output. Click the label to write its formula.",
      tipOut: "Output: draw a wire from the dot to an input. Click the label to write its formula.",
      pendingQ: "Formula to be specified: connect this box, or click one of its labels.",
      fixedPort: "This port's formula is fixed by the exercise.",
      pinHoles: "Replace {list}: these parts of the formula are not known yet.",
      pinTitle: "Impose a formula",
      pinText: "Currently: <b>{f}</b>. Write the formula this port must carry (useful for ∃I or ∀E, for instance). Leave empty to remove the constraint.",
      pinRemove: "Remove the constraint",
      pinConflict1: "This formula suits the box, but not the connected wire highlighted in orange: it would have to be removed.",
      pinConflictN: "This formula suits the box, but not the {n} connected wires highlighted in orange: they would have to be removed.",
      pinFix1: "Delete this wire and apply the formula",
      pinFixN: "Delete these {n} wires and apply the formula",
      cancel: "Cancel",
      confirm: "OK",
      preview: "Read as",
      syntaxHelp: "Keyboard: ~ or ! for ¬, & for ∧, | for ∨, -> for →, <-> for ↔, forall x, exists x, bot for ⊥. Predicates in upper case P(x), terms in lower case a, x, f(a).",
      e_mismatch: "These formulas are incompatible: {a} cannot match {b}.",
      e_scope: "This hypothesis can only be used inside its frame: place the receiving box inside the frame.",
      e_scopeOut: "This box is inside a frame: its result depends on an assumption made in that frame, so it cannot leave it.",
      e_cycle: "This wire would create a loop: a conclusion cannot be used to prove itself.",
      e_direction: "A wire goes from an output (bottom of a box) to an input (top).",
      e_needForm: "A formula of the form {form} is needed here, not {f}.",
      e_noInst: "{g} is not a special case of {p}.",
      e_eigen: "{y} must stay an arbitrary object: it must not appear in {f}.",
      e_pin: "The imposed formula {f} does not fit {g}.",
      e_conflict: "Incompatible formulas.",
      e_manualOpen: "In this chapter, wires do not fill in formulas: first write this port's formula ({f}) by clicking its label, then connect.",
      pe_char: "Unexpected character “{c}”.",
      pe_expected: "“{what}” is missing.",
      pe_var: "After ∀ or ∃, a lower-case variable is expected.",
      pe_lowerPred: "“{w}” starts in lower case: it is a term. Predicates start with an upper-case letter.",
      pe_eof: "Incomplete formula.",
      pe_formula: "A formula is expected here.",
      pe_term: "A term is expected (lower-case name).",
      pe_trailing: "Extra text after the formula.",
      pe_empty: "Nothing is written.",
      winTitle: "Proof complete!",
      winText: "Every input above the goal is connected, with no error. The level is saved.",
      toLevels: "Level list",
      resumed: "Proof resumed where you left it.",
      showSolution: "See my successful proof",
      showSolutionTip: "Replace the current proof with the one that succeeded (Ctrl + Z to go back)",
      inProgress: "in progress",
      exportBtn: "Export",
      exportTip: "Download a file containing your progress, your proofs and your exercises (to find them again on another device)",
      importBtn: "Import",
      importTip: "Resume progress saved in an exported file",
      exported: "Progress exported to a file.",
      importBad: "This file is not a workshop backup.",
      importAsk: "Completed levels in this file: {n}. It will replace your current progress (completed levels: {cur}) and your saved proofs.",
      importYes: "Replace",
      imported: "Progress imported. Completed levels: {n}.",
      importFail: "Unable to save progress in this browser (storage full or disabled).",
      copied1: "1 box copied (Ctrl + V to paste it)",
      copiedN: "{n} boxes copied (Ctrl + V to paste them)",
      pasteNone: "These boxes use rules that are not available here.",
      catAdv: "Advanced",
      bonusSep: "Challenges: open after {n} levels of the main path are solved ({k} of {n})",
      bonusSepOpen: "Challenges",
      bonusTitle: "New challenges",
      bonusDone: "Proof complete! You have solved {n} levels of the main path.",
      bonusText: "New levels are open. Their proofs would be very long with the basic rules alone, so you will have <b>advanced techniques</b> there. Each one sums up, in a single box, a line of reasoning that can be carried out with the rules you already know.",
      bonusIff: "Some challenges also use <b>equivalence</b>: “φ ↔ ψ” (keyboard: <kbd>&lt;-&gt;</kbd>) reads “φ if and only if ψ” and means that each of the two statements implies the other. Two boxes let you use it:",
      bonusLevels: "New levels:",
      stay: "Review my proof",
      allDone: "You have completed every level. Congratulations. The sandbox now lets you compose your own exercises.",
      sbTitle: "Sandbox",
      sbPremises: "Premises (one per line)",
      sbGoal: "To prove",
      sbStart: "Create the exercise",
      sbText: "Every rule is available.",
      sbIntro: "Choose hypotheses and a formula to prove. The exercise is only <b>validated</b> once you have proved it: this guarantees that it can be done. It then joins your validated exercises.",
      sbPending: "Exercise to validate",
      sbPendingText: "Prove it to establish that it can be done; it will then be added to your validated exercises.",
      sbValid: "Validated exercise",
      sbValidText: "This exercise has been proved: it can be done, and it appears among your validated exercises (level list).",
      sbWinNew: "The exercise is validated: it can be done, and it has been added to your validated exercises.",
      sbWinAgain: "This exercise, already validated, has been proved again.",
      mineTitle: "My validated exercises",
      mineNone: "No validated exercise yet.",
      available: "available",
      dagHelp: "Each arrow links a level to those it unlocks. Hover a level to see its statement and its links.",
      resetProgress: "Erase my progress",
      resetConfirm: "Erase all progress? Click again to confirm.",
      locked: "locked",
      done: "solved",
      close: "Close",
      ruleHelp: "Hover a rule to see what it does.",
      fresh: "y fresh",
      tipHow: "Drag it onto the work area, or click to drop it in the middle.",
      licenseTitle: "License",
      licenseIntro: "© 2026 Hugo Bazille. The Natural Deduction Workshop (code, levels and texts) is licensed under the <b>Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License</b> (CC BY-NC-SA 4.0). You may share, copy, distribute and adapt it, for instance for your classes, under the following terms:",
      licenseList: [
        ["Attribution", "credit the author, link to the license and indicate any changes."],
        ["NonCommercial", "do not use it for commercial purposes."],
        ["ShareAlike", "distribute your adaptations under the same license."]
      ],
      licenseOther: "Any other use, in particular commercial use, requires the author's permission.",
      licenseLink: "Read the license summary on the Creative Commons website",
      helpTitle: "Help: mouse and shortcuts",
      cookiesTitle: "Cookies and local data",
      cookiesIntro: "This page uses a cookie and your browser’s local storage to keep your work. This data stays on your device: the page sends it to no server, and uses no advertising cookies or analytics.",
      cookiesWarn: "<b>Warning:</b> clearing your browser’s cookies and site data (“Cookies and other site data”, “Cookies and Site Data”, “Website Data”… depending on the browser) permanently deletes this data.",
      cookiesExport: "To be safe, or to continue on another device, use <b>Export</b> in the level map: your whole save is downloaded as a file, which <b>Import</b> loads back.",
      helpBtn: "Help and keyboard shortcuts (?)",
      helpMouse: "With the mouse",
      helpKeys: "With the keyboard",
      helpMouseList: [
        ["Drag a rule from the palette", "place a box on the work area (a click drops it in the middle)"],
        ["Drag from an output ● to an input ●", "connect with a wire"],
        ["Drag from a connected input", "unplug (or replug elsewhere) its wire"],
        ["Click a wire, then ×", "delete the wire"],
        ["Click a port", "impose this port's formula"],
        ["Drag a box", "move it (with the selection, and a frame's content)"],
        ["Rectangle on the background", "select several boxes"],
        ["Shift + click, Ctrl + click", "add or remove a box from the selection"],
        ["Edge or corner of a box", "resize it"],
        ["Right-click a box", "send to back, bring to front, delete"],
        ["Wheel, Alt + drag, middle button", "scroll the work area"],
        ["⟲ Restart button", "put the level back in its starting state (Ctrl + Z to go back)"],
        ["⌖ Recenter button", "bring the whole proof back into view"],
        ["Proof tree, Written proof buttons", "once the proof is complete: show it as a tree, or written out"],
        ["Ctrl + wheel", "zoom"]
      ],
      helpKeysList: [
        ["Ctrl + Z", "undo"],
        ["Delete, Backspace", "delete the selection (boxes or wire)"],
        ["Ctrl + A", "select all boxes"],
        [
          "Ctrl + C, Ctrl + V",
          "copy the selected boxes, then paste them: they are duplicated along with their internal wires"
        ],
        ["Escape", "deselect, close a window"],
        ["Tab, Enter", "on a palette rule: drop it in the middle of the work area"],
        ["Enter", "in a formula window: confirm"],
        ["C", "recenter: bring the whole proof back into view (also the ⌖ Recenter button)"],
        ["?, F1", "open this help"]
      ],
      helpMac: "On a Mac, Ctrl means the ⌘ key.",
      selCount: "{n} selected",
      toBack: "Send to back",
      toFront: "Bring to front",
      toBackTip: "Move behind the other boxes",
      toFrontTip: "Move in front of the other boxes"
    },
    /** conseils « Comment faire » (liste et niveaux : tips.ts) */
    tips: {
      save: "Your work is <b>saved automatically</b>: when you come back to a level, even later, you find your proof where you left it. The ⟲ Restart button starts over (Ctrl + Z to go back).",
      wire: "Draw a wire from an <b>output</b> (● below a box) to an <b>input</b> (● above another). A wire is only possible between two <b>identical</b> formulas.",
      place: "Drag a rule from the palette onto the work area to place a box (clicking the rule places it in the middle).",
      writeFormula: "To write the formula of an input or output, click its label. The box completes its other formulas according to its rule. Then connect: a wire is only accepted between two identical formulas.",
      autoFill: "From now on, formulas fill in <b>by themselves</b> as boxes are connected. Clicking a label still lets you set one manually when nothing else determines it.",
      unplug: "To unplug a wire, drag it from the input where it ends and release it in empty space. <b>Ctrl + Z</b> undoes the last action.",
      frameScope: "A frame's hypothesis can only be used by boxes placed <b>inside</b> that frame.",
      moveResize: "A box is moved by dragging its title or one of its labels; it is resized from any edge or corner.",
      multiSelect: "A rectangle drawn on the background selects several boxes (Shift + click adds one), which can then be moved as a whole. Right-click offers: send to back, bring to front, delete."
    },
    rules: {
      andI: {
        name: "Prove an “and”",
        desc: "To prove “φ and ψ”, it suffices to prove φ, then ψ.",
        formal: "conjunction introduction",
        proof: "From {0} and {1}, we deduce {f}."
      },
      andE1: {
        name: "Use an “and” (left)",
        desc: "From “φ and ψ”, one deduces φ.",
        formal: "conjunction elimination (left)",
        proof: "From {0}, we deduce in particular {f}."
      },
      andE2: {
        name: "Use an “and” (right)",
        desc: "From “φ and ψ”, one deduces ψ.",
        formal: "conjunction elimination (right)",
        proof: "From {0}, we deduce in particular {f}."
      },
      impI: {
        name: "Prove an “if… then”",
        desc: "To prove “if φ, then ψ”, one assumes φ and proves ψ.",
        formal: "implication introduction",
        proof: { start: "Assume {f}.", end: "Hence, {f}." }
      },
      impE: {
        name: "Use an “if… then”",
        desc: "From “if φ, then ψ” and φ, one deduces ψ.",
        formal: "implication elimination (modus ponens)",
        proof: "From {0} and {1}, we deduce {f}."
      },
      orI1: {
        name: "Prove an “or” (left)",
        desc: "To prove “φ or ψ”, it suffices to prove φ.",
        formal: "disjunction introduction (left)",
        proof: "From {0}, we deduce {f}."
      },
      orI2: {
        name: "Prove an “or” (right)",
        desc: "To prove “φ or ψ”, it suffices to prove ψ.",
        formal: "disjunction introduction (right)",
        proof: "From {0}, we deduce {f}."
      },
      orE: {
        name: "Reason by cases",
        desc: "From “φ or ψ”, if χ follows from φ as well as from ψ, one deduces χ.",
        formal: "disjunction elimination",
        proof: {
          cases: "By {0}, we have {a}; let us reason by cases.",
          case1: "First case: assume {f}.",
          case2: "Second case: assume {f}.",
          end: "In both cases, {f}."
        }
      },
      notI: {
        name: "Refute",
        desc: "To refute φ, that is, to prove “not φ”, one assumes φ and reaches a contradiction (⊥).",
        formal: "negation introduction",
        proof: {
          start: "Assume {f}.",
          absurd: "Assume, for the sake of contradiction, {f}.",
          end: "This assumption leads to a contradiction; therefore {f}."
        }
      },
      notE: {
        name: "Establish a contradiction",
        desc: "Having both “not φ” and φ constitutes a contradiction (⊥).",
        formal: "negation elimination",
        proof: "{0} and {1} are contradictory: {f}."
      },
      botE: {
        name: "Conclude from a contradiction",
        desc: "From a contradiction (⊥), any statement φ may be deduced.",
        formal: "absurdity elimination (ex falso)",
        proof: "The contradiction {0} allows us to conclude {f}."
      },
      notNotE: {
        name: "Eliminate a double negation",
        desc: "From “not not φ”, deduce φ.",
        formal: "double negation elimination (classical rule)",
        proof: "From {0}, by double negation elimination, we deduce {f}."
      },
      allI: {
        name: "Prove a “for all”",
        desc: "To prove “for all x, φ(x)”, one considers an arbitrary object y and proves φ(y).",
        formal: "universal introduction",
        proof: { start: "Let {y} be an arbitrary object.", end: "Since {y} is arbitrary, {f}." }
      },
      allE: {
        name: "Use a “for all”",
        desc: "From “for all x, φ(x)”, one deduces φ(t) for any object t.",
        formal: "universal elimination",
        proof: "In particular, by {0}, {f}."
      },
      exI: {
        name: "Prove a “there exists”",
        desc: "To prove “there exists x such that φ(x)”, one provides an example t and proves φ(t).",
        formal: "existential introduction",
        proof: "From {0}, we deduce {f}."
      },
      exE: {
        name: "Use a “there exists”",
        desc: "From “there exists x such that φ(x)”, one names such an object y and uses φ(y); the conclusion χ must not involve y.",
        formal: "existential elimination",
        proof: {
          start: "By {0}, such an object exists; call it {y}. Then {h}.",
          end: "Since this conclusion does not involve {y}, {f}."
        }
      },
      lem: {
        name: "A or not A",
        desc: "With no input: for any formula φ, “φ or not φ” holds.",
        formal: "law of excluded middle (derived rule)",
        label: "LEM",
        proof: "By the law of excluded middle, {f}."
      },
      notAllE: {
        name: "Negate a “for all”",
        desc: "From “it is false that, for all x, φ(x)”, deduce “there exists x such that not φ(x)”.",
        formal: "De Morgan law for ∀ (derived rule)",
        proof: "From {0}, we deduce {f} (negation of a “for all”)."
      },
      notExE: {
        name: "Negate a “there exists”",
        desc: "From “there is no x such that φ(x)”, deduce “for all x, not φ(x)”.",
        formal: "De Morgan law for ∃ (derived rule)",
        proof: "From {0}, we deduce {f} (negation of a “there exists”)."
      },
      contrap: {
        name: "Contrapose",
        desc: "From “if φ then ψ”, deduce “if not ψ, then not φ”.",
        formal: "contraposition (derived rule)",
        proof: "From {0}, by contraposition, we deduce {f}."
      },
      iffE: {
        name: "Derive both implications",
        desc: "From “φ if and only if ψ”, deduce “if φ, then ψ” and “if ψ, then φ”.",
        formal: "equivalence elimination",
        proof: "From {0}, we deduce both implications: {f}."
      },
      iffI: {
        name: "Prove by double implication",
        desc: "To prove “φ if and only if ψ”, it suffices to prove “if φ, then ψ” and “if ψ, then φ”.",
        formal: "equivalence introduction",
        proof: "From {0} and {1}, we deduce {f}."
      }
    },
    proof: {
      intro: "Hypotheses:",
      none: "No hypothesis.",
      hyp: "hypothesis",
      direct: "Hypothesis {0} is exactly what had to be proved: {f}.",
      end: "This completes the proof."
    }
  };

  // src/i18n/tips.ts
  var TIPS = [
    { id: "save", from: "andI" },
    { id: "wire", from: "hyp" },
    { id: "place", from: "andI" },
    { id: "writeFormula", from: "andI", manual: true },
    { id: "autoFill", from: "impI", manual: false },
    { id: "unplug", from: "unplug" },
    { id: "frameScope", from: "impI" },
    { id: "moveResize", from: "frameIn" },
    { id: "multiSelect", from: "group" }
  ];
  var tips = TIPS;

  // src/i18n/index.ts
  var DATA = { fr, en };
  var FALLBACK = "fr";
  var LANGS = Object.keys(DATA);
  var lang = FALLBACK;
  var dict = (l = lang) => DATA[l] || DATA[FALLBACK];
  var raw = (key) => dict().strings[key] ?? dict(FALLBACK).strings[key];
  var ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPES[c]);
  function t(key, vars = {}) {
    const s = raw(key) ?? key;
    if (typeof s !== "string") return key;
    return s.replace(/\{(\w+)\}/g, (_, k) => k in vars ? esc(vars[k]) : "{" + k + "}");
  }
  function list(key) {
    const s = raw(key);
    return Array.isArray(s) ? s : [];
  }
  var ruleEntry = (id) => dict().rules[id] || dict(FALLBACK).rules[id] || { name: id, desc: "", formal: "", proof: "" };
  var I = {
    esc,
    t,
    list,
    langs: LANGS,
    get lang() {
      return lang;
    },
    set lang(l) {
      if (LANGS.includes(l)) lang = l;
    },
    /** Conseils « Comment faire » (niveau d'apparition, mode), voir src/i18n/tips.ts. */
    tips,
    /** Texte d'un conseil dans la langue courante. */
    tipText: (id) => dict().tips[id] ?? dict(FALLBACK).tips[id],
    /** Textes d'une langue (repli : français), pour la preuve rédigée. */
    data: (l) => DATA[l] || DATA[FALLBACK],
    /** Champ bilingue { fr, en } → texte dans la langue courante. */
    pick: (obj) => {
      const v = obj && (obj[lang] ?? obj[FALLBACK]);
      return typeof v === "string" ? v : "";
    },
    /** Champ bilingue dont chaque langue donne un texte ou une liste de textes → liste. */
    pickList: (obj) => [].concat(obj && (obj[lang] ?? obj[FALLBACK]) || []),
    ruleName: (id) => ruleEntry(id).name,
    ruleDesc: (id) => ruleEntry(id).desc,
    ruleFormal: (id) => ruleEntry(id).formal,
    /** Sigle d'une boîte (∧I, ¬¬E…) : le même partout, sauf quelques sigles traduits (TE / LEM). */
    ruleLabel: (id) => ruleEntry(id).label || R[id].label
  };

  // src/export.ts
  var ruleLab = (id) => I.ruleLabel(id);
  var esc2 = I.esc;
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  var sup = (n) => String(n).split("").map((d) => SUP[+d]).join("");
  function tree(graph, sol) {
    const used = graph.usedNames();
    const names = {};
    const pick = (cands, fallback) => {
      const n = cands.find((c) => !used.has(c)) || fresh(fallback, used);
      used.add(n);
      return n;
    };
    const groundT = (t9) => {
      if (t9.k === "tmeta") return Name(names[t9.id] || (names[t9.id] = pick(["a", "b", "c", "d", "e"], "a")));
      return t9.k === "app" ? App(t9.f, t9.args.map(groundT)) : t9;
    };
    const ground = (f) => {
      switch (f.k) {
        case "fmeta":
          return Atom(names[f.id] || (names[f.id] = pick(["X", "Y", "Z"], "X")));
        case "atom":
          return Atom(f.p, f.args.map(groundT));
        case "not":
          return Not(ground(f.a));
        case "all":
        case "ex":
          return Quant(f.k, f.v, f.h, ground(f.a));
        case "and":
        case "or":
        case "imp":
        case "iff":
          return { k: f.k, a: ground(f.a), b: ground(f.b) };
        default:
          return f;
      }
    };
    const F = (box, port) => ground(sol.U.full(sol.P[box][port]));
    let counter = 0;
    const hypNum = {};
    function build(src) {
      const b = graph.boxes[src.box];
      if (src.port !== "out") return { kind: "hyp", f: F(src.box, src.port), n: hypNum[src.box + ":" + src.port[1]] };
      if (b.rule === "prem") return { kind: "prem", f: b.f, label: b.label || "" };
      const r = R[b.rule], p = ports(r);
      const regions = p.regs.map((rg, k) => {
        const key = b.id + ":" + k;
        if (rg.hyp && !hypNum[key]) hypNum[key] = ++counter;
        return { k, n: rg.hyp ? hypNum[key] : null, f: rg.hyp ? F(b.id, rg.hyp) : null, eigen: b.eigen[k] || null };
      });
      const kid = (port) => {
        const w2 = graph.wireInto(b.id, port);
        return w2 ? build(w2.from) : null;
      };
      return {
        kind: "rule",
        rule: b.rule,
        f: F(b.id, "out"),
        box: b.id,
        regions,
        kids: p.ins.map(kid),
        inner: p.regs.map((rg) => kid(rg.input))
      };
    }
    const w = graph.wireInto(graph.goalId, "in0");
    return w ? build(w.from) : null;
  }
  var allKids = (node) => node.kids.concat(node.inner);
  var label = (node) => {
    const nums = node.regions.filter((r) => r.n).map((r) => sup(r.n)).join(" ");
    return ruleLab(node.rule) + (nums ? " " + nums : "");
  };
  function treeHTML(node) {
    if (!node) return "";
    if (node.kind === "prem") return `<div class="pt-leaf"><span class="fm">${esc2(show(node.f))}</span></div>`;
    if (node.kind === "hyp")
      return `<div class="pt-leaf"><span class="fm">[${esc2(show(node.f))}]<sup>${node.n}</sup></span></div>`;
    const eig = node.regions.find((r) => r.eigen);
    return `<div class="pt-node c-${R[node.rule].cat}"><div class="pt-prem">${allKids(node).map(treeHTML).join("")}</div>
    <div class="pt-bar"></div><span class="pt-rule">${esc2(label(node))}${eig ? ` <i>(${esc2(eig.eigen)})</i>` : ""}</span>
    <div class="pt-concl"><span class="fm">${esc2(show(node.f))}</span></div></div>`;
  }
  var TEX = {
    "∧": "\\land ",
    "∨": "\\lor ",
    "→": "\\to ",
    "↔": "\\leftrightarrow ",
    "¬": "\\neg ",
    "⊥": "\\bot ",
    "∀": "\\forall ",
    "∃": "\\exists ",
    φ: "\\varphi ",
    ψ: "\\psi ",
    χ: "\\chi "
  };
  var tex = (f) => show(f).replace(/[∧∨→↔¬⊥∀∃φψχ]/g, (c) => TEX[c]).replace(/[₀-₉]+/g, (d) => "_{" + [...d].map((c) => c.charCodeAt(0) - 8320).join("") + "}");
  var TEXRULE = {
    "∧": "\\land ",
    "∨": "\\lor ",
    "→": "\\to ",
    "↔": "\\leftrightarrow ",
    "¬": "\\neg ",
    "⊥": "\\bot ",
    "∀": "\\forall ",
    "∃": "\\exists ",
    "₁": "_1",
    "₂": "_2"
  };
  function treeLatex(root) {
    const out = [];
    const go = (node) => {
      if (!node) return;
      if (node.kind === "prem") {
        out.push(`\\AxiomC{$${tex(node.f)}$}`);
        return;
      }
      if (node.kind === "hyp") {
        out.push(`\\AxiomC{$[${tex(node.f)}]^{${node.n}}$}`);
        return;
      }
      const kids = allKids(node);
      kids.forEach(go);
      if (!kids.length) out.push("\\AxiomC{}");
      const nums = node.regions.filter((r) => r.n).map((r) => r.n).join(",");
      const eig = node.regions.find((r) => r.eigen);
      const lab = ruleLab(node.rule).replace(/[∧∨→↔¬⊥∀∃₁₂]/g, (c) => TEXRULE[c]) + (nums ? `^{${nums}}` : "") + (eig ? `\\ (${eig.eigen})` : "");
      out.push(`\\RightLabel{\\scriptsize $${lab}$}`);
      out.push(`\\${["Unary", "Unary", "Binary", "Trinary"][kids.length]}InfC{$${tex(node.f)}$}`);
    };
    if (root) go(root);
    return "% \\usepackage{bussproofs}\n\\begin{prooftree}\n" + out.join("\n") + "\n\\end{prooftree}";
  }
  var fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
  function phrases(lang2) {
    const d = I.data(lang2), fb = I.data("fr");
    return {
      general: d.proof,
      rule: (id) => (d.rules[id] || fb.rules[id]).proof
    };
  }
  function text(root, lang2, premises) {
    const { general: T, rule: says } = phrases(lang2);
    const fm2 = (f) => `<span class="fm">${esc2(show(f))}</span>`;
    const ref = (n2) => `<span class="tp-ref">(${n2})</span>`;
    let n = 0, depth = 0;
    const out = [], txt = [];
    const strip = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const line = (html) => {
      const k = ++n;
      out.push(`<div class="tp-line"><span class="tp-n">(${k})</span><span>${html}</span></div>`);
      txt.push("    ".repeat(depth) + `(${k}) ` + strip(html));
      return k;
    };
    const para = (cls, html) => {
      out.push(`<p class="${cls}">${html}</p>`);
      txt.push(strip(html));
    };
    const memo = [/* @__PURE__ */ new Map()];
    const find = (key) => {
      for (let i = memo.length - 1; i >= 0; i--) if (memo[i].has(key)) return memo[i].get(key);
      return null;
    };
    const hypLine = {};
    const premLine = {};
    const block = (fn) => {
      out.push('<div class="tp-block">');
      memo.push(/* @__PURE__ */ new Map());
      depth++;
      fn();
      depth--;
      memo.pop();
      out.push("</div>");
    };
    if (premises.length) {
      para("tp-head", T.intro);
      premises.forEach((p) => premLine[p.label] = line(`${fm2(p.f)} <span class="tp-j">— ${T.hyp}</span>`));
    } else para("tp-head", T.none);
    function get(node) {
      if (!node) return 0;
      if (node.kind === "prem") return premLine[node.label];
      if (node.kind === "hyp") return hypLine[node.n];
      const key = node.box + "|" + show(node.f);
      const k = find(key);
      if (k) return k;
      const res = derive(node);
      memo[memo.length - 1].set(key, res);
      return res;
    }
    function derive(node) {
      const f = fm2(node.f), r = node.rule;
      const said = says(r);
      if (typeof said === "string") {
        const refs = {};
        node.kids.forEach((kid, k) => refs[k] = ref(get(kid)));
        return line(fill(said, { ...refs, f }));
      }
      const say = said;
      switch (r) {
        case "impI":
        case "notI": {
          const rg = node.regions[0];
          const open2 = r === "notI" && rg.f.k === "not" ? say.absurd : say.start;
          block(() => {
            hypLine[rg.n] = line(fill(open2, { f: fm2(rg.f) }));
            get(node.inner[0]);
          });
          return line(fill(say.end, { f }));
        }
        case "orE": {
          line(fill(say.cases, { 0: ref(get(node.kids[0])), a: fm2(node.kids[0].f) }));
          [0, 1].forEach(
            (k) => block(() => {
              const rg = node.regions[k];
              hypLine[rg.n] = line(fill(k ? say.case2 : say.case1, { f: fm2(rg.f) }));
              get(node.inner[k]);
            })
          );
          return line(fill(say.end, { f }));
        }
        case "allI": {
          const y = `<span class="fm">${esc2(node.regions[0].eigen)}</span>`;
          block(() => {
            line(fill(say.start, { y }));
            get(node.inner[0]);
          });
          return line(fill(say.end, { y, f }));
        }
        case "exE": {
          const from = ref(get(node.kids[0])), rg = node.regions[0], y = `<span class="fm">${esc2(rg.eigen)}</span>`;
          block(() => {
            hypLine[rg.n] = line(fill(say.start, { 0: from, y, h: fm2(rg.f) }));
            get(node.inner[0]);
          });
          return line(fill(say.end, { y, f }));
        }
        default:
          return line(f);
      }
    }
    if (root && root.kind !== "rule") line(fill(T.direct, { 0: ref(get(root)), f: fm2(root.f) }));
    else if (root) get(root);
    para("tp-end", T.end + " ∎");
    return { html: `<div class="tp">${out.join("")}</div>`, plain: txt.join("\n") };
  }

  // src/storage.ts
  var storage_exports = {};
  __export(storage_exports, {
    clear: () => clear,
    clearProofs: () => clearProofs,
    exportAll: () => exportAll,
    getProof: () => getProof,
    importAll: () => importAll,
    load: () => load2,
    loadCustom: () => loadCustom,
    parseExport: () => parseExport,
    save: () => save,
    saveCustom: () => saveCustom,
    setProof: () => setProof
  });
  var KEY = "nd_progress";
  var MAX_AGE = 60 * 60 * 24 * 365;
  var empty = () => ({ v: 1, done: [], seen: [], lang: null, cur: null, wiresBehind: false });
  function readCookie() {
    try {
      const m = document.cookie.match(new RegExp("(?:^|; )" + KEY + "=([^;]*)"));
      return m ? JSON.parse(decodeURIComponent(m[1])) : null;
    } catch {
      return null;
    }
  }
  function readLocal() {
    try {
      const v = localStorage.getItem(KEY);
      return v ? JSON.parse(v) : null;
    } catch {
      return null;
    }
  }
  function load2() {
    const d = readCookie() || readLocal();
    if (!d || typeof d !== "object") return empty();
    const RENAMED = { raa: "dne" };
    const ids = (a) => strings(a).map((x) => RENAMED[x] || x);
    const cur = typeof d.cur === "string" ? RENAMED[d.cur] || d.cur : null;
    return Object.assign(empty(), d, { done: ids(d.done), seen: ids(d.seen), cur });
  }
  function save(data) {
    const json = JSON.stringify(data);
    try {
      document.cookie = KEY + "=" + encodeURIComponent(json) + "; max-age=" + MAX_AGE + "; path=/; SameSite=Lax";
    } catch {
    }
    try {
      localStorage.setItem(KEY, json);
    } catch {
    }
  }
  function clear() {
    try {
      document.cookie = KEY + "=; max-age=0; path=/; SameSite=Lax";
    } catch {
    }
    try {
      localStorage.removeItem(KEY);
    } catch {
    }
  }
  var CKEY = "nd_custom";
  function loadCustom() {
    try {
      const v = JSON.parse(localStorage.getItem(CKEY) || "[]");
      return Array.isArray(v) ? v.filter(isExercise) : [];
    } catch {
      return [];
    }
  }
  function saveCustom(list2) {
    try {
      localStorage.setItem(CKEY, JSON.stringify(list2));
    } catch {
    }
  }
  var PKEY = "nd_proofs";
  function loadProofs() {
    try {
      const v = JSON.parse(localStorage.getItem(PKEY) || "{}");
      return isPlainObject(v) ? v : {};
    } catch {
      return {};
    }
  }
  function writeProofs(all) {
    try {
      localStorage.setItem(PKEY, JSON.stringify(all));
      return true;
    } catch {
      return false;
    }
  }
  var getProof = (key) => loadProofs()[key] || {};
  function setProof(key, slot, data) {
    const all = loadProofs();
    const entry = { ...all[key] || {} };
    if (data) entry[slot] = data;
    else delete entry[slot];
    if (entry.draft || entry.solution) all[key] = { ...entry, at: Date.now() };
    else delete all[key];
    return writeProofs(all);
  }
  function clearProofs() {
    try {
      localStorage.removeItem(PKEY);
    } catch {
    }
  }
  var FILE_APP = "atelier-deduction-naturelle";
  var FILE_FORMAT = 1;
  function exportAll() {
    return {
      app: FILE_APP,
      format: FILE_FORMAT,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      progress: load2(),
      proofs: loadProofs(),
      custom: loadCustom()
    };
  }
  function isPlainObject(x) {
    return !!x && typeof x === "object" && !Array.isArray(x);
  }
  function isExercise(x) {
    return isPlainObject(x) && Array.isArray(x.premises) && x.premises.every((f) => typeof f === "string") && typeof x.goal === "string";
  }
  function strings(a) {
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  }
  function parseExport(data) {
    if (!isPlainObject(data) || data.app !== FILE_APP || data.format !== FILE_FORMAT) return null;
    if (!isPlainObject(data.progress)) return null;
    const p = data.progress;
    const progress = {
      ...empty(),
      done: strings(p.done),
      seen: strings(p.seen),
      lang: typeof p.lang === "string" ? p.lang : null,
      cur: typeof p.cur === "string" ? p.cur : null,
      wiresBehind: p.wiresBehind === true
    };
    const proofs = {};
    if (isPlainObject(data.proofs)) {
      for (const [key, entry] of Object.entries(data.proofs)) {
        if (!isPlainObject(entry)) continue;
        const kept = {};
        if (isPlainObject(entry.draft)) kept.draft = entry.draft;
        if (isPlainObject(entry.solution)) kept.solution = entry.solution;
        if (kept.draft || kept.solution) proofs[key] = { ...kept, at: Number(entry.at) || Date.now() };
      }
    }
    const custom = (Array.isArray(data.custom) ? data.custom : []).filter(isExercise);
    return { progress, proofs, custom };
  }
  function importAll(backup) {
    save(backup.progress);
    saveCustom(backup.custom);
    return writeProofs(backup.proofs);
  }

  // src/ui/context.ts
  var $ = (selector, root = document) => root.querySelector(selector);
  var dom = {
    canvas: $("#canvas"),
    wires: $("#wires"),
    sizer: $("#sizer"),
    world: $("#world"),
    boxes: $("#boxes"),
    wireX: $("#wireX"),
    marquee: $("#marquee"),
    palette: $("#palette"),
    info: $("#info"),
    tip: $("#tip"),
    menu: $("#ctxMenu"),
    toast: $("#toast"),
    modal: $("#modal"),
    modalCard: $("#modalCard")
  };
  var state = {
    save: load2(),
    mode: null,
    // graph, sol, st : posés par le premier niveau ouvert (main.startLevel), avant tout rendu
    graph: null,
    sol: null,
    st: null,
    history: [],
    // instantanés pour « Annuler » (voir editing.snapshot)
    won: false,
    quietWin: false,
    // annulation vers une preuve finie : pas de nouvelle fenêtre de victoire
    newlyOpen: [],
    // niveaux ouverts par la dernière réussite
    bonusNews: false,
    // annoncer les défis à la prochaine victoire
    hint: { open: false, step: 1 },
    // indices : ouverts ? combien dévoilés ?
    sel: null,
    // { kind: 'box', ids: Set } | { kind: 'wire', id }
    focusRule: null,
    // dernière règle survolée dans la palette
    infoShown: void 0,
    // règle décrite dans le panneau de droite
    zoom: 1,
    shown: /* @__PURE__ */ new Set(),
    // boîtes déjà affichées (seules les nouvelles sont animées)
    needCenter: false,
    // centrer la preuve au prochain rendu
    conflictWires: /* @__PURE__ */ new Set(),
    // fils surlignés : ceux qu'une formule saisie obligerait à retirer
    tempWire: null,
    // fil en cours de tracé : { a: {x, y}, b: {x, y} }
    drag: null,
    // geste en cours (voir ui/input.ts)
    clipboard: null,
    // boîtes copiées (Ctrl + C)
    pasteCount: 0,
    seekKey: null
    // dernière entrée montrée par « Entrée à justifier » (boîte/port)
  };
  var fm = (s) => `<span class="fm">${I.esc(s)}</span>`;
  var rich = (s) => s.replace(/`([^`]+)`/g, (_, f) => fm(f));
  var errMsg = (r) => I.t(r.err, r.args || {});
  var toastTimer;
  function toast(html, isError = false) {
    dom.toast.innerHTML = html;
    dom.toast.className = "toast show" + (isError ? " err" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.className = "toast", isError ? 4500 : 2200);
  }
  var levels = () => LV.levels;
  var persist = () => {
    state.save.lang = I.lang;
    save(state.save);
  };
  var doneSet = () => new Set(state.save.done);
  var isDone = (i) => state.save.done.includes(levels()[i].id);
  var isUnlocked2 = (i) => config.unlockAll || isDone(i) || LV.isUnlocked(levels()[i].id, doneSet());
  var unlockedIds = () => new Set(
    levels().filter((_, i) => isUnlocked2(i)).map((l) => l.id)
  );
  var currentLevel = () => state.mode && state.mode.kind === "level" ? levels()[state.mode.idx] : null;
  var chapterOf = (lv) => LV.chapters.find((c) => c.id === lv.ch);
  function nextIdx(from) {
    const order = levels().map((_, i) => i);
    const after = order.slice(from + 1).concat(order.slice(0, from + 1));
    const open2 = after.filter((i) => isUnlocked2(i) && !isDone(i) && i !== from);
    return open2.find((i) => !levels()[i].optional) ?? open2[0] ?? -1;
  }
  function rulesAvailable() {
    const lv = currentLevel();
    if (!lv) return ORDER.slice();
    const set = LV.rulesFor(lv.id);
    return ORDER.filter((r) => set.has(r));
  }
  var newRules = () => currentLevel()?.rules ?? [];
  var isFixedBox = (b) => b.rule === "prem" || b.rule === "goal";
  var selBoxes = () => state.sel && state.sel.kind === "box" ? state.sel.ids : /* @__PURE__ */ new Set();
  var isSelBox = (id) => selBoxes().has(id);
  var selectBoxes = (ids) => {
    state.sel = ids.size ? { kind: "box", ids } : null;
  };
  var deletableSel = () => [...selBoxes()].filter((id) => state.graph.boxes[id] && !isFixedBox(state.graph.boxes[id]));
  function infoRule() {
    if (state.sel && state.sel.kind === "box" && state.sel.ids.size === 1) {
      const b = state.graph.boxes[[...state.sel.ids][0]];
      if (b && R[b.rule]) return b.rule;
    }
    return state.focusRule;
  }
  var base = {
    state,
    dom,
    $,
    fm,
    rich,
    errMsg,
    toast,
    levels,
    persist,
    doneSet,
    isDone,
    isUnlocked: isUnlocked2,
    unlockedIds,
    currentLevel,
    chapterOf,
    nextIdx,
    rulesAvailable,
    newRules,
    isFixedBox,
    selBoxes,
    isSelBox,
    selectBoxes,
    deletableSel,
    infoRule
  };
  var ui = base;

  // src/ui/canvas.ts
  var canvas_exports = {};
  __export(canvas_exports, {
    formulaAt: () => formulaAt,
    render: () => render,
    renderWires: () => renderWires,
    zOf: () => zOf
  });
  var S = ui.state;
  var { dom: dom2 } = ui;
  var { t: t2, esc: esc3 } = I;
  var RESIZE_DIRS = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
  var BOTTOM_LABEL = {
    impI: "botImpI",
    notI: "botContra",
    orE: "botShow",
    allI: "botShow",
    exE: "botShow"
  };
  var formulaAt = (box, port) => show(S.sol.U.full(S.sol.P[box][port]));
  var grips = (id) => RESIZE_DIRS.map((d) => `<i class="rz rz-${d}" data-resize="${id}" data-dir="${d}"></i>`).join("");
  var zOf = (id) => {
    const b = S.graph.boxes[id];
    if (b.z != null) return b.z;
    return ui.isFixedBox(b) ? 1e6 : 0;
  };
  function portHTML(b, port, kind, missing) {
    const g2 = S.graph;
    const wired = kind === "in" ? !!g2.wireInto(b.id, port) : g2.wires.some((w) => w.from.box === b.id && w.from.port === port);
    const cls = [
      "port",
      "p-" + kind,
      wired ? "wired" : "",
      missing.has(b.id + "/" + port) ? "missing" : "",
      b.pins[port] ? "pinned" : ""
    ].join(" ");
    const formula = `<span class="pf">${esc3(formulaAt(b.id, port))}</span>`;
    const dot = '<i class="dot"></i>';
    const title = t2(kind === "in" ? "tipIn" : "tipOut");
    return `<div class="${cls}" data-box="${b.id}" data-port="${port}" title="${title}">${kind === "in" ? dot + formula : formula + dot}</div>`;
  }
  function fixedBoxHTML(b, style, selClass, missing) {
    if (b.rule === "prem") {
      return `<div class="box c-prem${selClass}" data-box="${b.id}" style="${style}">
      <div class="bhead"><span class="tag">${esc3(b.label || "")}</span><span class="bname">${t2("premise")}</span></div>
      <div class="ports outs">${portHTML(b, "out", "out", missing)}</div>${grips(b.id)}</div>`;
    }
    const ok = S.st.complete;
    return `<div class="box c-goal${ok ? " ok" : ""}${selClass}" data-box="${b.id}" style="${style}">
    <div class="ports ins">${portHTML(b, "in0", "in", missing)}</div>
    <div class="bhead"><span class="tag">${ok ? "✓ " : ""}${t2("goal")}</span></div>${grips(b.id)}</div>`;
  }
  function regionHTML(b, rg, k, missing) {
    const y = b.eigen[k] ? `<span class="eig">${esc3(b.eigen[k])}</span>` : "";
    let lab = t2("assume");
    if (rg.eigen) lab = rg.hyp ? t2("letSuch", { y: "§" }) : t2("letFresh", { y: "§" });
    return `<div class="region" data-region="${b.id}:${k}">
    <div class="rtop"><span class="rlab">${lab.replace("§", y)}</span>${rg.hyp ? portHTML(b, rg.hyp, "hyp", missing) : ""}</div>
    <div class="rbot"><span class="rlab2">${t2(BOTTOM_LABEL[b.rule] || "botShow")}</span>${portHTML(b, rg.input, "in", missing)}</div>
  </div>`;
  }
  function boxHTML(b, missing) {
    const style = `left:${b.x}px;top:${b.y}px;${b.w ? `width:${b.w}px;height:${b.h}px;` : ""}`;
    const selClass = ui.isSelBox(b.id) ? " sel" : "";
    if (ui.isFixedBox(b)) return fixedBoxHTML(b, style, selClass, missing);
    const rule = R[b.rule];
    const p = ports(rule);
    const err = S.sol.errors.box[b.id];
    const pending = S.sol.pending.includes(b.id) && S.st.reach.has(b.id) && S.graph.inputsOf(b).every((q) => S.graph.wireInto(b.id, q));
    const ins = p.ins.map((x) => portHTML(b, x, "in", missing)).join("");
    const del = `<button class="x" data-del="${b.id}" title="${t2("remove")}" aria-label="${t2("remove")}">×</button>`;
    const name = esc3(I.ruleName(b.rule));
    const head = `<div class="bhead"><span class="tag" title="${name}">${esc3(I.ruleLabel(b.rule))}</span>${p.regs.length ? `<span class="bname">${name}</span>` : ""}${del}</div>`;
    const regs = p.regs.length ? `<div class="regions">${p.regs.map((rg, k) => regionHTML(b, rg, k, missing)).join("")}</div>` : "";
    let msg = "";
    if (err) msg = `<div class="berr">${t2(err.err, err.args || {})}</div>`;
    else if (pending) msg = `<div class="bwait">${t2("pendingQ")}</div>`;
    const cls = `box ${p.regs.length ? "frame " : ""}c-${rule.cat}${selClass}${err ? " has-err" : ""}`;
    return `<div class="${cls}" data-box="${b.id}" style="${style}">
    ${ins ? `<div class="ports ins">${ins}</div>` : ""}${head}${regs}${msg}
    <div class="ports outs">${portHTML(b, "out", "out", missing)}</div>${grips(b.id)}</div>`;
  }
  function render() {
    if (S.needCenter) {
      S.needCenter = false;
      render();
      if (ui.geometry.centerLayout()) render();
      return;
    }
    const g2 = S.graph;
    S.sol = g2.solve();
    S.st = g2.status(S.sol);
    const missing = new Set(S.st.missing.map((m) => m.box + "/" + m.port));
    const ids = g2.order.slice().sort((a, b) => g2.depth(a) - g2.depth(b) || zOf(a) - zOf(b) || g2.order.indexOf(a) - g2.order.indexOf(b));
    dom2.boxes.innerHTML = ids.map((id) => boxHTML(g2.boxes[id], missing)).join("");
    if (S.shown.size) {
      ids.filter((id) => !S.shown.has(id)).forEach((id) => ui.geometry.boxEl(id)?.classList.add("fresh"));
    }
    S.shown = new Set(ids);
    sizeWorld();
    renderWires();
    renderStatus();
    renderSelTools();
    ui.$("#views").classList.toggle("invisible", !S.st.complete);
    if (ui.infoRule() !== S.infoShown) {
      ui.panels.renderInfo();
      ui.panels.renderPaletteActive();
    }
  }
  function sizeWorld() {
    let w = 0;
    let h = 0;
    dom2.boxes.querySelectorAll(".box").forEach((el) => {
      const b = S.graph.boxes[el.dataset.box];
      w = Math.max(w, b.x + el.offsetWidth);
      h = Math.max(h, b.y + el.offsetHeight);
    });
    w = Math.max(w + 400, dom2.canvas.clientWidth / S.zoom);
    h = Math.max(h + 300, dom2.canvas.clientHeight / S.zoom);
    Object.assign(dom2.world.style, { width: w + "px", height: h + "px", transform: `scale(${S.zoom})` });
    Object.assign(dom2.sizer.style, { width: w * S.zoom + "px", height: h * S.zoom + "px" });
    dom2.wires.setAttribute("width", String(w));
    dom2.wires.setAttribute("height", String(h));
  }
  function curve2(a, b) {
    const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
    return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`;
  }
  function curvePoint(a, b, s) {
    const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
    const u = 1 - s;
    const k = [u * u * u, 3 * u * u * s, 3 * u * s * s, s * s * s];
    return {
      x: (k[0] + k[1]) * a.x + (k[2] + k[3]) * b.x,
      y: k[0] * a.y + k[1] * (a.y + dy) + k[2] * (b.y - dy) + k[3] * b.y
    };
  }
  var BOX_RADIUS = 8;
  var LABEL_RADIUS = 6;
  var HIT_SAMPLES = 48;
  function paintedBoxes() {
    const zones = [];
    for (const el of dom2.boxes.querySelectorAll(".box")) {
      const id = el.dataset.box;
      zones.push({ id, rx: BOX_RADIUS, ...ui.geometry.worldRect(el) });
      for (const pf of el.querySelectorAll(`.port[data-box="${id}"] .pf`))
        zones.push({ id, rx: LABEL_RADIUS, ...ui.geometry.worldRect(pf) });
    }
    return zones;
  }
  var INNER_PORT = /^r\d+(h|in)$/;
  function wireBoxes(w) {
    const g2 = S.graph;
    const set = /* @__PURE__ */ new Set();
    const parentOf = (id) => g2.boxes[id].parent?.split(":")[0];
    for (const end of [w.from, w.to]) {
      let id = INNER_PORT.test(end.port) ? end.box : parentOf(end.box);
      while (id && g2.boxes[id]) {
        set.add(id);
        id = parentOf(id);
      }
    }
    return set;
  }
  var inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  function hiddenAt(p, rects, mine) {
    for (let i = rects.length - 1; i >= 0; i--) if (inside(p, rects[i])) return !mine.has(rects[i].id);
    return false;
  }
  function tuckWire(w, a, b, rects) {
    const box = {
      x: Math.min(a.x, b.x) - 4,
      y: Math.min(a.y, b.y) - 60,
      w: Math.abs(a.x - b.x) + 8,
      h: Math.abs(a.y - b.y) + 120
    };
    const near = rects.filter(
      (r) => r.x < box.x + box.w && box.x < r.x + r.w && r.y < box.y + box.h && box.y < r.y + r.h
    );
    const mine = wireBoxes(w);
    if (!near.some((r) => !mine.has(r.id))) return null;
    const id = "tuck-" + String(w.id).replace(/[^\w-]/g, "");
    const shapes = near.map(
      (r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="${mine.has(r.id) ? "#fff" : "#000"}"/>`
    ).join("");
    const mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${box.x - 20}" y="${box.y - 20}" width="${box.w + 40}" height="${box.h + 40}"><rect x="${box.x - 20}" y="${box.y - 20}" width="${box.w + 40}" height="${box.h + 40}" fill="#fff"/>${shapes}</mask>`;
    let hit = "";
    let open2 = false;
    for (let i = 0; i <= HIT_SAMPLES; i++) {
      const p = curvePoint(a, b, i / HIT_SAMPLES);
      if (hiddenAt(p, near, mine)) open2 = false;
      else {
        hit += `${open2 ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)} `;
        open2 = true;
      }
    }
    return { mask, maskRef: ` mask="url(#${id})"`, hit: hit.trim() };
  }
  function renderWires() {
    let html = "";
    let defs = "";
    let mid = null;
    const rects = S.save.wiresBehind ? paintedBoxes() : null;
    for (const w of S.graph.wires) {
      const a = ui.geometry.portPos(w.from.box, w.from.port);
      const b = ui.geometry.portPos(w.to.box, w.to.port);
      if (!a || !b) continue;
      const err = S.sol.errors.wire[w.id];
      const isSel = S.sel?.kind === "wire" && S.sel.id === w.id;
      if (isSel) mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const d = curve2(a, b);
      const cls = `wire${err ? " err" : ""}${isSel ? " sel" : ""}${S.conflictWires.has(w.id) ? " conflict" : ""}`;
      const title = err ? esc3(t2(err.err, err.args || {})) : t2("removeWire");
      const tuck = rects && !isSel ? tuckWire(w, a, b, rects) : null;
      if (tuck) defs += tuck.mask;
      const hitD = tuck ? tuck.hit : d;
      html += `<path class="${cls}" d="${d}"${tuck ? tuck.maskRef : ""}/>`;
      if (hitD) html += `<path class="hit" data-wire="${w.id}" d="${hitD}"><title>${title}</title></path>`;
    }
    if (S.tempWire) html += `<path class="wire temp" d="${curve2(S.tempWire.a, S.tempWire.b)}"/>`;
    dom2.wires.innerHTML = (defs ? `<defs>${defs}</defs>` : "") + html;
    const x = dom2.wireX;
    x.hidden = !mid;
    if (mid) {
      Object.assign(x.style, { left: mid.x + "px", top: mid.y + "px" });
      x.title = t2("removeWire");
    }
  }
  function renderStatus() {
    const g2 = S.graph;
    const prem = g2.order.filter((id) => g2.boxes[id].rule === "prem").map((id) => show(g2.boxes[id].f));
    const seq = ui.$("#seq");
    seq.innerHTML = `<span class="slab">${t2("hyps")} :</span> ${prem.length ? prem.map(ui.fm).join(", ") : `<i>${t2("noHyp")}</i>`}
    <span class="ssep">·</span> <span class="slab">${t2("toProve")} :</span> ${ui.fm(show(g2.boxes[g2.goalId].f))}`;
    seq.title = ui.panels.readSequent().replace(/`|<[^>]+>/g, "");
    const el = ui.$("#status");
    el.className = "status" + (S.st.complete ? " ok" : "");
    if (S.st.complete) el.textContent = "✓ " + t2("complete");
    else if (!g2.wireInto(g2.goalId, "in0")) el.textContent = t2("stGoal");
    else if (S.st.bad.length) el.textContent = t2("stErrors", { n: new Set(S.st.bad).size });
    else el.textContent = t2("stMissing", { n: S.st.missing.length });
  }
  function renderSelTools() {
    const n = [...ui.selBoxes()].filter((id) => S.graph.boxes[id]).length;
    const el = ui.$("#selTools");
    el.classList.toggle("invisible", !n);
    el.innerHTML = `<span>${t2("selCount", { n: n || 1 })}</span>
    <button class="btn sm" data-act="back" title="${t2("toBackTip")}">${t2("toBack")}</button>
    <button class="btn sm" data-act="front" title="${t2("toFrontTip")}">${t2("toFront")}</button>
    <button class="btn sm danger${ui.deletableSel().length ? "" : " invisible"}" data-act="del">${t2("remove")}</button>`;
  }

  // src/ui/dialogs.ts
  var dialogs_exports = {};
  __export(dialogs_exports, {
    BONUS_NEWS: () => BONUS_NEWS,
    openCookies: () => openCookies,
    openHelp: () => openHelp,
    openLicense: () => openLicense,
    openText: () => openText,
    openTree: () => openTree,
    showAnnounce: () => showAnnounce,
    showBonus: () => showBonus,
    showWin: () => showWin,
    toggleHelpMenu: () => toggleHelpMenu
  });
  var S2 = ui.state;
  var { t: t3, esc: esc4 } = I;
  var openModal = (html, wide = false) => ui.overlays.openModal(html, wide);
  var closeModal = () => ui.overlays.closeModal();
  var onEach = (selector, handler) => ui.overlays.onEach(selector, handler);
  var advancedRules = (derived) => ORDER.filter((id) => R[id].cat === "adv" && !!R[id].derived === derived);
  var ruleItems = (ids) => ids.map(
    (id) => `<li><span class="tag c-adv">${esc4(I.ruleLabel(id))}</span><span><b>${esc4(I.ruleName(id))}</b> — ${esc4(I.ruleDesc(id))}</span></li>`
  ).join("");
  var BONUS_NEWS = "#defis";
  var levelLink = (lv) => `<li><button class="linkish" data-go="${ui.levels().indexOf(lv)}">${esc4(I.pick(lv.title))}</button></li>`;
  var bindLevelLinks = () => onEach("[data-go]", (b) => {
    closeModal();
    ui.main.startLevel(Number(b.dataset.go));
  });
  var bindToLevels = () => {
    const btn = ui.$("#wLevels");
    btn.onclick = () => {
      closeModal();
      ui.levelMap.open();
    };
    btn.focus({ preventScroll: true });
  };
  function openHelp() {
    const keys = (combo) => combo.split(/\s*,\s*/).map(
      (x) => `<span class="keys-combo">${x.split(" + ").map((c) => `<kbd>${esc4(c)}</kbd>`).join(" + ")}</span>`
    ).join(" ");
    const rows = (list2, fmt) => list2.map(([k, d]) => `<tr><td>${fmt(k)}</td><td>${esc4(d)}</td></tr>`).join("");
    openModal(
      `<h2>${t3("helpTitle")}</h2>
    <div class="helpgrid">
      <section><h3>${t3("helpMouse")}</h3><table class="help">${rows(I.list("helpMouseList"), esc4)}</table></section>
      <section><h3>${t3("helpKeys")}</h3><table class="help">${rows(I.list("helpKeysList"), keys)}</table><p class="small">${t3("helpMac")}</p></section>
    </div>
    <div class="row"><button class="btn btn-main" data-close>${t3("close")}</button></div>`,
      true
    );
  }
  var LICENSE_URL = "https://creativecommons.org/licenses/by-nc-sa/4.0/";
  function openLicense() {
    const deed = LICENSE_URL + (I.lang === "fr" ? "deed.fr" : "");
    const items = I.list("licenseList").map(([k, d]) => `<li><b>${esc4(k)}</b> — ${esc4(d)}</li>`).join("");
    openModal(
      `<h2>${t3("licenseTitle")}</h2>
    <p>${t3("licenseIntro")}</p>
    <ul class="license">${items}</ul>
    <p>${t3("licenseOther")}</p>
    <p><a href="${deed}" target="_blank" rel="noopener license">${t3("licenseLink")}</a></p>
    <div class="row"><button class="btn btn-main" data-close>${t3("close")}</button></div>`
    );
  }
  function openCookies() {
    openModal(
      `<h2>${t3("cookiesTitle")}</h2>
    <p>${t3("cookiesIntro")}</p>
    <p class="warn-note">${t3("cookiesWarn")}</p>
    <p>${t3("cookiesExport")}</p>
    <div class="row"><button class="btn btn-main" data-close>${t3("close")}</button></div>`
    );
  }
  function toggleHelpMenu(open2) {
    const menu = ui.$("#helpMenu");
    const show2 = open2 ?? menu.hidden;
    menu.hidden = !show2;
    ui.$("#btnHelp").setAttribute("aria-expanded", String(show2));
    if (show2) menu.querySelector("button")?.focus();
  }
  async function copyToClipboard(text2) {
    try {
      await navigator.clipboard.writeText(text2);
      ui.toast(t3("copied"));
    } catch {
      ui.toast(t3("copyFail"), true);
    }
  }
  var proofTree = () => tree(S2.graph, S2.graph.solve());
  function openTree() {
    const tree2 = proofTree();
    openModal(
      `<h2>${t3("treeTitle")}</h2><p class="small">${t3("treeIntro")}</p>
    <div class="pt-wrap"><div class="pt">${treeHTML(tree2)}</div></div>
    <div class="row"><button class="btn" id="cpTex">${t3("copyLatex")}</button><button class="btn btn-main" data-close>${t3("close")}</button></div>`,
      true
    );
    ui.$("#cpTex").onclick = () => copyToClipboard(treeLatex(tree2));
  }
  function openText() {
    const g2 = S2.graph;
    const prem = g2.order.filter((id) => g2.boxes[id].rule === "prem").map((id) => ({ label: g2.boxes[id].label ?? "", f: g2.boxes[id].f }));
    const res = text(proofTree(), I.lang, prem);
    openModal(
      `<h2>${t3("textTitle")}</h2><p class="small">${t3("textIntro")}</p>${res.html}
    <div class="row"><button class="btn" id="cpTxt">${t3("copyText")}</button><button class="btn btn-main" data-close>${t3("close")}</button></div>`,
      true
    );
    ui.$("#cpTxt").onclick = () => copyToClipboard(res.plain);
  }
  function winMessage() {
    const mode2 = S2.mode;
    if (mode2.kind === "sandbox") return t3(mode2.newlyValid ? "sbWinNew" : "sbWinAgain");
    const mainDone = ui.levels().every((l, i) => l.bonus || ui.isDone(i));
    if (!mainDone) return t3("winText");
    return t3(ui.nextIdx(mode2.idx) < 0 ? "allDone" : "allReqDone");
  }
  function showWin() {
    if (!S2.won || !S2.st.complete || ui.overlays.isModalOpen()) return;
    if (S2.bonusNews) {
      S2.bonusNews = false;
      showBonus(true);
      return;
    }
    const opened = S2.newlyOpen.map(levelLink).join("");
    const unlocked = opened ? `<div class="unlocked"><p><b>${t3(S2.newlyOpen.length > 1 ? "unlockedMany" : "unlockedOne")}</b></p><ul>${opened}</ul></div>` : "";
    openModal(`<div class="win"><div class="medal">∎</div><h2 style="justify-content:center">${t3("winTitle")}</h2>
    <p>${winMessage()}</p>${unlocked}
    <div class="row win-views"><button class="btn sm view-btn" id="wTree">${t3("treeBtn")}</button><button class="btn sm view-btn" id="wText">${t3("textBtn")}</button></div>
    <div class="row"><button class="btn" data-close>${t3("stay")}</button><button class="btn btn-main" id="wLevels">${t3("toLevels")}</button></div></div>`);
    bindLevelLinks();
    ui.$("#wTree").onclick = openTree;
    ui.$("#wText").onclick = openText;
    bindToLevels();
  }
  function showAnnounce(lv) {
    openModal(`<div class="newsmodal"><span class="nlab">${t3("newsLab")}</span><h2>${esc4(I.pick(lv.title))}</h2>
    <p>${ui.rich(I.pick(lv.announce))}</p>
    <div class="row"><button class="btn btn-main" data-close>${t3("newsOk")}</button></div></div>`);
    setTimeout(() => ui.$("#modalCard [data-close]")?.focus({ preventScroll: true }), 50);
  }
  function showBonus(fromWin) {
    const tools = ruleItems(advancedRules(true));
    const iff = ruleItems(advancedRules(false));
    const levels2 = ui.levels().filter((l) => l.bonus).map(levelLink).join("");
    openModal(`<div class="win bonusnews"><div class="medal adv">★</div><h2 style="justify-content:center">${t3("bonusTitle")}</h2>
    ${fromWin ? `<p><b>${t3("bonusDone", { n: LV.baseCount(ui.doneSet()) })}</b></p>` : ""}<p>${t3("bonusText")}</p>
    <ul class="advlist">${tools}</ul>
    ${iff ? `<p>${t3("bonusIff")}</p><ul class="advlist">${iff}</ul>` : ""}
    <div class="unlocked"><p><b>${t3("bonusLevels")}</b></p><ul>${levels2}</ul></div>
    <div class="row"><button class="btn" data-close>${t3(fromWin ? "stay" : "close")}</button>
      <button class="btn btn-main" id="wLevels">${t3("toLevels")}</button></div></div>`);
    bindLevelLinks();
    bindToLevels();
  }

  // src/ui/editing.ts
  var editing_exports = {};
  __export(editing_exports, {
    commit: () => commit,
    copySelection: () => copySelection,
    deleteBox: () => deleteBox,
    deleteSelection: () => deleteSelection,
    deleteWire: () => deleteWire,
    openPin: () => openPin,
    paste: () => paste,
    pushHistory: () => pushHistory,
    restack: () => restack,
    snapshot: () => snapshot,
    undo: () => undo
  });
  var S3 = ui.state;
  var { dom: dom3 } = ui;
  var { t: t4, esc: esc5 } = I;
  var snapshot = () => JSON.parse(JSON.stringify(S3.graph.toJSON()));
  function pushHistory(snap) {
    S3.history.push(snap);
    if (S3.history.length > config.historyLimit) S3.history.shift();
  }
  function commit(fn) {
    const snap = snapshot();
    const r = fn();
    if (!r.ok) return r;
    pushHistory(snap);
    ui.main.changed();
    return { ok: true };
  }
  function undo() {
    const prev = S3.history.pop();
    if (!prev) return;
    S3.graph = Graph.fromJSON(prev);
    S3.sel = null;
    S3.won = false;
    S3.quietWin = true;
    ui.main.changed();
    S3.quietWin = false;
  }
  function deleteSelection() {
    const ids = [...ui.selBoxes()];
    S3.sel = null;
    if (ids.length) {
      commit(() => {
        ids.forEach((id) => S3.graph.removeBox(id));
        return { ok: true };
      });
    }
    ui.canvas.render();
  }
  function deleteBox(id) {
    ui.selBoxes().delete(id);
    commit(() => ({ ok: S3.graph.removeBox(id) }));
    ui.canvas.render();
  }
  function deleteWire(id) {
    S3.sel = null;
    commit(() => {
      S3.graph.disconnect(id);
      return { ok: true };
    });
  }
  function restack(front) {
    const g2 = S3.graph;
    const { zOf: zOf2 } = ui.canvas;
    const ids = [...ui.selBoxes()].filter((id) => g2.boxes[id]);
    if (!ids.length) return;
    commit(() => {
      const others = g2.order.map(zOf2);
      ids.sort((a, b) => zOf2(a) - zOf2(b));
      const base2 = front ? Math.max(...others) + 1 : Math.min(...others) - ids.length;
      ids.forEach((id, i) => g2.boxes[id].z = base2 + i);
      return { ok: true };
    });
  }
  function copySelection() {
    const g2 = S3.graph;
    const ids = /* @__PURE__ */ new Set();
    ui.selBoxes().forEach((id) => {
      const b = g2.boxes[id];
      if (!b || ui.isFixedBox(b)) return;
      ids.add(id);
      g2.descendants(id).forEach((d) => ids.add(d));
    });
    if (!ids.size) return;
    const list2 = g2.order.filter((id) => ids.has(id));
    S3.clipboard = {
      boxes: list2.map((id) => JSON.parse(JSON.stringify(g2.boxes[id]))),
      wires: g2.wires.filter((w) => ids.has(w.from.box) && ids.has(w.to.box)).map((w) => ({ from: { ...w.from }, to: { ...w.to } }))
    };
    S3.pasteCount = 0;
    ui.toast(t4(list2.length === 1 ? "copied1" : "copiedN", { n: list2.length }));
  }
  function paste() {
    const clip = S3.clipboard;
    if (!clip) return;
    const allowed = new Set(ui.rulesAvailable());
    const boxes = clip.boxes.filter((b) => allowed.has(b.rule));
    if (!boxes.length) {
      ui.toast(t4("pasteNone"), true);
      return;
    }
    S3.pasteCount++;
    const d = config.pasteOffset * S3.pasteCount;
    const copyOf = {};
    commit(() => {
      const g2 = S3.graph;
      boxes.forEach((b) => {
        const nb = g2.addBox(b.rule, b.x + d, b.y + d);
        if (b.w) Object.assign(nb, { w: b.w, h: b.h });
        nb.pins = { ...b.pins };
        copyOf[b.id] = nb.id;
      });
      boxes.forEach((b) => {
        if (!b.parent) return;
        const [pid, k] = b.parent.split(":");
        const fallback = g2.boxes[pid] ? b.parent : null;
        g2.boxes[copyOf[b.id]].parent = copyOf[pid] ? `${copyOf[pid]}:${k}` : fallback;
      });
      clip.wires.forEach((w) => {
        if (!copyOf[w.from.box] || !copyOf[w.to.box]) return;
        g2.connect({ box: copyOf[w.from.box], port: w.from.port }, { box: copyOf[w.to.box], port: w.to.port });
      });
      return { ok: true };
    });
    ui.selectBoxes(new Set(Object.values(copyOf)));
    ui.canvas.render();
  }
  var FORMULA_KEYS = ["¬", "∧", "∨", "→", "↔", "⊥", "∀", "∃", "(", ")"];
  var HOLE = /\p{L}[₀-₉]+/gu;
  var HOLE_ONE = /\p{L}[₀-₉]+/u;
  function openPin(box, port) {
    const g2 = S3.graph;
    const b = g2.boxes[box];
    if (ui.isFixedBox(b)) {
      ui.toast(t4("fixedPort"));
      return;
    }
    const pin = b.pins[port];
    const cur = S3.sol.U.full(S3.sol.P[box][port]);
    const initial = pin ? show(pin) : cur.k === "fmeta" ? "" : show(cur);
    const cat = R[b.rule].cat;
    ui.overlays.openModal(`<h2><span class="tag" style="background:var(--${cat})">${esc5(I.ruleLabel(b.rule))}</span>${t4("pinTitle")}</h2>
    <p class="prompt">${t4("pinText", { f: ui.canvas.formulaAt(box, port) })}</p>
    <input class="field" id="pIn" autocomplete="off" spellcheck="false" value="${esc5(initial)}">
    <div class="keys">${FORMULA_KEYS.map((k) => `<button data-key="${esc5(k)}">${esc5(k)}</button>`).join("")}</div>
    <div class="preview" id="pPrev"></div>
    <p class="small syntax">${t4("syntaxHelp")}</p>
    <div class="row">${pin ? `<button class="btn danger" id="pDel">${t4("pinRemove")}</button>` : ""}
      <button class="btn" data-close>${t4("cancel")}</button><button class="btn btn-main" id="pOk">${t4("confirm")}</button></div>`);
    const input = ui.$("#pIn");
    const prev = ui.$("#pPrev");
    const showError = (html) => {
      prev.className = "preview bad";
      prev.innerHTML = html;
    };
    const update = () => {
      prev.className = "preview";
      prev.textContent = "";
      if (!input.value.trim()) return null;
      const holes = [...new Set(input.value.match(HOLE) || [])];
      if (holes.length) {
        showError(t4("pinHoles", { list: holes.join(", ") }));
        return void 0;
      }
      try {
        const f = parse(input.value);
        prev.innerHTML = `${t4("preview")} : ${ui.fm(show(f))}`;
        return f;
      } catch (e) {
        showError(esc5(e instanceof ParseError ? t4(e.code, e.info) : e instanceof Error ? e.message : String(e)));
        return void 0;
      }
    };
    const submit = () => {
      const f = update();
      if (f === void 0) return;
      const r = commit(() => g2.pin(box, port, f));
      if (r.ok) {
        ui.overlays.closeModal();
        return;
      }
      const bad = f ? g2.pinConflicts(box, port, f) : null;
      if (!bad || !bad.length) {
        showError(ui.errMsg(r));
        return;
      }
      S3.conflictWires = new Set(bad);
      ui.canvas.renderWires();
      const one = bad.length === 1;
      showError(
        `${t4(one ? "pinConflict1" : "pinConflictN", { n: bad.length })} <button class="btn sm danger" id="pFix">${t4(one ? "pinFix1" : "pinFixN", { n: bad.length })}</button>`
      );
      dom3.modal.classList.add("peek");
      ui.$("#pFix").onclick = () => {
        commit(() => {
          bad.forEach((id) => g2.disconnect(id));
          return g2.pin(box, port, f);
        });
        S3.conflictWires = /* @__PURE__ */ new Set();
        ui.overlays.closeModal();
        ui.canvas.render();
      };
    };
    input.addEventListener("input", update);
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      submit();
    });
    ui.$("#pOk").onclick = submit;
    if (pin) {
      ui.$("#pDel").onclick = () => {
        commit(() => g2.pin(box, port, null));
        ui.overlays.closeModal();
      };
    }
    ui.overlays.onEach("[data-key]", (btn) => {
      const k = btn.dataset.key;
      const a = input.selectionStart ?? input.value.length;
      const z = input.selectionEnd ?? a;
      input.value = input.value.slice(0, a) + k + input.value.slice(z);
      input.focus();
      input.setSelectionRange(a + k.length, a + k.length);
      update();
    });
    update();
    input.focus();
    const hole = HOLE_ONE.exec(input.value);
    if (hole) input.setSelectionRange(hole.index, hole.index + hole[0].length);
    else input.select();
  }

  // src/ui/geometry.ts
  var geometry_exports = {};
  __export(geometry_exports, {
    autoFit: () => autoFit,
    boxEl: () => boxEl,
    centerLayout: () => centerLayout,
    clearGoal: () => clearGoal,
    isFrame: () => isFrame,
    portPos: () => portPos,
    recenter: () => recenter,
    refit: () => refit,
    regionIndex: () => regionIndex,
    reparent: () => reparent,
    seekUnlinked: () => seekUnlinked,
    setZoom: () => setZoom,
    toWorld: () => toWorld,
    worldRect: () => worldRect
  });
  var S4 = ui.state;
  var { dom: dom4 } = ui;
  var t5 = I.t;
  function toWorld(cx, cy) {
    const r = dom4.world.getBoundingClientRect();
    return { x: (cx - r.left) / S4.zoom, y: (cy - r.top) / S4.zoom };
  }
  function worldRect(el) {
    const r = el.getBoundingClientRect();
    const a = toWorld(r.left, r.top);
    return { x: a.x, y: a.y, w: r.width / S4.zoom, h: r.height / S4.zoom };
  }
  var boxEl = (id) => dom4.boxes.querySelector(`.box[data-box="${id}"]`);
  var regionEl = (rid) => dom4.boxes.querySelector(`.region[data-region="${rid}"]`);
  function portPos(box, port) {
    const el = dom4.boxes.querySelector(`.port[data-box="${box}"][data-port="${port}"] .dot`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return toWorld(r.left + r.width / 2, r.top + r.height / 2);
  }
  var isFrame = (b) => {
    const r = R[b.rule];
    return !!(r && r.regions.length);
  };
  var regionCount = (b) => R[b.rule] && R[b.rule].regions.length || 1;
  function regionAt(px, py, exclude) {
    let best = null;
    let bestDepth = -1;
    dom4.boxes.querySelectorAll(".region").forEach((el) => {
      const rid = el.dataset.region;
      const owner = rid.split(":")[0];
      if (exclude.has(owner)) return;
      const r = worldRect(el);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        const d = S4.graph.depth(owner);
        if (d > bestDepth) {
          best = rid;
          bestDepth = d;
        }
      }
    });
    return best;
  }
  function reparent(id) {
    const g2 = S4.graph;
    const b = g2.boxes[id];
    if (ui.isFixedBox(b)) {
      b.parent = null;
      return;
    }
    b.parent = regionAt(b.x + 14, b.y + 12, /* @__PURE__ */ new Set([id, ...g2.descendants(id)]));
  }
  function refit(frameId) {
    const g2 = S4.graph;
    const f = g2.boxes[frameId];
    for (const id of g2.order) {
      const b = g2.boxes[id];
      if (!b.parent || b.parent.split(":")[0] !== frameId) continue;
      const el = regionEl(b.parent);
      const r = el && worldRect(el);
      const out = !r || b.x + 14 < r.x || b.x + 14 > r.x + r.w || b.y + 12 < r.y || b.y + 12 > r.y + r.h;
      if (out) b.parent = f.parent;
    }
  }
  function regionIndex(frameId, id) {
    const g2 = S4.graph;
    let reg = g2.boxes[id].parent;
    while (reg) {
      const [owner, k] = reg.split(":");
      if (owner === frameId) return Number(k);
      reg = g2.boxes[owner].parent;
    }
    return -1;
  }
  function shiftRegions(frameId, dw) {
    const g2 = S4.graph;
    for (const c of g2.descendants(frameId)) {
      const k = regionIndex(frameId, c);
      if (k > 0) g2.boxes[c].x += Math.round(k * dw);
    }
  }
  function fitWidths() {
    let grew = false;
    dom4.boxes.querySelectorAll(".box").forEach((el) => {
      const b = S4.graph.boxes[el.dataset.box];
      if (!b || !b.w) return;
      let diff = 0;
      el.querySelectorAll(".ports, .rtop, .rbot").forEach((row) => {
        if (row.closest(".box") !== el) return;
        const cs = getComputedStyle(row);
        const kids = [...row.children].filter((c) => c.offsetWidth);
        if (!kids.length) return;
        const gap = parseFloat(cs.columnGap) || 0;
        const widthOf = (c) => Math.max(c.offsetWidth, c.scrollWidth, ...[...c.children].map((x) => x.scrollWidth));
        const need = kids.reduce((sum, c) => sum + widthOf(c), 0) + gap * (kids.length - 1);
        const avail = row.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
        diff = Math.max(diff, need - avail);
      });
      if (diff > 0.5) {
        const add = Math.ceil(diff + 4);
        b.w = b.w + add * regionCount(b);
        shiftRegions(b.id, add);
        grew = true;
      }
    });
    return grew;
  }
  function autoFit() {
    const g2 = S4.graph;
    let grew = fitWidths();
    const frames = g2.order.filter((id) => isFrame(g2.boxes[id])).sort((a, b) => g2.depth(b) - g2.depth(a));
    for (const id of frames) {
      const f = g2.boxes[id];
      const n = R[f.rule].regions.length;
      let dw = 0;
      let dh = 0;
      let dl = 0;
      let dt = 0;
      for (let k = 0; k < n; k++) {
        const rel = regionEl(`${id}:${k}`);
        if (!rel) continue;
        const r = worldRect(rel);
        g2.descendants(id).forEach((c) => {
          let reg = g2.boxes[c].parent;
          while (reg && reg.split(":")[0] !== id) reg = g2.boxes[reg.split(":")[0]].parent;
          if (reg !== `${id}:${k}`) return;
          const el = boxEl(c);
          if (!el) return;
          const cr = worldRect(el);
          cr.y -= 28;
          cr.h += 56;
          dw = Math.max(dw, cr.x + cr.w + 14 - (r.x + r.w));
          dh = Math.max(dh, cr.y + cr.h + 50 - (r.y + r.h));
          dl = Math.max(dl, r.x + 8 - cr.x);
          dt = Math.max(dt, r.y + 30 - cr.y);
        });
      }
      if (dw > 0 || dh > 0) {
        const add = Math.ceil(Math.max(0, dw));
        f.w = (f.w ?? 0) + add * n;
        f.h = (f.h ?? 0) + Math.ceil(Math.max(0, dh));
        shiftRegions(id, add);
        grew = true;
      }
      dl = Math.min(Math.ceil(dl), f.x);
      dt = Math.min(Math.ceil(dt), f.y);
      if (dl > 0) {
        f.x -= dl;
        f.w = (f.w ?? 0) + dl * n;
        shiftRegions(id, dl);
        grew = true;
      }
      if (dt > 0) {
        f.y -= dt;
        f.h = (f.h ?? 0) + dt;
        grew = true;
      }
    }
    return grew;
  }
  function clearGoal() {
    const g2 = S4.graph;
    const goal = g2.boxes[g2.goalId];
    const ge = boxEl(goal.id);
    if (!ge) return false;
    const gr = worldRect(ge);
    let bottom = null;
    g2.order.forEach((id) => {
      const b = g2.boxes[id];
      if (!isFrame(b) || b.parent) return;
      const el = boxEl(id);
      if (!el) return;
      const r = worldRect(el);
      const overlaps = r.x < gr.x + gr.w && r.x + r.w > gr.x && r.y < gr.y + gr.h && r.y + r.h > gr.y;
      if (overlaps) bottom = Math.max(bottom ?? 0, r.y + r.h);
    });
    if (bottom === null) return false;
    goal.y = Math.round(bottom + 60);
    return true;
  }
  function extent() {
    const els = [...dom4.boxes.querySelectorAll(".box")];
    if (!els.length) return null;
    const e = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
    els.forEach((el) => {
      const r = worldRect(el);
      e.x1 = Math.min(e.x1, r.x);
      e.y1 = Math.min(e.y1, r.y - 30);
      e.x2 = Math.max(e.x2, r.x + r.w);
      e.y2 = Math.max(e.y2, r.y + r.h + 30);
    });
    return e;
  }
  function zoomToFit(fit) {
    S4.zoom = Math.max(config.zoom.minAutoFit, Math.floor(Math.min(1, fit) * 10) / 10);
    ui.$("#zLbl").textContent = Math.round(S4.zoom * 100) + "%";
  }
  var shiftAll = (dx, dy) => S4.graph.order.forEach((id) => {
    S4.graph.boxes[id].x += dx;
    S4.graph.boxes[id].y += dy;
  });
  function alignStart() {
    const g2 = S4.graph;
    const GAP = 40;
    const place = (b, x) => {
      b.x = Math.round(x);
      const el = boxEl(b.id);
      if (el) el.style.left = b.x + "px";
    };
    const width = (b) => boxEl(b.id)?.offsetWidth ?? 0;
    const prem = g2.order.map((id) => g2.boxes[id]).filter((b) => b.rule === "prem");
    for (let i = 1; i < prem.length; i++) {
      const minX = prem[i - 1].x + width(prem[i - 1]) + GAP;
      if (prem[i].x < minX) place(prem[i], minX);
    }
    if (!prem.length) return;
    const left = Math.min(...prem.map((b) => b.x));
    const right = Math.max(...prem.map((b) => b.x + width(b)));
    const goal = g2.boxes[g2.goalId];
    place(goal, (left + right) / 2 - width(goal) / 2);
  }
  function centerLayout() {
    alignStart();
    const e = extent();
    if (!e) return false;
    const { canvas } = dom4;
    zoomToFit((canvas.clientWidth - 40) / (e.x2 - e.x1));
    const vw = canvas.clientWidth / S4.zoom;
    const vh = canvas.clientHeight / S4.zoom;
    const dx = Math.round(Math.max(20, (vw - (e.x2 - e.x1)) / 2) - e.x1);
    let dy = Math.round(30 - e.y1);
    const g2 = S4.graph;
    const goalEl = boxEl(g2.goalId);
    if (goalEl && !g2.order.some((id) => g2.boxes[id].rule === "prem")) {
      const gr = worldRect(goalEl);
      const target = Math.max(30 + (gr.y - e.y1), Math.min(vh - gr.h - 70, 430));
      dy = Math.round(target - gr.y);
    }
    shiftAll(dx, dy);
    return true;
  }
  function recenter() {
    const e = extent();
    if (!e) return;
    const { canvas } = dom4;
    zoomToFit(Math.min((canvas.clientWidth - 40) / (e.x2 - e.x1), (canvas.clientHeight - 40) / (e.y2 - e.y1)));
    const vw = canvas.clientWidth / S4.zoom;
    const vh = canvas.clientHeight / S4.zoom;
    shiftAll(
      Math.round(Math.max(20, (vw - (e.x2 - e.x1)) / 2) - e.x1),
      Math.round(Math.max(20, (vh - (e.y2 - e.y1)) / 2) - e.y1)
    );
    canvas.scrollTo(0, 0);
    ui.canvas.render();
  }
  function seekUnlinked() {
    const portEl = (m2) => dom4.boxes.querySelector(`.port[data-box="${m2.box}"][data-port="${m2.port}"]`);
    const list2 = S4.graph.unlinkedInputs().map((m2) => ({ ...m2, key: m2.box + "/" + m2.port, el: portEl(m2) })).flatMap((m2) => m2.el ? [{ ...m2, r: worldRect(m2.el) }] : []).sort((a, b) => a.r.y - b.r.y || a.r.x - b.r.x);
    if (!list2.length) {
      ui.toast(t5("allLinked"));
      return;
    }
    const last = list2.findIndex((m2) => m2.key === S4.seekKey);
    const k = (last + 1) % list2.length;
    const m = list2[k];
    S4.seekKey = m.key;
    ui.selectBoxes(/* @__PURE__ */ new Set([m.box]));
    ui.canvas.render();
    ui.panels.renderInfo();
    const el = portEl(m);
    if (!el) return;
    el.scrollIntoView({ block: "center", inline: "center", behavior: "smooth" });
    el.classList.add("seek");
    setTimeout(() => el.classList.remove("seek"), 1600);
    ui.toast(t5("unlinkedAt", { i: k + 1, n: list2.length }));
  }
  function setZoom(z) {
    const { min, max } = config.zoom;
    S4.zoom = Math.min(max, Math.max(min, Math.round(z * 10) / 10));
    ui.$("#zLbl").textContent = Math.round(S4.zoom * 100) + "%";
    ui.canvas.render();
  }

  // src/ui/input.ts
  var input_exports = {};
  __export(input_exports, {
    install: () => install
  });
  var up = (el, selector) => el instanceof Element ? el.closest(selector) : null;
  var S5 = ui.state;
  var { dom: dom5 } = ui;
  var DRAG_THRESHOLD = 5;
  var SCROLLBAR_BAND = 16;
  var geo = () => ui.geometry;
  var addKey = (e) => e.shiftKey || e.ctrlKey || e.metaKey;
  function pickAt(x, y, selector) {
    for (const el of document.elementsFromPoint(x, y)) {
      const m = up(el, selector);
      if (m) return m;
    }
    return null;
  }
  function onScrollbar(e) {
    const c = dom5.canvas;
    const r = c.getBoundingClientRect();
    const x = e.clientX - r.left - c.clientLeft;
    const y = e.clientY - r.top - c.clientTop;
    if (x >= c.clientWidth || y >= c.clientHeight) return true;
    if (c.scrollWidth > c.clientWidth && y >= c.clientHeight - SCROLLBAR_BAND) return true;
    return c.scrollHeight > c.clientHeight && x >= c.clientWidth - SCROLLBAR_BAND;
  }
  function autoScroll(e) {
    const c = dom5.canvas;
    const r = c.getBoundingClientRect();
    const x0 = c.scrollLeft;
    const y0 = c.scrollTop;
    if (e.clientX > r.right - 30) c.scrollLeft += 14;
    else if (e.clientX < r.left + 30 && e.clientX > r.left - 40) c.scrollLeft -= 14;
    if (e.clientY > r.bottom - 30) c.scrollTop += 14;
    else if (e.clientY < r.top + 30 && e.clientY > r.top - 40) c.scrollTop -= 14;
    if (S5.drag && (c.scrollLeft !== x0 || c.scrollTop !== y0)) S5.drag.ownScroll = true;
  }
  var startPan = (e) => ({
    mode: "pan",
    sx: dom5.canvas.scrollLeft,
    sy: dom5.canvas.scrollTop,
    x0: e.clientX,
    y0: e.clientY
  });
  function onPointerDown(e) {
    ui.overlays.hideMenu(e);
    if (e.button > 1 || ui.overlays.isModalOpen()) return;
    const tg = e.target;
    if (e.button === 1) {
      if (up(tg, "#canvas")) {
        e.preventDefault();
        S5.drag = startPan(e);
      }
      return;
    }
    if (up(tg, "button")) return;
    const pal = up(tg, ".pal-block");
    if (pal) {
      e.preventDefault();
      ui.overlays.hideTip();
      S5.drag = { mode: "pal", rule: pal.dataset.rule, el: pal, x0: e.clientX, y0: e.clientY };
      return;
    }
    if (!up(tg, "#canvas")) return;
    if (onScrollbar(e)) return;
    const stack = document.elementsFromPoint(e.clientX, e.clientY);
    const pick = (selector) => {
      for (const el of stack) {
        const m = up(el, selector);
        if (m) return m;
      }
      return null;
    };
    const base2 = { x0: e.clientX, y0: e.clientY };
    const dot = pick("#boxes .port .dot");
    if (dot) {
      const port = up(dot, ".port");
      e.preventDefault();
      S5.drag = { ...base2, mode: "wire", start: { box: port.dataset.box, port: port.dataset.port } };
      return;
    }
    const label2 = pick("#boxes .port");
    if (label2) {
      e.preventDefault();
      const pin = { box: label2.dataset.box, port: label2.dataset.port };
      S5.drag = { ...base2, mode: "box", id: pin.box, snap: ui.editing.snapshot(), add: addKey(e), pin };
      return;
    }
    let wire = null;
    let grip = null;
    let box = null;
    for (const el of stack) {
      if (up(el, "[data-wire]")) {
        wire = wire || up(el, "[data-wire]");
        continue;
      }
      if (el instanceof HTMLElement && el.matches("[data-resize]")) {
        grip = el;
        break;
      }
      if (up(el, "#boxes .box")) {
        box = up(el, "#boxes .box");
        break;
      }
      if (up(el, "#canvas")) break;
    }
    if (grip) {
      e.preventDefault();
      const b = S5.graph.boxes[grip.dataset.resize];
      const el = up(grip, ".box");
      S5.drag = {
        ...base2,
        mode: "resize",
        dir: grip.dataset.dir,
        id: b.id,
        bx: b.x,
        by: b.y,
        w0: b.w || el.offsetWidth,
        h0: b.h || el.offsetHeight,
        snap: ui.editing.snapshot()
      };
      return;
    }
    if (wire) {
      S5.sel = { kind: "wire", id: wire.dataset.wire };
      ui.canvas.render();
      return;
    }
    if (box) {
      e.preventDefault();
      S5.drag = { ...base2, mode: "box", id: box.dataset.box, snap: ui.editing.snapshot(), add: addKey(e) };
      return;
    }
    e.preventDefault();
    if (e.pointerType === "touch" || e.altKey) S5.drag = startPan(e);
    else S5.drag = { ...base2, mode: "marquee", w0: geo().toWorld(e.clientX, e.clientY), add: addKey(e) };
  }
  function startDrag(d) {
    ui.overlays.hideTip();
    if (d.mode === "wire") startWire(d);
    else if (d.mode === "pal") {
      d.ghost = d.el.cloneNode(true);
      d.ghost.classList.add("ghost");
      document.body.appendChild(d.ghost);
      document.body.classList.add("dragging");
      S5.focusRule = d.rule;
      ui.panels.renderInfo();
      ui.panels.renderPaletteActive();
    } else if (d.mode === "box") startMove(d);
    else if (d.mode === "resize") startResize(d);
  }
  function startWire(d) {
    d.snap = ui.editing.snapshot();
    let src = d.start;
    if (isInput(src.port)) {
      const w = S5.graph.wireInto(src.box, src.port);
      if (w) {
        S5.graph.disconnect(w.id);
        d.unplugged = true;
        src = w.from;
        ui.canvas.render();
      }
    }
    d.src = src;
    d.fromInput = isInput(src.port);
    d.anchor = geo().portPos(src.box, src.port) ?? void 0;
    document.body.classList.add("wiring");
    dom5.boxes.querySelectorAll(".port").forEach((p) => {
      if (isInput(p.dataset.port) === d.fromInput) return;
      if (p.dataset.box !== src.box || /^r\d/.test(p.dataset.port + src.port)) p.classList.add("target");
    });
  }
  function startMove(d) {
    const g2 = S5.graph;
    document.body.classList.add("dragging");
    if (!ui.isSelBox(d.id)) ui.selectBoxes(new Set(d.add ? [...ui.selBoxes(), d.id] : [d.id]));
    d.ids = [...ui.selBoxes()];
    const moved = /* @__PURE__ */ new Set();
    d.ids.forEach((id) => {
      moved.add(id);
      g2.descendants(id).forEach((c) => moved.add(c));
    });
    d.start = new Map([...moved].map((id) => [id, { x: g2.boxes[id].x, y: g2.boxes[id].y }]));
    const starts = [...d.start.values()];
    d.minX = Math.min(...starts.map((p) => p.x));
    d.minY = Math.min(...starts.map((p) => p.y));
    dom5.boxes.querySelectorAll(".box").forEach((el) => el.classList.toggle("sel", ui.isSelBox(el.dataset.box)));
  }
  function startResize(d) {
    const g2 = S5.graph;
    const rule = R[g2.boxes[d.id].rule];
    if (!rule || !rule.regions.length) {
      const el = geo().boxEl(d.id);
      if (!el) return;
      const { width, height } = el.style;
      el.style.width = "";
      el.style.height = "";
      d.minW = el.offsetWidth;
      d.minH = el.offsetHeight;
      Object.assign(el.style, { width, height });
      return;
    }
    d.minW = 160 * rule.regions.length;
    d.minH = 140;
    const inside2 = g2.descendants(d.id);
    if (!inside2.length) return;
    const n = rule.regions.length;
    const zone = d.w0 / n;
    const k = { y1: Infinity, y2: -Infinity };
    let need = 0;
    d.inner = [];
    inside2.forEach((id) => {
      const zk = geo().regionIndex(d.id, id);
      d.inner.push({ id, k: zk, x: g2.boxes[id].x });
      const el = geo().boxEl(id);
      if (!el) return;
      const r = geo().worldRect(el);
      k.y1 = Math.min(k.y1, r.y - 62);
      k.y2 = Math.max(k.y2, r.y + r.h + 52);
      need = Math.max(need, r.x + r.w + 14 - (d.bx + zk * zone));
    });
    d.kids = k;
    d.needW = Math.ceil(need * n);
  }
  function onPointerMove(e) {
    const d = S5.drag;
    if (!d) return;
    if (!d.started) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_THRESHOLD) return;
      d.started = true;
      startDrag(d);
    }
    const dx = (e.clientX - d.x0) / S5.zoom;
    const dy = (e.clientY - d.y0) / S5.zoom;
    if (d.mode === "box") moveBoxes(d, dx, dy);
    else if (d.mode === "marquee") drawMarquee(d, e);
    else if (d.mode === "resize") resizeBox(d, dx, dy);
    else if (d.mode === "wire") drawWire(d, e);
    else if (d.mode === "pal") Object.assign(d.ghost.style, { left: e.clientX + "px", top: e.clientY + "px" });
    else if (d.mode === "pan") {
      dom5.canvas.scrollLeft = d.sx - (e.clientX - d.x0);
      dom5.canvas.scrollTop = d.sy - (e.clientY - d.y0);
    }
    if (d.mode !== "pan") autoScroll(e);
  }
  function moveBoxes(d, dx, dy) {
    const mx = Math.max(Math.round(dx), -d.minX);
    const my = Math.max(Math.round(dy), -d.minY);
    for (const [id, p0] of d.start) {
      const b = S5.graph.boxes[id];
      b.x = p0.x + mx;
      b.y = p0.y + my;
      const el = geo().boxEl(id);
      if (el) Object.assign(el.style, { left: b.x + "px", top: b.y + "px" });
    }
    ui.canvas.renderWires();
  }
  function drawMarquee(d, e) {
    const a = d.w0;
    const b = geo().toWorld(e.clientX, e.clientY);
    d.rect = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    dom5.marquee.hidden = false;
    const r = d.rect;
    Object.assign(dom5.marquee.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
  }
  function resizeBox(d, dx, dy) {
    const b = S5.graph.boxes[d.id];
    const k = d.kids;
    const minW = d.minW ?? 0, minH = d.minH ?? 0;
    const needW = Math.max(minW, d.needW ?? 0);
    let { bx: x, by: y, w0: w, h0: h } = d;
    if (d.dir.includes("e")) w = Math.max(needW, Math.round(d.w0 + dx));
    if (d.dir.includes("s")) {
      h = Math.max(minH, Math.round(d.h0 + dy));
      if (k) h = Math.max(h, k.y2 - y);
    }
    if (d.dir.includes("w")) {
      x = Math.max(0, Math.min(Math.round(d.bx + dx), d.bx + d.w0 - needW));
      w = d.bx + d.w0 - x;
    }
    if (d.dir.includes("n")) {
      y = Math.max(0, Math.min(Math.round(d.by + dy), d.by + d.h0 - minH));
      if (k) y = Math.min(y, k.y1);
      h = d.by + d.h0 - y;
    }
    Object.assign(b, { x, y, w, h });
    Object.assign(geo().boxEl(d.id)?.style ?? {}, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    if (d.inner) {
      const n = R[b.rule].regions.length;
      for (const c of d.inner) {
        const cx = Math.round(c.x + (x - d.bx) + c.k * (w - d.w0) / n);
        S5.graph.boxes[c.id].x = cx;
        const el = geo().boxEl(c.id);
        if (el) el.style.left = cx + "px";
      }
    }
    ui.canvas.renderWires();
  }
  function drawWire(d, e) {
    const p = geo().toWorld(e.clientX, e.clientY);
    const anchor = d.anchor;
    S5.tempWire = d.fromInput ? { a: p, b: anchor } : { a: anchor, b: p };
    const target = pickAt(e.clientX, e.clientY, ".port.target");
    dom5.boxes.querySelectorAll(".port.hover").forEach((x) => x !== target && x.classList.remove("hover"));
    if (target) target.classList.add("hover");
    ui.canvas.renderWires();
  }
  function endDrag(e, cancelled) {
    const d = S5.drag;
    if (!d) return;
    S5.drag = null;
    document.body.classList.remove("dragging", "wiring");
    if (d.mode === "wire") endWire(d, e, cancelled);
    else if (d.mode === "box") endMove(d, cancelled);
    else if (d.mode === "marquee") endMarquee(d);
    else if (d.mode === "resize") {
      if (!d.started) return;
      if (geo().isFrame(S5.graph.boxes[d.id])) geo().refit(d.id);
      ui.editing.pushHistory(d.snap);
      ui.main.changed();
    } else if (d.mode === "pal") endPalette(d, e, cancelled);
    else if (d.mode === "pan" && !d.started) clearSelection();
  }
  function clearSelection() {
    if (!S5.sel) return;
    S5.sel = null;
    ui.canvas.render();
  }
  function endWire(d, e, cancelled) {
    S5.tempWire = null;
    if (!d.started) {
      if (!cancelled) ui.editing.openPin(d.start.box, d.start.port);
      return;
    }
    const p = cancelled ? null : pickAt(e.clientX, e.clientY, "#boxes .port");
    const src = d.src, snap = d.snap;
    if (p && !(p.dataset.box === src.box && p.dataset.port === src.port)) {
      const r = S5.graph.connect(src, { box: p.dataset.box, port: p.dataset.port });
      if (r.ok) {
        ui.editing.pushHistory(snap);
        S5.sel = null;
      } else {
        S5.graph = Graph.fromJSON(snap);
        ui.toast(ui.errMsg(r), true);
      }
      ui.main.changed();
      return;
    }
    if (d.unplugged) {
      ui.editing.pushHistory(snap);
      ui.main.changed();
    } else ui.canvas.render();
  }
  function endMove(d, cancelled) {
    if (!d.started) {
      if (d.pin && !d.add) {
        if (!cancelled) ui.editing.openPin(d.pin.box, d.pin.port);
        return;
      }
      const ids2 = new Set(d.add ? ui.selBoxes() : []);
      if (d.add && ids2.has(d.id)) ids2.delete(d.id);
      else ids2.add(d.id);
      ui.selectBoxes(ids2);
      ui.canvas.render();
      return;
    }
    const g2 = S5.graph;
    const ids = d.ids;
    ids.filter((id) => !ids.some((o) => o !== id && g2.descendants(o).includes(id))).forEach(geo().reparent);
    ui.editing.pushHistory(d.snap);
    ui.main.changed();
  }
  function endMarquee(d) {
    dom5.marquee.hidden = true;
    if (!d.started || !d.rect) {
      clearSelection();
      return;
    }
    const r = d.rect;
    const ids = new Set(d.add ? ui.selBoxes() : []);
    dom5.boxes.querySelectorAll(".box").forEach((el) => {
      const b = geo().worldRect(el);
      if (b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h) ids.add(el.dataset.box);
    });
    ui.selectBoxes(ids);
    ui.canvas.render();
  }
  function endPalette(d, e, cancelled) {
    S5.focusRule = d.rule;
    ui.panels.renderInfo();
    ui.panels.renderPaletteActive();
    const c = dom5.canvas.getBoundingClientRect();
    let pos = null;
    if (!d.started) {
      pos = geo().toWorld(c.left + dom5.canvas.clientWidth / 2 - 60, c.top + dom5.canvas.clientHeight / 2 - 40);
    } else {
      d.ghost?.remove();
      const inside2 = e.clientX > c.left && e.clientX < c.right && e.clientY > c.top && e.clientY < c.bottom;
      if (!cancelled && inside2) pos = geo().toWorld(e.clientX - 20, e.clientY - 14);
    }
    if (!pos) return;
    const at = pos;
    ui.editing.commit(() => {
      const b = S5.graph.addBox(d.rule, Math.max(0, Math.round(at.x)), Math.max(0, Math.round(at.y)));
      ui.canvas.render();
      geo().reparent(b.id);
      ui.selectBoxes(/* @__PURE__ */ new Set([b.id]));
      return { ok: true };
    });
  }
  function onCanvasScroll() {
    const d = S5.drag;
    if (!d || d.mode !== "marquee") return;
    if (d.ownScroll) {
      d.ownScroll = false;
      return;
    }
    S5.drag = null;
    dom5.marquee.hidden = true;
    document.body.classList.remove("dragging", "wiring");
  }
  function onClick(e) {
    const del = up(e.target, "[data-del]");
    if (del) {
      ui.editing.deleteBox(del.dataset.del);
      return;
    }
    const act = up(e.target, "[data-act]");
    if (act) {
      ui.overlays.hideMenu();
      const a = act.dataset.act;
      if (a === "back") ui.editing.restack(false);
      else if (a === "front") ui.editing.restack(true);
      else if (a === "del") ui.editing.deleteSelection();
      return;
    }
    if (e.target === dom5.wireX && S5.sel && S5.sel.kind === "wire") {
      ui.editing.deleteWire(S5.sel.id);
      return;
    }
    if (up(e.target, "[data-close]") || e.target === dom5.modal) {
      ui.overlays.closeModal();
      return;
    }
    const lang2 = up(e.target, "[data-lang]");
    if (lang2) ui.main.setLanguage(lang2.dataset.lang);
  }
  function onContextMenu(e) {
    const box = up(e.target, "#boxes .box");
    if (!box) return;
    e.preventDefault();
    const id = box.dataset.box;
    if (!ui.isSelBox(id)) {
      ui.selectBoxes(/* @__PURE__ */ new Set([id]));
      ui.canvas.render();
    }
    ui.overlays.showMenu(e);
  }
  function onPointerOver(e) {
    if (S5.drag) return;
    const block = up(e.target, ".pal-block");
    if (block && e.pointerType === "mouse") {
      if (block.dataset.rule !== S5.focusRule) {
        S5.focusRule = block.dataset.rule;
        ui.panels.renderInfo();
        ui.panels.renderPaletteActive();
      }
      ui.overlays.scheduleRuleTip(block);
    } else if (ui.overlays.tipPending()) ui.overlays.hideTip();
  }
  function onFocusIn(e) {
    const block = up(e.target, ".pal-block");
    if (block) ui.overlays.showRuleTip(block);
    else ui.overlays.hideTip();
  }
  function onKeyDown(e) {
    const ov = ui.overlays;
    const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName ?? "");
    if (e.key === "Escape" && ov.isModalOpen()) {
      ov.closeModal();
      return;
    }
    if (ov.isModalOpen() || typing) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const run = (fn) => {
      e.preventDefault();
      fn();
    };
    if (ctrl && key === "z") return run(ui.editing.undo);
    if (ctrl && key === "c" && window.getSelection()?.isCollapsed !== false) return run(ui.editing.copySelection);
    if (ctrl && key === "v") return run(ui.editing.paste);
    if (ctrl && key === "a") {
      return run(() => {
        ui.selectBoxes(new Set(S5.graph.order));
        ui.canvas.render();
      });
    }
    if (e.key === "?" || e.key === "F1") return run(ui.dialogs.openHelp);
    if (key === "c" && !ctrl && !e.altKey) return run(geo().recenter);
    const sel = S5.sel;
    if ((e.key === "Delete" || e.key === "Backspace") && sel) {
      return run(() => sel.kind === "wire" ? ui.editing.deleteWire(sel.id) : ui.editing.deleteSelection());
    }
    if (e.key === "Escape" && S5.sel) {
      S5.sel = null;
      ov.hideMenu();
      ui.canvas.render();
      return;
    }
    const active = document.activeElement;
    if (e.key === "Enter" && active instanceof HTMLElement && active.classList.contains("pal-block")) {
      S5.drag = { mode: "pal", rule: active.dataset.rule, el: active, x0: 0, y0: 0 };
      endDrag(e, false);
    }
  }
  function install() {
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", (e) => endDrag(e, false));
    document.addEventListener("pointercancel", (e) => endDrag(e, true));
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerleave", ui.overlays.hideTip);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    dom5.canvas.addEventListener("contextmenu", onContextMenu);
    dom5.canvas.addEventListener("scroll", onCanvasScroll);
    dom5.palette.addEventListener("scroll", ui.overlays.hideTip);
    dom5.boxes.addEventListener("animationend", () => ui.canvas.renderWires());
    dom5.canvas.addEventListener(
      "wheel",
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        geo().setZoom(S5.zoom - Math.sign(e.deltaY) * config.zoom.step);
      },
      { passive: false }
    );
    window.addEventListener("resize", () => ui.canvas.render());
    const on = (id, fn) => ui.$(id).onclick = fn;
    on("#zOut", () => geo().setZoom(S5.zoom - config.zoom.step));
    on("#zIn", () => geo().setZoom(S5.zoom + config.zoom.step));
    on("#btnCenter", () => geo().recenter());
    on("#btnSeek", () => geo().seekUnlinked());
    on("#btnWires", () => {
      S5.save.wiresBehind = !S5.save.wiresBehind;
      ui.persist();
      ui.panels.renderWiresButton();
      ui.canvas.renderWires();
    });
    on("#btnTree", () => ui.dialogs.openTree());
    on("#btnText", () => ui.dialogs.openText());
    on("#btnLevels", () => ui.levelMap.open());
    on("#btnHelp", () => ui.dialogs.toggleHelpMenu());
    ui.$("#helpMenu").addEventListener("click", (e) => {
      const item = up(e.target, "[data-help]");
      if (!item) return;
      ui.dialogs.toggleHelpMenu(false);
      const open2 = { license: ui.dialogs.openLicense, cookies: ui.dialogs.openCookies }[item.dataset.help ?? ""];
      (open2 ?? ui.dialogs.openHelp)();
    });
    document.addEventListener("pointerdown", (e) => {
      if (!up(e.target, ".helpwrap")) ui.dialogs.toggleHelpMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !ui.$("#helpMenu").hidden) {
        ui.dialogs.toggleHelpMenu(false);
        ui.$("#btnHelp").focus();
      }
    });
    on("#btnUndo", () => ui.editing.undo());
    on("#btnReset", () => ui.main.restart());
  }

  // src/ui/levelmap.ts
  var levelmap_exports = {};
  __export(levelmap_exports, {
    open: () => open,
    starsHTML: () => starsHTML
  });
  var S6 = ui.state;
  var { t: t6, esc: esc6 } = I;
  var openModal2 = (html, wide = false) => ui.overlays.openModal(html, wide);
  var closeModal2 = () => ui.overlays.closeModal();
  var onEach2 = (selector, handler) => ui.overlays.onEach(selector, handler);
  var CHAPTER_COLOR = { c1: "and", c2: "imp", c3: "or", c4: "not", c5: "quant", c6: "adv" };
  var NODE_H = 56;
  var ROW = 84;
  var PAD = 16;
  var BONUS_GAP = 54;
  var THEME_H = 26;
  var BONUS_NODE_H = 70;
  var BONUS_ROW = BONUS_NODE_H + 28;
  var MAP_WIDTH = 900;
  function nodeSize(maxRow) {
    const GX = maxRow <= 4 ? 36 : 10;
    const W = maxRow <= 4 ? 170 : Math.max(112, Math.floor((MAP_WIDTH - 2 * PAD - (maxRow - 1) * GX) / maxRow));
    return { W, GX };
  }
  function mapGeometry(maxRow) {
    const { W, GX } = nodeSize(maxRow);
    return { slot: W + GX, row: ROW, nodeH: NODE_H, gap: GX };
  }
  function computeLayout2() {
    const lay = LV.layout(mapGeometry);
    const maxRow = Math.max(...lay.layers.map((r) => r.length));
    const { W, GX } = nodeSize(maxRow);
    const width = maxRow * (W + GX) - GX + 2 * PAD;
    const pos = {};
    const placeAt = (id, x, y2) => pos[id] = { x: width / 2 + x * (W + GX) - W / 2, y: y2 };
    const placeRow = (row, y2) => row.forEach((id, i) => placeAt(id, i - (row.length - 1) / 2, y2));
    lay.layers.forEach((row, k) => row.forEach((id) => placeAt(id, lay.x[id], PAD + k * ROW)));
    const perRow = Math.max(1, maxRow);
    const graphBottom = PAD + lay.layers.length * ROW - (ROW - NODE_H);
    const yBonus = graphBottom + BONUS_GAP;
    const themes = [];
    let y = yBonus;
    const byTheme = /* @__PURE__ */ new Map();
    lay.bonus.forEach((id) => {
      const k = LV.byId[id].theme ?? -1;
      if (!byTheme.has(k)) byTheme.set(k, []);
      byTheme.get(k).push(id);
    });
    for (const [k, ids] of byTheme) {
      if (k >= 0) {
        themes.push({ k, y });
        y += THEME_H;
      }
      for (let i = 0; i < ids.length; i += perRow) {
        const row = ids.slice(i, i + perRow);
        placeRow(row, y);
        row.forEach((id) => pos[id].h = BONUS_NODE_H);
        y += BONUS_ROW;
      }
    }
    const bottom = lay.bonus.length ? y - (BONUS_ROW - BONUS_NODE_H) : graphBottom;
    return { pos, W, width, height: bottom + PAD, yBonus: lay.bonus.length ? yBonus : null, themes };
  }
  function bonusSepText() {
    const done = ui.doneSet();
    if (LV.baseDone(done)) return t6("bonusSepOpen");
    return t6("bonusSep", { n: LV.bonusThreshold(), k: LV.baseCount(done) });
  }
  function starsHTML(lv) {
    if (!lv.stars) return "";
    const label2 = t6("difficulty", { n: lv.stars });
    return `<span class="stars" title="${esc6(label2)}" aria-label="${esc6(label2)}">${"★".repeat(lv.stars)}<span class="off">${"★".repeat(5 - lv.stars)}</span></span>`;
  }
  function mapHTML(geo2) {
    const { pos, W } = geo2;
    const levels2 = ui.levels();
    const edges = levels2.flatMap(
      (lv) => lv.req.map((r) => {
        const a = pos[r];
        const b = pos[lv.id];
        const x1 = a.x + W / 2;
        const y1 = a.y + NODE_H;
        const x2 = b.x + W / 2;
        const y2 = b.y;
        const dy = Math.max(18, (y2 - y1) / 2);
        const on = S6.save.done.includes(r) ? " on" : "";
        return `<path class="dag-edge${on}" data-from="${r}" data-to="${lv.id}" d="M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}"/>`;
      })
    ).join("");
    const nodes = levels2.map((lv, i) => {
      const p = pos[lv.id];
      const unlocked = ui.isUnlocked(i);
      const done = ui.isDone(i);
      const current = S6.mode?.kind === "level" && S6.mode.idx === i;
      const status = done ? "done" : unlocked ? "open" : "locked";
      const wip = !done && !!getProof(lv.id).draft;
      const cls = ["dag-node", "c-" + CHAPTER_COLOR[lv.ch], status, current ? "cur" : "", wip ? "wip" : ""];
      return `<button class="${cls.join(" ")}" data-lvl="${i}" style="left:${p.x}px;top:${p.y}px;width:${W}px;height:${p.h || NODE_H}px" aria-disabled="${!unlocked}">
      ${done ? '<span class="dn">✓</span>' : wip ? `<span class="dn" title="${t6("inProgress")}">●</span>` : ""}<span class="dt">${esc6(I.pick(lv.title))}</span>${starsHTML(lv)}</button>`;
    }).join("");
    const sep = geo2.yBonus != null ? `<div class="dag-sep" style="top:${geo2.yBonus - BONUS_GAP + 8}px">${esc6(bonusSepText())}</div>` : "";
    const bonusThemes = LV.chapters.find((c) => c.bonus)?.themes ?? [];
    const themes = geo2.themes.map((th) => `<div class="dag-theme" style="top:${th.y}px">${esc6(I.pick(bonusThemes[th.k]))}</div>`).join("");
    return `<div class="dag-wrap"><div class="dag" style="width:${geo2.width}px;height:${geo2.height}px">
    <svg width="${geo2.width}" height="${geo2.height}">${edges}</svg>${sep}${themes}${nodes}</div></div>`;
  }
  function sandboxHTML(mine) {
    const sb = S6.mode?.kind === "sandbox" ? S6.mode : null;
    const premises = sb ? sb.premises.map((f) => show(f)).join("\n") : "P → Q\nQ → R";
    const goal = sb ? show(sb.goal) : "P → R";
    const list2 = mine.length ? `<ul class="mine">${mine.map(
      (x, k) => `<li><button class="linkish" data-open="${k}">${x.premises.length ? x.premises.map(ui.fm).join(", ") : t6("noHypList")} <span class="mute">·</span> ${t6("toProve")} : ${ui.fm(x.goal)}</button>
      <button class="x sm-x" data-drop="${k}" title="${t6("remove")}" aria-label="${t6("remove")}">×</button></li>`
    ).join("")}</ul>` : `<p class="small">${t6("mineNone")}</p>`;
    return `<div class="sandbox"><div class="chap" style="margin:0">${t6("sbTitle")}</div>
    <p class="small">${t6("sbIntro")}</p>
    <label for="sbP">${t6("sbPremises")}</label><textarea class="field" id="sbP" spellcheck="false">${esc6(premises)}</textarea>
    <label for="sbG">${t6("sbGoal")}</label><input class="field" id="sbG" spellcheck="false" value="${esc6(goal)}">
    <div class="preview" id="sbErr"></div>
    <div class="row" style="margin-top:0"><button class="btn btn-main" id="sbGo">${t6("sbStart")}</button></div>
    <div class="chap" style="margin:14px 0 4px">${t6("mineTitle")}</div>${list2}
  </div>`;
  }
  function showLevelTip(dag, btn) {
    const i = Number(btn.dataset.lvl);
    const lv = ui.levels()[i];
    dag.querySelectorAll(".dag-edge").forEach((e) => e.classList.toggle("hl", e.dataset.from === lv.id || e.dataset.to === lv.id));
    const prem = lv.premises.map((x) => show(parse(x)));
    let status = ui.isUnlocked(i) ? t6("available") : t6("locked");
    if (ui.isDone(i)) status = "✓ " + t6("done");
    else if (getProof(lv.id).draft) status = t6("inProgress");
    ui.overlays.showTip(
      btn,
      `<h3>${esc6(I.pick(lv.title))}</h3>
    <p class="lvstat">${status}${lv.tuto ? " · " + t6("tutoBadge") : ""}${lv.stars ? " · " + starsHTML(lv) : ""}</p>
    <p><b>${t6("hyps")} :</b> ${prem.length ? prem.map(ui.fm).join(", ") : t6("noHyp")}<br>
      <b>${t6("toProve")} :</b> ${ui.fm(show(parse(lv.goal)))}</p>`,
      "lvtip c-" + CHAPTER_COLOR[lv.ch]
    );
  }
  function open() {
    const levels2 = ui.levels();
    const done = levels2.filter((_, i) => ui.isDone(i)).length;
    const geo2 = computeLayout2();
    const mine = loadCustom();
    const legend = LV.chapters.map((c) => `<span class="lg c-${CHAPTER_COLOR[c.id]}"><i></i>${esc6(I.pick(c.title))}</span>`).join("");
    openModal2(
      `<div class="lvhead"><h2>${t6("levels")}</h2>
      <div class="lvtools">
        <button class="btn sm" id="btnExport" title="${t6("exportTip")}">⤓ ${t6("exportBtn")}</button>
        <button class="btn sm" id="btnImport" title="${t6("importTip")}">⤒ ${t6("importBtn")}</button>
        <input type="file" id="importFile" accept=".json,application/json" hidden>
        <button class="btn danger sm" id="btnWipe">${t6("resetProgress")}</button>
      </div></div>
    <div class="preview" id="ioMsg" role="status"></div>
    <div class="small">${t6("progress", { d: done, t: levels2.length })}</div>
    <div class="bar-prog"><i style="width:${(100 * done / levels2.length).toFixed(1)}%"></i></div>
    <div class="dag-legend">${legend}<span class="lg locked"><i></i>${t6("locked")}</span></div>
    <p class="small">${t6("dagHelp")}</p>
    ${mapHTML(geo2)}
    ${sandboxHTML(mine)}
    <div class="row"><button class="btn" data-close>${t6("close")}</button></div>`,
      true
    );
    bind(geo2, mine);
  }
  function bind(geo2, mine) {
    const card = ui.dom.modalCard;
    const dag = ui.$(".dag", card);
    const wrap = ui.$(".dag-wrap", card);
    const hide = () => {
      ui.overlays.hideTip();
      dag.querySelectorAll(".dag-edge.hl").forEach((e) => e.classList.remove("hl"));
    };
    card.querySelectorAll("[data-lvl]").forEach((b) => {
      b.addEventListener("pointerenter", () => showLevelTip(dag, b));
      b.addEventListener("pointerleave", hide);
      b.addEventListener("focus", () => showLevelTip(dag, b));
      b.addEventListener("blur", hide);
      b.onclick = () => {
        if (b.getAttribute("aria-disabled") === "true") return;
        hide();
        closeModal2();
        ui.main.startLevel(Number(b.dataset.lvl));
      };
    });
    wrap.addEventListener("scroll", hide);
    const cur = card.querySelector(".dag-node.cur");
    if (cur) {
      wrap.scrollTop = cur.offsetTop - wrap.clientHeight / 2 + NODE_H / 2;
      wrap.scrollLeft = cur.offsetLeft - wrap.clientWidth / 2 + geo2.W / 2;
    }
    ui.$("#sbGo").onclick = () => {
      try {
        const premises = ui.$("#sbP").value.split("\n").map((x) => x.trim()).filter(Boolean).map((x) => parse(x));
        const goal = parse(ui.$("#sbG").value);
        closeModal2();
        ui.main.startSandbox(premises, goal);
      } catch (e) {
        const el = ui.$("#sbErr");
        el.className = "preview bad";
        el.textContent = e instanceof ParseError ? t6(e.code, e.info) : e instanceof Error ? e.message : String(e);
      }
    };
    onEach2("[data-open]", (b) => {
      const x = mine[Number(b.dataset.open)];
      closeModal2();
      ui.main.startSandbox(
        x.premises.map((f) => parse(f)),
        parse(x.goal)
      );
    });
    onEach2("[data-drop]", (b) => {
      mine.splice(Number(b.dataset.drop), 1);
      saveCustom(mine);
      closeModal2();
      open();
    });
    ui.$("#btnExport").onclick = () => ui.main.exportProgress();
    const file = ui.$("#importFile");
    ui.$("#btnImport").onclick = () => file.click();
    file.onchange = () => {
      const f = file.files?.[0];
      if (f) readImport(f);
      file.value = "";
    };
    let armed = false;
    const wipe = ui.$("#btnWipe");
    wipe.onclick = () => {
      if (!armed) {
        armed = true;
        wipe.textContent = t6("resetConfirm");
        return;
      }
      ui.main.wipeProgress();
    };
  }
  function readImport(file) {
    const msg = ui.$("#ioMsg");
    const say = (html, bad = false) => {
      msg.className = "preview" + (bad ? " bad" : " ok");
      msg.innerHTML = html;
    };
    const reader = new FileReader();
    reader.onerror = () => say(t6("importBad"), true);
    reader.onload = () => {
      let backup = null;
      try {
        backup = parseExport(JSON.parse(String(reader.result)));
      } catch {
        backup = null;
      }
      if (!backup) {
        say(t6("importBad"), true);
        return;
      }
      const n = backup.progress.done.filter((id) => LV.byId[id]).length;
      say(`${t6("importAsk", { n, cur: ui.doneSet().size })}
      <span class="io-actions"><button class="btn sm danger" id="ioYes">${t6("importYes")}</button>
      <button class="btn sm" id="ioNo">${t6("cancel")}</button></span>`);
      const ok = backup;
      ui.$("#ioYes").onclick = () => ui.main.importProgress(ok);
      ui.$("#ioNo").onclick = () => say("");
    };
    reader.readAsText(file);
  }

  // src/ui/main.ts
  var main_exports = {};
  __export(main_exports, {
    app: () => app,
    boot: () => boot,
    changed: () => changed,
    exportProgress: () => exportProgress,
    hasSolution: () => hasSolution,
    importProgress: () => importProgress,
    loadSolution: () => loadSolution,
    restart: () => restart,
    setLanguage: () => setLanguage,
    startLevel: () => startLevel,
    startSandbox: () => startSandbox,
    wipeProgress: () => wipeProgress
  });
  var mode = () => S7.mode;
  var S7 = ui.state;
  var { dom: dom6 } = ui;
  var MAX_FIT_PASSES = 6;
  function resetRun(restored) {
    S7.history = [];
    S7.won = false;
    S7.sel = null;
    S7.shown = /* @__PURE__ */ new Set();
    S7.hint = { open: false, step: 1 };
    dom6.canvas.scrollTo(0, 0);
    S7.needCenter = !restored;
  }
  function proofKey() {
    const m = mode();
    return m.kind === "level" ? ui.levels()[m.idx].id : "sandbox:" + JSON.stringify(sandboxKey(m.premises, m.goal));
  }
  function savedProof(key, makeBase) {
    const saved = getProof(key);
    for (const slot of ["draft", "solution"]) {
      const g2 = saved[slot] && Graph.restore(makeBase(), saved[slot]);
      if (g2) return { graph: g2, slot };
    }
    return null;
  }
  function saveProof() {
    const data = S7.graph.serialize();
    const key = proofKey();
    setProof(key, "draft", data);
    if (S7.st.complete) setProof(key, "solution", data);
  }
  var hasSolution = () => !!(S7.mode && getProof(proofKey()).solution);
  function loadSolution() {
    const data = getProof(proofKey()).solution;
    const m = mode();
    const base2 = m.kind === "level" ? Graph.fromLevel(ui.levels()[m.idx]) : new Graph(m.premises, m.goal);
    const g2 = data && Graph.restore(base2, data);
    if (!g2) return;
    S7.quietWin = true;
    ui.editing.commit(() => {
      S7.graph = g2;
      S7.sel = null;
      return { ok: true };
    });
    S7.quietWin = false;
  }
  function afterOpen(resumed) {
    if (!resumed) return;
    S7.won = S7.st.complete;
    if (resumed.slot === "draft") ui.toast(I.t("resumed"));
  }
  function startLevel(i, options = {}) {
    const lv = ui.levels()[i];
    S7.mode = { kind: "level", idx: i };
    const resumed = options.fresh ? null : savedProof(lv.id, () => Graph.fromLevel(lv));
    S7.graph = resumed ? resumed.graph : Graph.fromLevel(lv);
    resetRun(resumed);
    S7.focusRule = (lv.rules || [])[0] || (ui.chapterOf(lv).rules || [])[0] || null;
    S7.save.cur = lv.id;
    ui.persist();
    ui.panels.renderAll();
    afterOpen(resumed);
    if (lv.announce && !S7.save.seen.includes(lv.id)) {
      S7.save.seen.push(lv.id);
      ui.persist();
      ui.dialogs.showAnnounce(lv);
    }
  }
  var sandboxKey = (premises, goal) => ({
    premises: premises.map((f) => show(f)),
    goal: show(goal)
  });
  var sameExercise = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function startSandbox(premises, goal, options = {}) {
    const key = sandboxKey(premises, goal);
    S7.mode = { kind: "sandbox", premises, goal, valid: loadCustom().some((x) => sameExercise(x, key)) };
    const resumed = options.fresh ? null : savedProof(proofKey(), () => new Graph(premises, goal));
    S7.graph = resumed ? resumed.graph : new Graph(premises, goal);
    resetRun(resumed);
    S7.focusRule = null;
    ui.panels.renderAll();
    afterOpen(resumed);
  }
  function restart() {
    const before = ui.editing.snapshot();
    const past = S7.history;
    const m = mode();
    if (m.kind === "level") startLevel(m.idx, { fresh: true });
    else startSandbox(m.premises, m.goal, { fresh: true });
    setProof(proofKey(), "draft", S7.graph.serialize());
    const g2 = S7.graph;
    if (past.length || g2.wires.length !== before.wires.length || g2.order.length !== before.order.length) {
      S7.history = past.concat([before]);
      ui.panels.renderHeader();
    }
  }
  function wipeProgress() {
    S7.save.done = [];
    S7.save.seen = [];
    clear();
    clearProofs();
    ui.persist();
    ui.overlays.closeModal();
    startLevel(0);
  }
  function stamp(d) {
    const two = (n) => String(n).padStart(2, "0");
    return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()].map(two).join("");
  }
  function exportProgress() {
    const blob = new Blob([JSON.stringify(exportAll(), null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `atelier-deduction-${stamp(/* @__PURE__ */ new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
    ui.toast(I.t("exported"));
  }
  function importProgress(backup) {
    if (!importAll(backup)) {
      ui.toast(I.t("importFail"), true);
      return;
    }
    S7.save = load2();
    if (S7.save.lang) I.lang = S7.save.lang;
    ui.overlays.closeModal();
    startLevel(startIndex());
    ui.toast(I.t("imported", { n: ui.levels().filter((_, i) => ui.isDone(i)).length }));
  }
  function setLanguage(lang2) {
    I.lang = lang2;
    ui.persist();
    ui.panels.renderAll();
  }
  function changed() {
    const { canvas, geometry } = ui;
    canvas.render();
    for (let i = 0; i < MAX_FIT_PASSES && geometry.autoFit(); i++) canvas.render();
    if (geometry.clearGoal()) canvas.render();
    saveProof();
    ui.panels.renderHeader();
    if (!S7.st.complete) {
      S7.won = false;
      return;
    }
    if (S7.won) return;
    S7.won = true;
    S7.newlyOpen = [];
    const m = mode();
    if (m.kind === "sandbox") recordSandboxSuccess(m);
    else if (!ui.isDone(m.idx)) recordLevelSuccess(m.idx);
    ui.panels.renderHeader();
    if (!S7.quietWin) setTimeout(ui.dialogs.showWin, config.winDelay);
  }
  function recordSandboxSuccess(m) {
    const key = sandboxKey(m.premises, m.goal);
    m.newlyValid = !m.valid;
    m.valid = true;
    const mine = loadCustom();
    if (!mine.some((x) => sameExercise(x, key))) {
      mine.unshift(key);
      saveCustom(mine.slice(0, config.maxCustomExercises));
    }
    ui.panels.renderInfo();
  }
  function recordLevelSuccess(idx) {
    const before = ui.unlockedIds();
    const baseBefore = LV.baseDone(ui.doneSet());
    S7.save.done.push(ui.levels()[idx].id);
    const { BONUS_NEWS: BONUS_NEWS2 } = ui.dialogs;
    if (!baseBefore && LV.baseDone(ui.doneSet()) && !S7.save.seen.includes(BONUS_NEWS2)) {
      S7.save.seen.push(BONUS_NEWS2);
      S7.bonusNews = true;
    }
    ui.persist();
    const after = ui.unlockedIds();
    S7.newlyOpen = ui.levels().filter((l) => after.has(l.id) && !before.has(l.id));
  }
  function startIndex() {
    const levels2 = ui.levels();
    const cur = levels2.findIndex((l) => l.id === S7.save.cur);
    if (cur >= 0 && ui.isUnlocked(cur)) return cur;
    return Math.max(
      0,
      levels2.findIndex((l, i) => ui.isUnlocked(i) && !ui.isDone(i) && !l.optional)
    );
  }
  function boot() {
    I.lang = S7.save.lang || ((navigator.language || "").toLowerCase().startsWith("fr") ? "fr" : "en");
    ui.input.install();
    startLevel(startIndex());
    const { BONUS_NEWS: BONUS_NEWS2 } = ui.dialogs;
    if (LV.baseDone(ui.doneSet()) && !S7.save.seen.includes(BONUS_NEWS2) && !ui.overlays.isModalOpen()) {
      S7.save.seen.push(BONUS_NEWS2);
      ui.persist();
      ui.dialogs.showBonus(false);
    }
    if (LV.missing.length) {
      ui.toast("Niveaux introuvables : " + LV.missing.map(I.esc).join(", "), true);
    }
  }
  var app = {
    startLevel,
    startSandbox,
    refresh: changed,
    get graph() {
      return S7.graph;
    }
  };

  // src/ui/overlays.ts
  var overlays_exports = {};
  __export(overlays_exports, {
    closeModal: () => closeModal3,
    hideMenu: () => hideMenu,
    hideTip: () => hideTip,
    isModalOpen: () => isModalOpen,
    onEach: () => onEach3,
    openModal: () => openModal3,
    scheduleRuleTip: () => scheduleRuleTip,
    showMenu: () => showMenu,
    showRuleTip: () => showRuleTip,
    showTip: () => showTip,
    tipPending: () => tipPending
  });
  var S8 = ui.state;
  var { dom: dom7 } = ui;
  var { t: t7, esc: esc7 } = I;
  var isModalOpen = () => !dom7.modal.hidden;
  function openModal3(html, wide = false) {
    dom7.modalCard.className = "modal-card" + (wide ? " wide" : "");
    dom7.modalCard.innerHTML = html;
    dom7.modal.hidden = false;
    dom7.modalCard.scrollTop = 0;
  }
  function closeModal3() {
    dom7.modal.hidden = true;
    dom7.modalCard.innerHTML = "";
    dom7.modal.classList.remove("peek");
    if (S8.conflictWires.size) {
      S8.conflictWires = /* @__PURE__ */ new Set();
      ui.canvas.renderWires();
    }
  }
  var onEach3 = (selector, handler) => dom7.modalCard.querySelectorAll(selector).forEach((el) => el.onclick = () => handler(el));
  function showTip(anchor, html, cls, fallback = "left") {
    const tip = dom7.tip;
    tip.className = "tip " + cls;
    tip.innerHTML = html;
    tip.hidden = false;
    const br = anchor.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = br.right + 10;
    let y = br.top + br.height / 2 - tr.height / 2;
    if (x + tr.width > vw - 8) {
      if (fallback === "below") {
        x = Math.max(8, Math.min(br.left, vw - tr.width - 8));
        y = br.bottom + 10;
      } else x = br.left - tr.width - 10;
    }
    tip.style.left = Math.max(8, x) + "px";
    tip.style.top = Math.max(8, Math.min(y, vh - tr.height - 8)) + "px";
    tip.classList.toggle("right", x > br.right);
  }
  var tipTimer;
  var tipFor = null;
  function hideTip() {
    clearTimeout(tipTimer);
    tipFor = null;
    dom7.tip.hidden = true;
  }
  function showRuleTip(block) {
    const id = block.dataset.rule;
    const html = `<h3><span class="tag">${esc7(I.ruleLabel(id))}</span>${esc7(I.ruleName(id))}</h3>
    <p>${esc7(I.ruleDesc(id))}</p><p class="tip-how">${t7("tipHow")}</p>`;
    showTip(block, html, "c-" + R[id].cat, "below");
  }
  function scheduleRuleTip(block) {
    if (tipFor === block) return;
    clearTimeout(tipTimer);
    tipFor = block;
    tipTimer = setTimeout(() => {
      if (tipFor === block && !S8.drag && document.contains(block)) showRuleTip(block);
    }, config.tipDelay);
  }
  var tipPending = () => tipFor !== null;
  function showMenu(e) {
    const m = dom7.menu;
    const del = ui.deletableSel().length ? `<button data-act="del" class="danger">${t7("remove")}</button>` : "";
    m.innerHTML = `<button data-act="back">${t7("toBack")}</button><button data-act="front">${t7("toFront")}</button>${del}`;
    m.hidden = false;
    m.style.left = Math.min(e.clientX, window.innerWidth - m.offsetWidth - 8) + "px";
    m.style.top = Math.min(e.clientY, window.innerHeight - m.offsetHeight - 8) + "px";
  }
  function hideMenu(e) {
    if (e?.target instanceof Element && e.target.closest("#ctxMenu")) return;
    dom7.menu.hidden = true;
  }

  // src/ui/panels.ts
  var panels_exports = {};
  __export(panels_exports, {
    readSequent: () => readSequent,
    renderAll: () => renderAll,
    renderHeader: () => renderHeader,
    renderInfo: () => renderInfo,
    renderPaletteActive: () => renderPaletteActive,
    renderWiresButton: () => renderWiresButton
  });
  var S9 = ui.state;
  var { dom: dom8 } = ui;
  var { t: t8, esc: esc8 } = I;
  var CATEGORIES = ["and", "imp", "or", "not", "quant", "adv"];
  var CAT_TITLE = { and: "∧", imp: "→", or: "∨", not: "¬ ⊥", quant: "∀ ∃" };
  function renderAll() {
    document.documentElement.lang = I.lang;
    document.title = t8("appTitle");
    ui.$("#appTitle").textContent = t8("appTitle");
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === I.lang));
    ui.$("#zOut").title = t8("zoomOut");
    ui.$("#zIn").title = t8("zoomIn");
    const center = ui.$("#btnCenter");
    center.textContent = "⌖ " + t8("recenter");
    center.title = t8("recenterTip");
    const seek = ui.$("#btnSeek");
    seek.textContent = "⌖ " + t8("seek");
    seek.title = t8("seekTip");
    renderWiresButton();
    ui.$("#btnTree").textContent = t8("treeBtn");
    ui.$("#btnText").textContent = t8("textBtn");
    const help = ui.$("#btnHelp");
    help.title = t8("helpBtn");
    help.setAttribute("aria-label", t8("helpBtn"));
    ui.$("#helpKeysItem").textContent = t8("helpTitle");
    ui.$("#helpLicenseItem").textContent = t8("licenseTitle");
    ui.$("#helpCookiesItem").textContent = t8("cookiesTitle");
    renderHeader();
    renderPalette();
    ui.canvas.render();
    renderInfo();
  }
  function renderWiresButton() {
    const on = !!S9.save.wiresBehind;
    const btn = ui.$("#btnWires");
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = (on ? "◧ " : "◨ ") + t8("wiresBehind");
    btn.title = t8(on ? "wiresBehindOnTip" : "wiresBehindOffTip");
  }
  function renderHeader() {
    const levels2 = ui.levels();
    const done = levels2.filter((_, i) => ui.isDone(i)).length;
    const lv = ui.currentLevel();
    const title = lv ? I.pick(lv.title) : t8("sandbox");
    ui.$("#btnLevels").innerHTML = `${esc8(title)} · ${done}/${levels2.length} ▾`;
    const undo2 = ui.$("#btnUndo");
    undo2.textContent = "↶ " + t8("undo");
    undo2.disabled = !S9.history.length;
    const reset = ui.$("#btnReset");
    reset.textContent = "⟲ " + t8("reset");
    reset.title = t8("resetTip");
  }
  function palBlock(id) {
    const r = R[id];
    const isNew = ui.newRules().includes(id);
    return `<div class="pal-block c-${r.cat}${ui.infoRule() === id ? " active" : ""}" data-rule="${id}" tabindex="0" role="button" aria-label="${esc8(I.ruleName(id))}">
    <span class="lbl">${esc8(I.ruleLabel(id))}</span><span class="mini">${esc8(r.mini)}</span>${isNew ? `<span class="new">${t8("newBadge")}</span>` : ""}</div>`;
  }
  function renderPalette() {
    const avail = ui.rulesAvailable();
    const groups = {};
    avail.forEach((id) => {
      var _a;
      return (groups[_a = R[id].cat] ?? (groups[_a] = [])).push(id);
    });
    let html = `<div class="pal-title">${t8("rulesTitle")}</div>`;
    if (!avail.length) html += `<p class="pal-help">${t8("noRuleYet")}</p>`;
    for (const cat of CATEGORIES) {
      const ids = groups[cat];
      if (!ids) continue;
      const title = cat === "adv" ? t8("catAdv") : CAT_TITLE[cat];
      html += `<div class="pal-group"><div class="pal-title">${title}</div>${ids.map(palBlock).join("")}</div>`;
    }
    if (avail.length) html += `<p class="pal-help">${t8("palHelp")}</p>`;
    dom8.palette.innerHTML = html;
  }
  var renderPaletteActive = () => dom8.palette.querySelectorAll(".pal-block").forEach((b) => b.classList.toggle("active", b.dataset.rule === ui.infoRule()));
  function schemaHTML(id) {
    const s = R[id].help;
    const prem = s.prem.map(
      (p) => p.length === 2 ? `<span class="pr"><span class="dis">[${esc8(p[1])}]</span><span class="dis">⋮</span><span>${esc8(p[0])}</span></span>` : `<span class="pr"><span>${esc8(p[0])}</span></span>`
    ).join("");
    const side2 = s.side === "fresh" ? `<span class="side">(${t8("fresh")})</span>` : "";
    return `<div class="schema"><div class="prem">${prem}</div><div class="bar"><span>${esc8(I.ruleLabel(id))}</span></div><div class="concl">${esc8(s.concl)}</div>${side2}</div>`;
  }
  function ruleCard(id) {
    if (!id) return `<div class="rulecard empty">${t8("ruleHelp")}</div>`;
    const r = R[id];
    return `<div class="rulecard c-${r.cat}"><h3><span class="tag">${esc8(I.ruleLabel(id))}</span>${esc8(I.ruleName(id))}</h3>
    <p class="rdesc">${esc8(I.ruleDesc(id))}</p>
    <details class="more"><summary>${t8("moreTitle")}</summary>
      <p><b>${t8("formalName")} :</b> ${esc8(I.ruleLabel(id))}, ${esc8(I.ruleFormal(id))}.</p>
      <p>${t8("ruleTreeIntro")}</p>${schemaHTML(id)}</details></div>`;
  }
  function readSequent() {
    const g2 = S9.graph;
    const prem = g2.order.filter((id) => g2.boxes[id].rule === "prem").map((id) => "`" + show(g2.boxes[id].f) + "`");
    const goal = "`" + show(g2.boxes[g2.goalId].f) + "`";
    const list2 = prem.length > 1 ? prem.slice(0, -1).join(", ") + " " + t8("and") + " " + prem[prem.length - 1] : prem[0];
    const key = ["readNone", "readOne"][prem.length] || "readMany";
    return t8(key, { h: "§H", g: "§G" }).replace("§H", list2 || "").replace("§G", goal);
  }
  var hintsOf = (lv) => I.pickList(lv.hint).filter(Boolean).slice(0, 2);
  function hintHTML(lv) {
    const hints = hintsOf(lv);
    if (!hints.length) return "";
    const shown = hints.slice(0, S9.hint.step);
    const num = (k) => hints.length > 1 ? `<b>${k + 1}.</b> ` : "";
    return `<details class="hintbox" id="hintBox"${S9.hint.open ? " open" : ""}><summary>${t8("hint")}</summary>
    ${shown.map((x, k) => `<p>${num(k)}${esc8(x)}</p>`).join("")}
    ${S9.hint.step < hints.length ? `<button class="linkish" id="hintMore">${t8("hintMore")}</button>` : ""}</details>`;
  }
  function levelInfoHTML(lv) {
    const box = (cls, label2, html) => `<div class="${cls}"><span class="nlab">${label2}</span><p>${html}</p></div>`;
    const chapter = ui.chapterOf(lv);
    const theme = lv.theme !== void 0 && chapter.themes[lv.theme] ? " · " + esc8(I.pick(chapter.themes[lv.theme])) : "";
    return `<p class="kicker">${esc8(I.pick(chapter.title))}${theme}${lv.stars ? " " + ui.levelMap.starsHTML(lv) : ""}</p>
    <h2>${esc8(I.pick(lv.title))}</h2>
    <p class="goalread">${ui.rich(readSequent())}</p>
    ${lv.announce ? box("news", t8("newsLab"), ui.rich(I.pick(lv.announce))) : ""}
    ${lv.manual ? box("manualnote", t8("manualLab"), t8("manualNote")) : ""}
    ${lv.notation ? box("notation", t8("notation"), ui.rich(I.pick(lv.notation))) : ""}
    <p>${ui.rich(I.pick(lv.text))}</p>
    ${lv.more ? `<details class="more"><summary>${t8("moreTitle")}</summary><p>${ui.rich(I.pick(lv.more))}</p></details>` : ""}
    ${solutionLinkHTML()}
    ${hintHTML(lv)}`;
  }
  function sandboxInfoHTML() {
    const valid = S9.mode?.kind === "sandbox" && S9.mode.valid;
    const status = valid ? "✓ " + t8("sbValid") : t8("sbPending");
    return `<p class="kicker">${t8("sandbox")}</p><h2>${t8("sbTitle")}</h2>
    <p class="goalread">${ui.rich(readSequent())}</p>
    <div class="${valid ? "sbvalid" : "sbpending"}"><span class="nlab">${status}</span><p>${valid ? t8("sbValidText") : t8("sbPendingText")}</p></div>
    <p>${t8("sbText")}</p>
    ${solutionLinkHTML()}`;
  }
  var solutionLinkHTML = () => ui.main.hasSolution() ? `<p class="solved-link">✓ <button class="linkish" id="showSolution" title="${t8("showSolutionTip")}">${t8("showSolution")}</button></p>` : "";
  function tipsHTML(lv) {
    const manual = !!(lv && lv.manual);
    const tips2 = I.tips.filter(
      (x) => (!lv || x.from === lv.id || x.from !== void 0 && lv.ancestors.has(x.from)) && (x.manual === void 0 || x.manual === manual)
    );
    if (!tips2.length) return "";
    const curId = lv && lv.id;
    const items = tips2.map((x) => {
      const isNew = x.from === curId;
      return `<li${isNew ? ' class="new"' : ""}>${isNew ? `<span class="newtip">${t8("newBadge")}</span> ` : ""}${I.tipText(x.id)}</li>`;
    }).join("");
    const open2 = tips2.some((x) => x.from === curId);
    return `<details class="howbox"${open2 ? " open" : ""}><summary>${t8("howTitle")}</summary><ul class="how">${items}</ul>
    <p class="small">${t8("howAll")}</p></details>`;
  }
  function renderInfo() {
    const lv = ui.currentLevel();
    S9.infoShown = ui.infoRule();
    dom8.info.innerHTML = (lv ? levelInfoHTML(lv) : sandboxInfoHTML()) + tipsHTML(lv) + (ui.rulesAvailable().length ? ruleCard(S9.infoShown) : "");
    const sol = ui.$("#showSolution");
    if (sol) sol.onclick = () => ui.main.loadSolution();
    const hintBox = ui.$("#hintBox");
    if (!hintBox) return;
    hintBox.addEventListener("toggle", () => S9.hint.open = hintBox.open);
    const more = ui.$("#hintMore");
    if (more) {
      more.onclick = () => {
        S9.hint.step++;
        renderInfo();
      };
    }
  }

  // src/app.ts
  Object.assign(ui, { canvas: canvas_exports, dialogs: dialogs_exports, editing: editing_exports, geometry: geometry_exports, input: input_exports, levelMap: levelmap_exports, main: main_exports, overlays: overlays_exports, panels: panels_exports });
  var g = globalThis;
  var given = g.ND?.config;
  if (given && typeof given === "object") Object.assign(config, given);
  Object.assign(g.ND ?? (g.ND = {}), {
    config,
    logic: logic_exports,
    rules: rules_exports,
    Graph,
    levels: LV,
    exporter: export_exports,
    storage: storage_exports,
    i18n: I,
    ui,
    app
  });
  LV.load().then(boot);
})();
