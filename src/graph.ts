/* =====================================================================
 * graph.ts — La preuve comme graphe de boîtes reliées par des fils
 * ---------------------------------------------------------------------
 * box  = { id, rule:'prem'|'goal'|idRègle, x, y, w, h, parent, eigen:[], pins:{}, f, label }
 *        parent : id du cadre qui contient la boîte (« b3:0 »), ou null
 * wire = { id, from:{box, port}, to:{box, port} }   (sortie → entrée)
 *
 * Portée : un fil part d'un emplacement (le cadre où est posée la boîte,
 * ou le cadre lui-même pour une hypothèse) et ne peut aller que vers une
 * entrée située dans ce même cadre ou dans un cadre plus intérieur.
 * Les formules sont recalculées à chaque modification par unification.
 * ===================================================================== */
import * as L from './logic.ts';
import type { Formula, Unifier } from './logic.ts';
import * as RU from './rules.ts';
import type { Ports } from './rules.ts';
import type { Level } from './levels.ts';

// ---------- Types ----------
/** Extrémité d'un fil : une boîte et un de ses ports. */
export interface Endpoint {
  box: string;
  port: string;
}
export interface Wire {
  id: string;
  from: Endpoint;
  to: Endpoint;
}
export interface Box {
  id: string;
  rule: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  parent: string | null;
  eigen: (string | null)[];
  pins: Record<string, Formula>;
  f?: Formula;
  label?: string;
}
/** Erreur du moteur : clé de texte (e_*) et valeurs à y insérer. */
export interface EngineError {
  err: string;
  args?: Record<string, string | undefined>;
}
export interface Solution {
  U: Unifier;
  P: Record<string, Ports>;
  errors: { box: Record<string, EngineError>; wire: Record<string, EngineError> };
  pending: string[];
}
export interface Status {
  reach: Set<string>;
  missing: Endpoint[];
  bad: string[];
  complete: boolean;
}
/** Forme copiable d'un graphe (instantané pour « Annuler »). */
export type GraphData = ReturnType<Graph['toJSON']>;
/** Résultat d'une modification : accordée, ou refusée avec la raison (err est absent si accordée). */
export type EditResult = { ok: true; wire?: Wire; err?: undefined } | ({ ok: false } & EngineError);
/** Boîte enregistrée (serialize) : formules imposées écrites en texte. */
interface SavedBox {
  rule: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  parent?: string | null;
  eigen?: (string | null)[];
  pins?: Record<string, string>;
}
export interface SavedGraph {
  v: number;
  nid: number;
  order: string[];
  boxes: Record<string, SavedBox>;
  wires: Wire[];
}

const EIGEN_NAMES = ['y', 'z', 'u', 'v', 'w', 'x'];
const FIXED = new Set(['prem', 'goal']); // boîtes imposées par l'énoncé
const SAVE_VERSION = 1; // format de Graph#serialize
const isInput = (port: string) => /^in\d$|^r\din$/.test(port);
const isSource = (port: string) => port === 'out' || /^r\dh$/.test(port);

// noms affichés des variables liées d'une formule (∀y … → « y »)
function boundHints(f: Formula, set: Set<string>): void {
  if (L.isQ(f)) set.add(f.h);
  if ('a' in f) boundHints(f.a, set);
  if ('b' in f) boundHints(f.b, set);
}

class Graph {
  nid = 0;
  boxes: Record<string, Box> = {};
  order: string[] = [];
  wires: Wire[] = [];
  goalId: string;
  manual = false;
  setupIds: string[] = [];
  constructor(premises: Formula[], goal: Formula) {
    premises.forEach((f, i) => this.make({ rule: 'prem', f, label: 'P' + (i + 1), x: 40 + i * 230, y: 30 }));
    const gx = Math.max(40, (premises.length * 230) / 2 - 60);
    this.goalId = this.make({ rule: 'goal', f: goal, x: gx, y: 560 }).id;
  }
  static fromStrings(prem: string[], goal: string): Graph {
    return new Graph(prem.map(L.parse), L.parse(goal));
  }

