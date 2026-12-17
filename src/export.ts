/* =====================================================================
 * export.ts — Une preuve terminée, vue autrement
 * ---------------------------------------------------------------------
 *   tree(graph, sol)      → arbre de preuve (objet)
 *   treeHTML(arbre)       → arbre à la Gentzen, en HTML
 *   treeLatex(arbre)      → code LaTeX (paquet bussproofs)
 *   text(arbre, langue, hypothèses) → { html, plain } : preuve rédigée
 * L'arbre part de la boîte « À montrer » et remonte les fils. Une sortie
 * utilisée deux fois apparaît deux fois dans l'arbre.
 * ===================================================================== */
import * as L from './logic.ts';
import type { Formula, Term } from './logic.ts';
import * as RU from './rules.ts';
import type { Graph, Solution, Endpoint } from './graph.ts';
import { I } from './i18n/index.ts';
import type { FramePhrases } from './i18n/types.ts';

// ---------- Types ----------
interface PremNode {
  kind: 'prem';
  f: Formula;
  label: string;
}
interface HypNode {
  kind: 'hyp';
  f: Formula;
  n: number;
}
/** Cadre d'une règle : numéro de son hypothèse (s'il y en a une), hypothèse, variable propre. */
interface RegionInfo {
  k: number;
  n: number | null;
  f: Formula | null;
  eigen: string | null;
}
interface RuleNode {
  kind: 'rule';
  rule: string;
  f: Formula;
  box: string;
  regions: RegionInfo[];
  kids: (TreeNode | null)[];
  inner: (TreeNode | null)[];
}
export type TreeNode = PremNode | HypNode | RuleNode;

// sigle d'une boîte, traduit quand il le faut (TE / LEM)
const ruleLab = (id: string) => I.ruleLabel(id);
const esc = I.esc;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number): string =>
  String(n)
    .split('')
    .map((d) => SUP[+d])
    .join('');

// ---------- Construction de l'arbre ----------
// node : { kind:'prem', f, label } | { kind:'hyp', f, n } |
//        { kind:'rule', rule, f, box, kids:[node], regions:[{ k, n, f, eigen }] }
function tree(graph: Graph, sol: Solution): TreeNode | null {
  // les métavariables restées libres (objet ou formule quelconque) reçoivent un nom
  const used = graph.usedNames();
  const names: Record<string, string> = {};
  const pick = (cands: string[], fallback: string) => {
    const n = cands.find((c) => !used.has(c)) || L.fresh(fallback, used);
    used.add(n);
    return n;
  };
  const groundT = (t: Term): Term => {
    if (t.k === 'tmeta') return L.Name(names[t.id] || (names[t.id] = pick(['a', 'b', 'c', 'd', 'e'], 'a')));
    return t.k === 'app' ? L.App(t.f, t.args.map(groundT)) : t;
  };
  const ground = (f: Formula): Formula => {
    switch (f.k) {
      case 'fmeta':
        return L.Atom(names[f.id] || (names[f.id] = pick(['X', 'Y', 'Z'], 'X')));
      case 'atom':
        return L.Atom(f.p, f.args.map(groundT));
      case 'not':
        return L.Not(ground(f.a));
      case 'all':
      case 'ex':
        return L.Quant(f.k, f.v, f.h, ground(f.a));
      case 'and':
      case 'or':
      case 'imp':
      case 'iff':
        return { k: f.k, a: ground(f.a), b: ground(f.b) };
      default:
        return f;
    }
  };
  const F = (box: string, port: string) => ground(sol.U.full(sol.P[box][port]));
  let counter = 0;
  const hypNum: Record<string, number> = {};
  function build(src: Endpoint): TreeNode {
    const b = graph.boxes[src.box];
    if (src.port !== 'out') return { kind: 'hyp', f: F(src.box, src.port), n: hypNum[src.box + ':' + src.port[1]] };
    if (b.rule === 'prem') return { kind: 'prem', f: b.f!, label: b.label || '' };
    const r = RU.R[b.rule],
      p = RU.ports(r);
    const regions = p.regs.map((rg, k): RegionInfo => {
      const key = b.id + ':' + k;
      if (rg.hyp && !hypNum[key]) hypNum[key] = ++counter;
      return { k, n: rg.hyp ? hypNum[key] : null, f: rg.hyp ? F(b.id, rg.hyp) : null, eigen: b.eigen[k] || null };
    });
    const kid = (port: string) => {
      const w = graph.wireInto(b.id, port);
      return w ? build(w.from) : null;
    };
    return {
      kind: 'rule',
      rule: b.rule,
      f: F(b.id, 'out'),
      box: b.id,
      regions,
      kids: p.ins.map(kid),
      inner: p.regs.map((rg) => kid(rg.input)),
    };
  }
  const w = graph.wireInto(graph.goalId, 'in0');
  return w ? build(w.from) : null;
}
const allKids = (node: RuleNode) => node.kids.concat(node.inner);
const label = (node: RuleNode) => {
  const nums = node.regions
    .filter((r) => r.n)
    .map((r) => sup(r.n!))
    .join(' ');
  return ruleLab(node.rule) + (nums ? ' ' + nums : '');
};

