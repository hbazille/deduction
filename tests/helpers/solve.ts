// Construit la solution d'un niveau dans un graphe neuf et rend compte du résultat.
import type { Engine } from './engine.ts';
import type { Graph } from '../../src/graph.ts';
import type { Level } from '../../src/levels.ts';
import type * as Logic from '../../src/logic.ts';

/** Petit langage de construction des solutions (voir solutions.ts). */
export interface Kit {
  g: Graph;
  L: typeof Logic;
  /** i-ème hypothèse (à partir de 1) */
  P: (i: number) => string;
  /** boîte « à montrer » */
  G: string;
  /** pose une boîte (dans la zone de cadre donnée), renvoie son identifiant */
  B: (rule: string, frame?: string) => string;
  /** k-ième zone d'un cadre */
  R: (box: string, k?: number) => string;
  /** tire un fil */
  c: (fromBox: string, fromPort: string, toBox: string, toPort: string) => void;
  /** écrit une formule sur un port */
  w: (box: string, port: string, f: string) => void;
  /** boîtes posées d'avance par le niveau */
  S: string[];
}
export type Solution = (kit: Kit) => void;

export interface SolveResult {
  ok: boolean;
  graph: Graph;
  problems: string[];
  usedRules: Set<string>;
}

export function solveLevel(ND: Engine, lv: Level, build: Solution): SolveResult {
  const { logic: L, Graph } = ND;
  const g = Graph.fromLevel(lv);
  const problems: string[] = [];
  const usedRules = new Set<string>();
  const P = (i: number) => g.order[i - 1];
  const G = g.goalId;
  const B = (rule: string, frame?: string) => {
    usedRules.add(rule);
    const b = g.addBox(rule, 0, 0);
    b.parent = frame || null;
    return b.id;
  };
  const R = (box: string, k = 0) => box + ':' + k;
  const c = (fb: string, fp: string, tb: string, tp: string) => {
    if (problems.length) return;
    const r = g.connect({ box: fb, port: fp }, { box: tb, port: tp });
    if (!r.ok) problems.push(`fil refusé ${fb}.${fp} → ${tb}.${tp} : ${r.err} ${JSON.stringify(r.args || {})}`);
  };
  const w = (box: string, port: string, f: string) => {
    if (problems.length) return;
    const r = g.pin(box, port, L.parse(f));
    if (!r.ok) problems.push(`formule refusée ${box}.${port} = ${f} : ${r.err} ${JSON.stringify(r.args || {})}`);
  };
  build({ g, L, P, G, B, R, c, w, S: g.setupIds });
  const st = g.status();
  if (!problems.length && !st.complete) {
    problems.push(`preuve incomplète : manque ${JSON.stringify(st.missing)}, erreurs ${JSON.stringify(st.bad)}`);
  }
  return { ok: problems.length === 0, graph: g, problems, usedRules };
}

/** Arbre de preuve et preuve rédigée d'un graphe complet (FR, EN, LaTeX). */
export function exportProof(ND: Engine, g: Graph) {
  const X = ND.exporter;
  const tree = X.tree(g, g.solve());
  const prem = g.order
    .filter((id) => g.boxes[id].rule === 'prem')
    .map((id) => ({ label: g.boxes[id].label ?? '', f: g.boxes[id].f! }));
  return {
    tree,
    html: X.treeHTML(tree),
    tex: X.treeLatex(tree),
    fr: X.text(tree, 'fr', prem),
    en: X.text(tree, 'en', prem),
  };
}