  // Niveau, avec éventuellement un canevas préparé (tutoriels) :
  // setup = { boxes:[{ rule, x, y, w, h, in:[indice, cadre], pins:{ port: 'formule' } }], wires:[[de, port, vers, port]] }
  // Une référence de boîte est un indice dans setup.boxes, 'P1', 'P2'… ou 'G'.
  static fromLevel(lv: Level): Graph {
    const g = Graph.fromStrings(lv.premises, lv.goal);
    g.manual = !!lv.manual;
    g.setupIds = [];
    if (!lv.setup) return g;
    const prem = g.order.filter((id) => g.boxes[id].rule === 'prem');
    const ref = (r: number | string) =>
      r === 'G' ? g.goalId : typeof r === 'string' ? prem[+r.slice(1) - 1] : g.setupIds[r];
    (lv.setup.boxes || []).forEach((sb) => {
      const b = g.addBox(sb.rule, sb.x, sb.y);
      if (sb.w) b.w = sb.w;
      if (sb.h) b.h = sb.h;
      if (sb.in) b.parent = g.setupIds[sb.in[0]] + ':' + (sb.in[1] || 0);
      if (sb.pins) Object.entries(sb.pins).forEach(([port, f]) => (b.pins[port] = L.parse(f)));
      g.setupIds.push(b.id);
    });
    (lv.setup.wires || []).forEach(([a, pa, b, pb]) => {
      const r = g.connect({ box: ref(a), port: pa }, { box: ref(b), port: pb });
      if (!r.ok && typeof console !== 'undefined') console.warn('setup', lv.id, r);
    });
    return g;
  }

  make(o: Partial<Box> & { rule: string }): Box {
    const id = 'b' + ++this.nid;
    const b: Box = Object.assign({ id, x: 0, y: 0, w: 0, h: 0, parent: null, eigen: [], pins: {} }, o);
    this.boxes[id] = b;
    this.order.push(id);
    return b;
  }

  // ---------- Construction ----------
  // noms à éviter pour une nouvelle variable propre : noms libres, variables propres déjà
  // prises, et noms des variables liées de l'énoncé (« soit y » à côté de ∀y prêterait à confusion)
  usedNames(): Set<string> {
    const used = new Set<string>();
    for (const id of this.order) {
      const b = this.boxes[id];
      if (b.f) {
        L.freeNames(b.f, used);
        boundHints(b.f, used);
      }
      Object.values(b.pins).forEach((f) => L.freeNames(f, used));
      b.eigen.forEach((y) => y && used.add(y));
    }
    return used;
  }
  addBox(ruleId: string, x: number, y: number): Box {
    const rule = RU.R[ruleId];
    const used = this.usedNames();
    const eigen = rule.regions.map((r) => {
      if (!r.eigen) return null;
      const y0 = EIGEN_NAMES.find((n) => !used.has(n)) || L.fresh('y', used);
      used.add(y0);
      return y0;
    });
    const framed = rule.regions.length > 0;
    return this.make({ rule: ruleId, x, y, eigen, w: framed ? 230 * rule.regions.length : 0, h: framed ? 190 : 0 });
  }
  removeBox(id: string): boolean {
    const b = this.boxes[id];
    if (!b || b.rule === 'prem' || b.rule === 'goal') return false;
    for (const c of this.order) if (this.boxes[c].parent?.split(':')[0] === id) this.boxes[c].parent = b.parent;
    this.wires = this.wires.filter((w) => w.from.box !== id && w.to.box !== id);
    delete this.boxes[id];
    this.order = this.order.filter((x) => x !== id);
    return true;
  }
  descendants(id: string): string[] {
    const out: string[] = [];
    const inside = (b: Box) => {
      let r = b.parent;
      while (r) {
        const owner = r.split(':')[0];
        if (owner === id) return true;
        r = this.boxes[owner].parent;
      }
      return false;
    };
    for (const c of this.order) if (c !== id && inside(this.boxes[c])) out.push(c);
    return out;
  }
  moveBox(id: string, dx: number, dy: number): void {
    [id, ...this.descendants(id)].forEach((c) => {
      this.boxes[c].x += dx;
      this.boxes[c].y += dy;
    });
  }
  depth(id: string): number {
    let d = 0,
      r: string | null = this.boxes[id].parent;
    while (r) {
      d++;
      r = this.boxes[r.split(':')[0]].parent;
    }
    return d;
  }