// ---------- Arbre à la Gentzen (HTML) ----------
function treeHTML(node: TreeNode | null): string {
  if (!node) return '';
  if (node.kind === 'prem') return `<div class="pt-leaf"><span class="fm">${esc(L.show(node.f))}</span></div>`;
  if (node.kind === 'hyp')
    return `<div class="pt-leaf"><span class="fm">[${esc(L.show(node.f))}]<sup>${node.n}</sup></span></div>`;
  const eig = node.regions.find((r) => r.eigen);
  return `<div class="pt-node c-${RU.R[node.rule].cat}"><div class="pt-prem">${allKids(node).map(treeHTML).join('')}</div>
    <div class="pt-bar"></div><span class="pt-rule">${esc(label(node))}${eig ? ` <i>(${esc(eig.eigen)})</i>` : ''}</span>
    <div class="pt-concl"><span class="fm">${esc(L.show(node.f))}</span></div></div>`;
}

// ---------- LaTeX (bussproofs) ----------
const TEX: Record<string, string> = {
  '∧': '\\land ',
  '∨': '\\lor ',
  '→': '\\to ',
  '↔': '\\leftrightarrow ',
  '¬': '\\neg ',
  '⊥': '\\bot ',
  '∀': '\\forall ',
  '∃': '\\exists ',
  φ: '\\varphi ',
  ψ: '\\psi ',
  χ: '\\chi ',
};
const tex = (f: Formula) =>
  L.show(f)
    .replace(/[∧∨→↔¬⊥∀∃φψχ]/g, (c) => TEX[c])
    .replace(/[₀-₉]+/g, (d) => '_{' + [...d].map((c) => c.charCodeAt(0) - 0x2080).join('') + '}');
const TEXRULE: Record<string, string> = {
  '∧': '\\land ',
  '∨': '\\lor ',
  '→': '\\to ',
  '↔': '\\leftrightarrow ',
  '¬': '\\neg ',
  '⊥': '\\bot ',
  '∀': '\\forall ',
  '∃': '\\exists ',
  '₁': '_1',
  '₂': '_2',
};
function treeLatex(root: TreeNode | null): string {
  const out: string[] = [];
  const go = (node: TreeNode | null): void => {
    if (!node) return;
    if (node.kind === 'prem') {
      out.push(`\\AxiomC{$${tex(node.f)}$}`);
      return;
    }
    if (node.kind === 'hyp') {
      out.push(`\\AxiomC{$[${tex(node.f)}]^{${node.n}}$}`);
      return;
    }
    const kids = allKids(node);
    kids.forEach(go);
    if (!kids.length) out.push('\\AxiomC{}'); // règle sans prémisse (tiers exclu) : barre au-dessus de rien
    const nums = node.regions
      .filter((r) => r.n)
      .map((r) => r.n)
      .join(',');
    const eig = node.regions.find((r) => r.eigen);
    const lab =
      ruleLab(node.rule).replace(/[∧∨→↔¬⊥∀∃₁₂]/g, (c) => TEXRULE[c]) +
      (nums ? `^{${nums}}` : '') +
      (eig ? `\\ (${eig.eigen})` : '');
    out.push(`\\RightLabel{\\scriptsize $${lab}$}`);
    out.push(`\\${['Unary', 'Unary', 'Binary', 'Trinary'][kids.length]}InfC{$${tex(node.f)}$}`);
  };
  if (root) go(root);
  return '% \\usepackage{bussproofs}\n\\begin{prooftree}\n' + out.join('\n') + '\n\\end{prooftree}';
}

// ---------- Preuve rédigée ----------
// Les phrases sont dans src/i18n/<langue>.ts : rubrique proof (phrases générales) et
// champ proof de chaque règle. {0}, {1}… y désignent les lignes des entrées ; {f}, {a},
// {h}, {y} des formules ou objets (voir les règles à cadre ci-dessous).
/** Remplace {clé} par vars[clé] (déjà en HTML). */
const fill = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
/** Phrases d'une langue : générales (general) et propres à chaque règle (rule(id)). */
function phrases(lang: string) {
  const d = I.data(lang),
    fb = I.data('fr');
  return {
    general: d.proof,
    rule: (id: string) => (d.rules[id] || fb.rules[id]).proof,
  };
}