  // ---------- Portée ----------
  /** Emplacement d'un port : le cadre où il se trouve (« b3:0 »), ou null au niveau principal. */
  loc(box: string, port: string): string | null {
    return /^r\d/.test(port) ? box + ':' + port[1] : this.boxes[box].parent;
  }
  // le cadre a contient-il (ou est-il) le cadre r ?
  contains(a: string | null, r: string | null): boolean {
    if (a === null) return true;
    while (r) {
      if (r === a) return true;
      r = this.boxes[r.split(':')[0]].parent;
    }
    return false;
  }
  wireInto(box: string, port: string): Wire | undefined {
    return this.wires.find((w) => w.to.box === box && w.to.port === port);
  }
  inputsOf(b: Box): string[] {
    if (b.rule === 'prem') return [];
    if (b.rule === 'goal') return ['in0'];
    const p = RU.ports(RU.R[b.rule]);
    return p.ins.concat(p.regs.map((r) => r.input));
  }
  // la boîte s dépend-elle (par ses entrées) de la boîte t ?
  dependsOn(s: string, t: string, seen: Set<string> = new Set()): boolean {
    if (s === t) return true;
    if (seen.has(s)) return false;
    seen.add(s);
    return this.inputsOf(this.boxes[s]).some((p) => {
      const w = this.wireInto(s, p);
      return !!w && w.from.port === 'out' && this.dependsOn(w.from.box, t, seen);
    });
  }

  // ---------- Résolution ----------
  solve(): Solution {
    const U = new L.Unifier();
    const P: Record<string, Ports> = {};
    const errors: Solution['errors'] = { box: {}, wire: {} };
    const metas = (id: string) => ({
      f: (l: string) => L.FMeta(id + '.' + l),
      t: (l: string) => L.TMeta(id + '.' + l),
    });
    for (const id of this.order) {
      const b = this.boxes[id];
      if (b.rule === 'prem') P[id] = { out: b.f! };
      else if (b.rule === 'goal') P[id] = { in0: b.f! };
      else P[id] = RU.R[b.rule].schema(metas(id), b);
    }
    for (const id of this.order) {
      for (const [port, f] of Object.entries(this.boxes[id].pins)) {
        if (P[id][port] && !U.unify(P[id][port], f))
          errors.box[id] = { err: 'e_pin', args: { f: L.show(f), g: L.show(U.full(P[id][port])) } };
      }
    }
    // Mode manuel (premiers niveaux) : un fil ne transmet aucune formule. Il n'est valable
    // qu'entre deux formules déjà écrites et identiques ; la boîte, elle, applique toujours sa règle.
    const manualWires: Wire[] = [];
    for (const w of this.wires) {
      if (!this.contains(this.loc(w.from.box, w.from.port), this.loc(w.to.box, w.to.port))) {
        errors.wire[w.id] = { err: 'e_scope' };
        continue;
      }
      if (this.manual) {
        manualWires.push(w);
        continue;
      }
      const a = P[w.from.box][w.from.port],
        c = P[w.to.box][w.to.port];
      if (!U.unify(a, c))
        errors.wire[w.id] = { err: 'e_mismatch', args: { a: L.show(U.full(a)), b: L.show(U.full(c)) } };
    }
    // propagation pour les quantificateurs
    const state: Record<string, 'done' | 'wait' | 'err'> = {};
    for (let changed = true, guard = 0; changed && guard < 50; guard++) {
      changed = false;
      for (const id of this.order) {
        const b = this.boxes[id],
          rule = RU.R[b.rule];
        if (!rule || !rule.prop || state[id] === 'done' || state[id] === 'err') continue;
        const r = rule.prop({ P: P[id], U, m: metas(id), box: b });
        if (r === 'done') {
          state[id] = 'done';
          changed = true;
        } else if (r !== 'wait') {
          state[id] = 'err';
          errors.box[id] = r;
        } else state[id] = 'wait';
      }
    }
    for (const w of manualWires) {
      const a = U.full(P[w.from.box][w.from.port]),
        c = U.full(P[w.to.box][w.to.port]);
      if (L.hasMeta(a) || L.hasMeta(c))
        errors.wire[w.id] = { err: 'e_manualOpen', args: { f: L.show(L.hasMeta(a) ? a : c) } };
      else if (!L.equal(a, c)) errors.wire[w.id] = { err: 'e_mismatch', args: { a: L.show(a), b: L.show(c) } };
    }
    const pending = Object.keys(state).filter((id) => state[id] === 'wait');
    // conditions sur les variables propres
    for (const id of this.order) {
      const b = this.boxes[id];
      if (errors.box[id] || !b.eigen.some(Boolean)) continue;
      const y = b.eigen[0]!,
        R0 = id + ':0';
      const bad: string[] = [];
      const fv = (f: Formula) => L.freeNames(U.full(f)).has(y);
      if (fv(P[id].out)) bad.push(L.show(U.full(P[id].out)));
      if (b.rule === 'exE' && fv(P[id].in0)) bad.push(L.show(U.full(P[id].in0)));
      this.sources(id, 'r0in', errors).forEach((s) => {
        if (s.port !== 'out' && this.contains(R0, this.loc(s.box, s.port))) return; // hypothèse déchargée dans le cadre
        const f = P[s.box][s.port];
        if (fv(f)) bad.push(L.show(U.full(f)));
      });
      if (bad.length) errors.box[id] = { err: 'e_eigen', args: { y, f: bad[0] } };
    }
    return { U, P, errors, pending };
  }
  // hypothèses et prémisses dont dépend une entrée
  sources(
    box: string,
    port: string,
    errors: Solution['errors'] | null,
    acc: Endpoint[] = [],
    seen: Set<string> = new Set(),
  ): Endpoint[] {
    const w = this.wireInto(box, port);
    if (!w || (errors && errors.wire[w.id])) return acc;
    const key = w.from.box + '/' + w.from.port;
    if (seen.has(key)) return acc;
    seen.add(key);
    const src = this.boxes[w.from.box];
    if (w.from.port !== 'out' || src.rule === 'prem') acc.push(w.from);
    else this.inputsOf(src).forEach((p) => this.sources(src.id, p, errors, acc, seen));
    return acc;
  }

  // ---------- Fils ----------
  connect(a: Endpoint, b: Endpoint): EditResult {
    // a, b : {box, port} dans n'importe quel ordre
    let from = a,
      to = b;
    if (isInput(a.port) && isSource(b.port)) {
      from = b;
      to = a;
    }
    if (!isSource(from.port) || !isInput(to.port)) return { ok: false, err: 'e_direction' };
    if (from.box === to.box && from.port === 'out') return { ok: false, err: 'e_cycle' };
    if (!this.contains(this.loc(from.box, from.port), this.loc(to.box, to.port))) {
      return { ok: false, err: from.port === 'out' ? 'e_scopeOut' : 'e_scope' };
    }
    if (from.port === 'out' && this.dependsOn(from.box, to.box)) return { ok: false, err: 'e_cycle' };
    const before = this.solve();
    const old = this.wireInto(to.box, to.port);
    const keep = this.wires;
    const w: Wire = { id: 'w' + ++this.nid, from, to };
    this.wires = this.wires.filter((x) => x !== old).concat(w);
    const after = this.solve();
    const fresh =
      after.errors.wire[w.id] ||
      Object.keys(after.errors.box)
        .filter((k) => !before.errors.box[k])
        .map((k) => after.errors.box[k])[0];
    if (fresh) {
      this.wires = keep;
      return { ok: false, ...fresh };
    }
    return { ok: true, wire: w };
  }
  disconnect(wireId: string): void {
    this.wires = this.wires.filter((w) => w.id !== wireId);
  }

  /** Impose (ou, sans f, retire) la formule d'un port ; refusé si elle crée une erreur. */
  pin(box: string, port: string, f: Formula | null): EditResult {
    const b = this.boxes[box];
    const before = this.solve();
    const old = b.pins[port];
    if (f) b.pins[port] = f;
    else delete b.pins[port];
    const after = this.solve();
    const fresh =
      Object.keys(after.errors.box)
        .filter((k) => !before.errors.box[k])
        .map((k) => after.errors.box[k])[0] ||
      Object.keys(after.errors.wire)
        .filter((k) => !before.errors.wire[k])
        .map((k) => after.errors.wire[k])[0];
    if (fresh && f) {
      if (old) b.pins[port] = old;
      else delete b.pins[port];
      return { ok: false, ...fresh };
    }
    return { ok: true };
  }