/** Hypothèse de l'énoncé, telle que la preuve rédigée la cite. */
export interface PremiseRef {
  label: string;
  f: Formula;
}
function text(root: TreeNode | null, lang: string, premises: PremiseRef[]): { html: string; plain: string } {
  const { general: T, rule: says } = phrases(lang);
  const fm = (f: Formula) => `<span class="fm">${esc(L.show(f))}</span>`;
  const ref = (n: number) => `<span class="tp-ref">(${n})</span>`;
  let n = 0,
    depth = 0;
  const out: string[] = [],
    txt: string[] = [];
  const strip = (h: string) =>
    h
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  const line = (html: string): number => {
    const k = ++n;
    out.push(`<div class="tp-line"><span class="tp-n">(${k})</span><span>${html}</span></div>`);
    txt.push('    '.repeat(depth) + `(${k}) ` + strip(html));
    return k;
  };
  const para = (cls: string, html: string) => {
    out.push(`<p class="${cls}">${html}</p>`);
    txt.push(strip(html));
  };
  const memo: Map<string, number>[] = [new Map()];
  const find = (key: string): number | null => {
    for (let i = memo.length - 1; i >= 0; i--) if (memo[i].has(key)) return memo[i].get(key)!;
    return null;
  };
  const hypLine: Record<number, number> = {};
  const premLine: Record<string, number> = {};
  const block = (fn: () => void) => {
    out.push('<div class="tp-block">');
    memo.push(new Map());
    depth++;
    fn();
    depth--;
    memo.pop();
    out.push('</div>');
  };

  // hypothèses de départ
  if (premises.length) {
    para('tp-head', T.intro);
    premises.forEach((p) => (premLine[p.label] = line(`${fm(p.f)} <span class="tp-j">— ${T.hyp}</span>`)));
  } else para('tp-head', T.none);

  function get(node: TreeNode | null): number {
    if (!node) return 0;
    if (node.kind === 'prem') return premLine[node.label];
    if (node.kind === 'hyp') return hypLine[node.n];
    const key = node.box + '|' + L.show(node.f);
    const k = find(key);
    if (k) return k;
    const res = derive(node);
    memo[memo.length - 1].set(key, res);
    return res;
  }
  function derive(node: RuleNode): number {
    const f = fm(node.f),
      r = node.rule;
    const said = says(r);
    // inférence simple : une phrase, avec les références des lignes d'où l'on part
    if (typeof said === 'string') {
      const refs: Record<string, string> = {};
      node.kids.forEach((kid, k) => (refs[k] = ref(get(kid))));
      return line(fill(said, { ...refs, f }));
    }
    const say: FramePhrases = said;
    // règles à cadre : on rédige le cadre en retrait, entre sa phrase d'ouverture et sa conclusion
    switch (r) {
      case 'impI':
      case 'notI': {
        const rg = node.regions[0];
        // supposer une négation pour la réfuter : c'est le raisonnement par l'absurde
        const open = r === 'notI' && rg.f!.k === 'not' ? say.absurd : say.start;
        block(() => {
          hypLine[rg.n!] = line(fill(open, { f: fm(rg.f!) }));
          get(node.inner[0]);
        });
        return line(fill(say.end, { f }));
      }
      case 'orE': {
        line(fill(say.cases, { 0: ref(get(node.kids[0])), a: fm(node.kids[0]!.f) }));
        [0, 1].forEach((k) =>
          block(() => {
            const rg = node.regions[k];
            hypLine[rg.n!] = line(fill(k ? say.case2 : say.case1, { f: fm(rg.f!) }));
            get(node.inner[k]);
          }),
        );
        return line(fill(say.end, { f }));
      }
      case 'allI': {
        const y = `<span class="fm">${esc(node.regions[0].eigen)}</span>`;
        block(() => {
          line(fill(say.start, { y }));
          get(node.inner[0]);
        });
        return line(fill(say.end, { y, f }));
      }
      case 'exE': {
        const from = ref(get(node.kids[0])),
          rg = node.regions[0],
          y = `<span class="fm">${esc(rg.eigen)}</span>`;
        block(() => {
          hypLine[rg.n!] = line(fill(say.start, { 0: from, y, h: fm(rg.f!) }));
          get(node.inner[0]);
        });
        return line(fill(say.end, { y, f }));
      }
      default:
        return line(f);
    }
  }
  if (root && root.kind !== 'rule') line(fill(T.direct, { 0: ref(get(root)), f: fm(root.f) }));
  else if (root) get(root);
  para('tp-end', T.end + ' ∎');
  return { html: `<div class="tp">${out.join('')}</div>`, plain: txt.join('\n') };
}

export { tree, treeHTML, treeLatex, text };