  // Une formule refusée par pin() l'est-elle à cause de fils déjà branchés ?
  // Renvoie la liste des fils à retirer pour qu'elle soit acceptée (les autres fils de la
  // boîte sont gardés s'ils restent compatibles), ou null si la formule contredit la règle
  // de la boîte elle-même. Le graphe est laissé exactement dans son état d'origine.
  pinConflicts(box: string, port: string, f: Formula): string[] | null {
    const b = this.boxes[box];
    const keepWires = this.wires,
      keepPin = b.pins[port];
    const mine = keepWires.filter((w) => w.from.box === box || w.to.box === box);
    this.wires = keepWires.filter((w) => !mine.includes(w));
    let bad: string[] | null = null;
    if (this.pin(box, port, f).ok) {
      bad = [];
      for (const w of mine) {
        const before = this.solve();
        this.wires.push(w);
        const after = this.solve();
        const fresh =
          after.errors.wire[w.id] ||
          Object.keys(after.errors.box).some((k) => !before.errors.box[k]) ||
          Object.keys(after.errors.wire).some((k) => !before.errors.wire[k]);
        if (fresh) {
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
  unlinkedInputs(): Endpoint[] {
    const list: Endpoint[] = [];
    for (const id of this.order)
      for (const port of this.inputsOf(this.boxes[id])) if (!this.wireInto(id, port)) list.push({ box: id, port });
    return list;
  }

  // ---------- État de la preuve ----------
  status(sol: Solution = this.solve()): Status {
    const reach = new Set<string>(),
      missing: Endpoint[] = [],
      bad: string[] = [];
    const visit = (id: string): void => {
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
      manual: !!this.manual,
    };
  }
  static fromJSON(o: ReturnType<Graph['toJSON']>): Graph {
    const g: Graph = Object.create(Graph.prototype);
    Object.assign(g, JSON.parse(JSON.stringify(o)));
    return g;
  }

  // ---------- Enregistrement durable ----------
  // Forme stable pour le stockage du navigateur : les formules imposées y sont écrites en
  // texte (relues avec L.parse), les hypothèses et le but n'y sont pas (ils viennent du niveau).
  serialize(): SavedGraph {
    const boxes: Record<string, SavedBox> = {};
    for (const id of this.order) {
      const b = this.boxes[id];
      const o: SavedBox = { rule: b.rule, x: b.x, y: b.y, w: b.w, h: b.h };
      if (b.z != null) o.z = b.z;
      if (!FIXED.has(b.rule)) {
        o.parent = b.parent;
        o.eigen = b.eigen;
        o.pins = Object.fromEntries(Object.entries(b.pins).map(([port, f]) => [port, L.show(f)]));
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
  static restore(base: Graph, data: SavedGraph | null | undefined): Graph | null {
    if (!data || data.v !== SAVE_VERSION || !Array.isArray(data.order) || !data.boxes) return null;
    const fixed = base.order.filter((id) => FIXED.has(base.boxes[id].rule));
    const inData = (id: string) => data.boxes[id] && data.boxes[id].rule === base.boxes[id].rule;
    if (!fixed.every(inData) || fixed.length !== data.order.filter((id) => FIXED.has(data.boxes[id]?.rule)).length) {
      return null;
    }
    const boxes: Record<string, Box> = {};
    try {
      for (const id of data.order) {
        const o = data.boxes[id];
        if (!o) return null;
        const pos: Pick<Box, 'x' | 'y' | 'w' | 'h' | 'z'> = { x: +o.x || 0, y: +o.y || 0, w: +o.w || 0, h: +o.h || 0 };
        if (o.z != null) pos.z = +o.z;
        if (fixed.includes(id)) {
          boxes[id] = Object.assign(base.boxes[id], pos);
          continue;
        }
        if (!RU.R[o.rule]) return null;
        const pins = Object.fromEntries(Object.entries(o.pins || {}).map(([port, f]) => [port, L.parse(f)]));
        boxes[id] = { id, rule: o.rule, ...pos, parent: o.parent || null, eigen: o.eigen || [], pins };
      }
    } catch {
      return null; // formule illisible
    }
    const known = (id: string) => !!boxes[id];
    const wires = (data.wires || []).filter((w) => w && w.from && w.to);
    if (!wires.every((w) => known(w.from.box) && known(w.to.box))) return null;
    if (!Object.values(boxes).every((b) => !b.parent || known(b.parent.split(':')[0]))) return null;
    const g = base;
    g.boxes = boxes;
    g.order = data.order.slice();
    g.wires = wires.map((w) => ({ id: w.id, from: { ...w.from }, to: { ...w.to } }));
    g.nid = Math.max(base.nid, +data.nid || 0);
    g.setupIds = [];
    return g;
  }
}

export { Graph, isInput, isSource };
