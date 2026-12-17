/* =====================================================================
 * levels.ts — Chargement des niveaux
 * ---------------------------------------------------------------------
 * Les niveaux ne sont pas ici : chacun a son propre fichier dans le
 * dossier levels/ (voir levels/README.md). Ce module :
 *   1. fournit addLevel({...}), que chaque fichier de niveau appelle par
 *      window.ND.addLevel ;
 *   2. charge, dans le navigateur, tous les fichiers listés dans
 *      levels/index.js (window.ND.levelIndex) : voir load() ;
 *   3. range les niveaux dans l'ordre du sommaire : LV.levels.
 * ===================================================================== */

// ---------- Types ----------
/** Texte bilingue d'un niveau ou du sommaire. */
export type Bilingual = Record<string, string>;
/** Canevas préparé d'un tutoriel (voir Graph.fromLevel). */
export interface LevelSetup {
  boxes?: {
    rule: string;
    x: number;
    y: number;
    w?: number;
    h?: number;
    in?: [number, number?];
    pins?: Record<string, string>;
  }[];
  wires?: [number | string, string, number | string, string][];
}
/** Niveau tel qu'écrit dans son fichier (voir levels/README.md). */
export interface LevelDef {
  id: string;
  title: Bilingual;
  text: Bilingual;
  premises: string[];
  goal: string;
  rules?: string[];
  requires?: string[];
  optional?: boolean;
  manual?: boolean;
  tuto?: boolean;
  /** un ou deux indices par langue (un texte, ou une liste) */
  hint?: Record<string, string | string[]>;
  more?: Bilingual;
  notation?: Bilingual;
  announce?: Bilingual;
  setup?: LevelSetup;
  stars?: number;
  intuitions?: number;
}
/** Niveau rangé par assemble() : chapitre, thème, prérequis et ancêtres. */
export interface Level extends LevelDef {
  ch: string;
  bonus: boolean;
  theme?: number;
  req: string[];
  ancestors: Set<string>;
}
interface IndexTheme {
  title: Bilingual;
  levels: string[];
}
interface IndexChapter {
  id: string;
  dir: string;
  title: Bilingual;
  manual?: boolean;
  bonus?: boolean;
  rules?: string[];
  unlockAfter?: number;
  levels?: string[];
  themes?: IndexTheme[];
}
/** Sommaire des niveaux : levels/index.js. */
export interface LevelIndex {
  chapters: IndexChapter[];
}
export interface Chapter {
  id: string;
  title: Bilingual;
  bonus: boolean;
  rules: string[];
  themes: Bilingual[];
  unlockAfter?: number;
}
/** Dimensions de la carte des niveaux, pour compter les croisements de flèches. */
export interface MapGeometry {
  slot: number;
  row: number;
  nodeH: number;
  /** espace horizontal entre deux cases (largeur d'une case : slot − gap) */
  gap?: number;
}
export interface Layout {
  layers: string[][];
  /** abscisse de chaque niveau, en cases, depuis l'axe de la carte */
  x: Record<string, number>;
  layer: Record<string, number>;
  kids: Record<string, string[]>;
  crossings: number;
  bonus: string[];
}

/** Espace de noms global partagé avec les fichiers de données (levels/*.js). */
interface GlobalND {
  levelIndex?: LevelIndex;
  addLevel?: (lv: LevelDef) => void;
}
const globalND = (): GlobalND => {
  const g = globalThis as unknown as { ND?: GlobalND };
  return (g.ND ??= {});
};
const levelIndex = (): LevelIndex => globalND().levelIndex ?? { chapters: [] };

const loaded: Record<string, LevelDef> = {};

/** Enregistre un niveau ; appelé par chaque fichier levels/<chapitre>/<id>.js. */
function addLevel(lv: LevelDef): void {
  if (!lv || !lv.id) {
    console.error('Niveau sans identifiant :', lv);
    return;
  }
  if (loaded[lv.id]) console.warn('Identifiant de niveau en double :', lv.id);
  loaded[lv.id] = lv;
}

/** Niveaux d'un chapitre du sommaire : sa liste levels, ou ceux de ses thèmes, dans l'ordre. */
const chapterLevels = (c: IndexChapter): string[] => (c.themes ? c.themes.flatMap((th) => th.levels) : c.levels || []);

// chemins des fichiers de niveaux, dans l'ordre du sommaire
function files(): { id: string; ch: string; src: string }[] {
  return levelIndex().chapters.flatMap((c) =>
    chapterLevels(c).map((id) => ({ id, ch: c.id, src: `levels/${c.dir}/${id}.js` })),
  );
}

/**
 * Difficulté d'un défi, de 1 à 5 étoiles : d'après le nombre de boîtes de sa solution de référence
 * et le nombre de formules à trouver soi-même (une hypothèse à poser, une conclusion
 * intermédiaire, la formule du tiers exclu…), qui comptent chacune pour 5 boîtes.
 * Les tests vérifient que le champ stars de chaque défi suit cette règle.
 */
const STAR_STEPS = [6, 11, 16, 21]; // jusqu'à 6 points : 1 étoile ; jusqu'à 11 : 2 étoiles…
const starsFor = (boxes: number, intuitions: number): number => {
  const score = boxes + 5 * intuitions;
  return 1 + STAR_STEPS.filter((step) => score > step).length;
};

// range les niveaux chargés selon le sommaire, puis construit le graphe de déblocage
function assemble(): void {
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
      unlockAfter: c.unlockAfter,
    });
    const themeOf: Record<string, number> = {};
    (c.themes || []).forEach((th, k) => th.levels.forEach((id) => (themeOf[id] = k)));
    for (const id of chapterLevels(c)) {
      if (!loaded[id]) {
        LV.missing.push(`levels/${c.dir}/${id}.js`);
        continue;
      }
      const lv = loaded[id] as Level;
      lv.ch = c.id;
      lv.bonus = !!c.bonus;
      if (id in themeOf) lv.theme = themeOf[id]; // numéro du thème dans le chapitre
      if (lv.manual === undefined) lv.manual = !!c.manual; // mode manuel : réglage du chapitre, sauf indication du niveau
      LV.levels.push(lv);
    }
  }
  if (LV.missing.length) console.error('Niveaux introuvables :', LV.missing.join(', '));
  for (const k of Object.keys(LV.byId)) delete LV.byId[k];
  LV.levels.forEach((lv) => (LV.byId[lv.id] = lv));
  // prérequis : ceux déclarés (requires), sinon le niveau obligatoire qui précède dans le sommaire
  let prev: string | null = null;
  for (const lv of LV.levels) {
    // défis : aucun prérequis entre eux ; ils s'ouvrent ensemble (voir LV.baseDone)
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
  // ancêtres (tous les prérequis, directs ou non) : ils déterminent les règles disponibles
  const memo: Record<string, Set<string>> = {};
  const anc = (id: string, stack: string[] = []): Set<string> => {
    if (memo[id]) return memo[id];
    if (stack.includes(id)) {
      console.error('Cycle dans les prérequis :', stack.concat(id).join(' → '));
      return new Set();
    }
    const set = new Set<string>();
    LV.byId[id].req.forEach((r) => {
      set.add(r);
      anc(r, stack.concat(id)).forEach((x) => set.add(x));
    });
    return (memo[id] = set);
  };
  LV.levels.forEach((lv) => (lv.ancestors = anc(lv.id)));
  // un défi dispose de toutes les règles du parcours de base
  const base = new Set(LV.levels.filter((l) => !l.bonus).map((l) => l.id));
  LV.levels.forEach((lv) => {
    if (lv.bonus) lv.ancestors = base;
  });
}
// ouverture des défis : quand le nombre de niveaux réussis du parcours principal (hors défis)
// atteint le seuil unlockAfter du chapitre des défis ; à défaut de seuil, quand tous les niveaux
// obligatoires sont réussis
const baseCount = (done: Set<string>): number => LV.levels.filter((l) => !l.bonus && done.has(l.id)).length;
const bonusThreshold = (): number => {
  const c = LV.chapters.find((ch) => ch.bonus);
  return c && c.unlockAfter != null ? c.unlockAfter : LV.levels.filter((l) => !l.bonus && !l.optional).length;
};
const baseDone = (done: Set<string>): boolean =>
  LV.chapters.some((c) => c.bonus && c.unlockAfter != null)
    ? baseCount(done) >= bonusThreshold()
    : LV.levels.every((l) => l.bonus || l.optional || done.has(l.id));

// Disposition du graphe des niveaux (carte des niveaux) :
// couche = longueur du plus long chemin depuis un niveau sans prérequis ;
// dans chaque couche, ordre choisi pour limiter les croisements (méthode des barycentres).
const layoutCache = new Map<string, Layout>();
/**
 * Disposition de la carte : couches (lignes) et ordre dans chaque couche (calculée une fois).
 * geometryFor(maxRow) : dimensions de la carte selon la largeur de la ligne la plus fournie
 * ({ slot, row, nodeH }, voir reduceCrossings) ; maxWidth : niveaux par ligne au plus.
 */
function layout(
  geometryFor: (maxRow: number) => MapGeometry = () => ({ slot: 122, row: 84, nodeH: 56, gap: 12 }),
  maxWidth = Infinity,
): Layout {
  const key = String(geometryFor) + maxWidth;
  if (!layoutCache.has(key)) layoutCache.set(key, computeLayout(geometryFor, maxWidth));
  return layoutCache.get(key)!;
}

function computeLayout(geometryFor: (maxRow: number) => MapGeometry, maxWidth: number): Layout {
  // les défis n'ont pas de place dans le graphe : la carte les range à part
  const levels = LV.levels.filter((l) => !l.bonus);
  const kids: Record<string, string[]> = {};
  levels.forEach((l) => l.req.forEach((r) => (kids[r] = kids[r] || []).push(l.id)));
  // hauteur = plus long chemin vers un niveau sans successeur : les longues chaînes passent en premier
  const height: Record<string, number> = {};
  const hOf = (id: string): number =>
    height[id] !== undefined ? height[id] : (height[id] = Math.max(-1, ...(kids[id] || []).map(hOf)) + 1);
  const rank: Record<string, number> = {};
  levels.forEach((l, i) => {
    hOf(l.id);
    rank[l.id] = i;
  });
  // couches remplies une à une, au plus maxWidth niveaux chacune ; un niveau n'entre dans une
  // couche que si tous ses prérequis sont dans les couches précédentes, ainsi que tous les
  // niveaux des chapitres précédents : chaque chapitre commence sous les précédents
  const chIndex = (id: string) => LV.chapters.findIndex((c) => c.id === LV.byId[id].ch);
  const layer: Record<string, number> = {},
    layers: string[][] = [];
  let left = levels.map((l) => l.id);
  while (left.length) {
    const k = layers.length;
    // un niveau d'un chapitre précédent reste à placer : attendre
    const before = (id: string) => left.some((o) => chIndex(o) < chIndex(id));
    const ready = left.filter(
      (id) => LV.byId[id].req.every((r) => layer[r] !== undefined && layer[r] < k) && !before(id),
    );
    ready.sort((a, b) => rank[a] - rank[b]);
    const row = ready.slice(0, maxWidth);
    row.forEach((id) => (layer[id] = k));
    layers.push(row);
    left = left.filter((id) => layer[id] === undefined);
  }
  const x: Record<string, number> = {};
  const place = () => layers.forEach((row) => row.forEach((id, i) => (x[id] = i - (row.length - 1) / 2)));
  place();
  const avg = (ids: string[]): number | null => (ids.length ? ids.reduce((a, id) => a + x[id], 0) / ids.length : null);
  // les niveaux dont aucun autre ne dépend (feuilles) vont de préférence sur les bords de leur
  // ligne : ceux qui penchent à gauche à gauche, les autres à droite ; le milieu reste aux
  // niveaux qui mènent plus loin, pour que le chemin principal reste au centre de la carte
  const leaf = (id: string) => !(kids[id] || []).length;
  const outside = (row: string[], key: Record<string, number>) => {
    const inner = row.filter((id) => !leaf(id)),
      leaves = row.filter(leaf);
    if (!inner.length || !leaves.length) return;
    const mid = inner.reduce((a, id) => a + key[id], 0) / inner.length;
    const toLeft = leaves.filter((id) => key[id] < mid),
      toRight = leaves.filter((id) => key[id] >= mid);
    // équilibrer les deux côtés pour garder le centre au milieu
    while (toLeft.length > toRight.length + 1) toRight.unshift(toLeft.pop()!);
    while (toRight.length > toLeft.length + 1) toLeft.push(toRight.shift()!);
    row.splice(0, row.length, ...toLeft, ...inner, ...toRight);
  };
  for (let pass = 0; pass < 8; pass++) {
    const down = pass % 2 === 0;
    const order = down ? layers.slice(1) : layers.slice(0, -1).reverse();
    order.forEach((row) => {
      const key: Record<string, number> = {};
      row.forEach((id, i) => {
        const k = avg(down ? LV.byId[id].req : kids[id] || []);
        key[id] = k === null ? x[id] : k + i * 1e-3;
      });
      row.sort((a, b) => key[a] - key[b]);
      outside(row, key);
      row.forEach((id, i) => (x[id] = i - (row.length - 1) / 2));
    });
  }
  // puis : moins de croisements entre les flèches (les lignes ne changent pas)
  const maxRow = Math.max(...layers.map((r) => r.length));
  const shift = layers.map(() => 0),
    gap = layers.map(() => -1);
  const crossings = reduceCrossings(layers, layer, levels, leaf, geometryFor(maxRow), shift, gap);
  const xs: Record<string, number> = {};
  layers.forEach((r, k) => r.forEach((id) => (xs[id] = slotX(r, r.indexOf(id), shift[k], gap[k]))));
  return { layers, x: xs, layer, kids, crossings, bonus: LV.levels.filter((l) => l.bonus).map((l) => l.id) };
}

// ---------- Croisements de flèches sur la carte ----------
// La carte (src/ui/levelmap.ts) dessine chaque flèche comme une courbe de Bézier verticale, du bas
// d'un prérequis au haut du niveau qui en dépend. On compte les croisements de ces courbes
// mêmes (approchées par des segments), et on cherche, ligne par ligne, l'ordre qui en a le moins.
const SAMPLES = 41; // segments par courbe ; impair : deux courbes entre les mêmes lignes se croisent souvent pile au milieu

/** Courbe d'une flèche (mêmes formules que la carte), en points. */
type Point = [number, number];
interface Shape {
  pts: Point[];
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  dx: number;
}
function curve(x1: number, y1: number, x2: number, y2: number): Point[] {
  const dy = Math.max(18, (y2 - y1) / 2);
  const pts: Point[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    const u = 1 - t;
    const b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    pts.push([
      b[0] * x1 + b[1] * x1 + b[2] * x2 + b[3] * x2,
      b[0] * y1 + b[1] * (y1 + dy) + b[2] * (y2 - dy) + b[3] * y2,
    ]);
  }
  return pts;
}
const side = (p: Point, q: Point, r: Point) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
const segmentsCross = (a: Point, b: Point, c: Point, d: Point) =>
  side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
/** Nombre de points où deux courbes se croisent (boîtes englobantes d'abord, pour aller vite). */
function curveCrossings(A: Shape, B: Shape): number {
  if (A.x1 < B.x0 || B.x1 < A.x0 || A.y1 < B.y0 || B.y1 < A.y0) return 0;
  let n = 0;
  for (let i = 0; i < SAMPLES; i++) {
    for (let j = 0; j < SAMPLES; j++) {
      if (segmentsCross(A.pts[i], A.pts[i + 1], B.pts[j], B.pts[j + 1])) n++;
    }
  }
  return n;
}

/**
 * Réordonne chaque ligne pour réduire les croisements de flèches ; à égalité, les niveaux sans
 * suite vont vers les bords de leur ligne, puis les flèches les plus courtes l'emportent.
 * Une ligne écartée du chemin principal (niveaux sans suite, ou niveau facultatif) peut aussi
 * se décaler (shift, en cases) et s'ouvrir d'une case vide entre deux de ses niveaux (gap : la
 * case vide suit le niveau d'indice gap ; −1 : aucune), par exemple pour laisser passer une
 * longue flèche ; shift et gap sont modifiés sur place.
 * geometry : { slot, row, nodeH } — pas horizontal, pas vertical et hauteur d'une case (px).
 */
interface Edge {
  from: string;
  to: string;
}
/** Abscisse (en cases, depuis l'axe) du i-ème niveau d'une ligne décalée de shift, avec une case vide après l'indice gap. */
function slotX(r: string[], i: number, shift: number, gap: number): number {
  const n = r.length + (gap >= 0 ? 1 : 0);
  return i + (gap >= 0 && i > gap ? 1 : 0) - (n - 1) / 2 + shift;
}
function reduceCrossings(
  layers: string[][],
  layer: Record<string, number>,
  levels: { id: string; req: string[] }[],
  leaf: (id: string) => boolean,
  geometry: MapGeometry,
  shift: number[] = layers.map(() => 0),
  gap: number[] = layers.map(() => -1),
): number {
  const { slot, row, nodeH } = geometry;
  const edges: Edge[] = levels.flatMap((l) => l.req.map((r) => ({ from: r, to: l.id })));
  const maxLen = Math.max(...layers.map((r) => r.length));
  const posX = (id: string) => {
    const k = layer[id];
    const r = layers[k];
    return slotX(r, r.indexOf(id), shift[k], gap[k]) * slot;
  };
  const shape = (e: Edge): Shape => {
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
      dx: Math.abs(x2 - x1),
    };
  };
  const shareNode = (a: Edge, b: Edge) => a.from === b.from || a.to === b.to || a.from === b.to || a.to === b.from;
  // une flèche qui saute des lignes ne doit pas passer derrière une case : compté comme un croisement
  const nodeW = slot - (geometry.gap ?? slot / 10);
  const throughNodes = (e: Edge, s: Shape) => {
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
    // à égalité : niveaux sans suite près des bords, puis flèches courtes
    let inside = 0;
    layers.forEach((r) => r.forEach((id, i) => leaf(id) && (inside += Math.min(i, r.length - 1 - i))));
    const length = shapes.reduce((a, s) => a + s.dx, 0) / slot;
    const shifted = shift.reduce((a, s) => a + Math.abs(s), 0) + gap.filter((g) => g >= 0).length * 0.3;
    return crossings * 1e6 + inside * 1e3 + shifted * 1e2 + length;
  }
  let best = cost();
  // d'abord l'ordre seul, puis l'ordre et le décalage des lignes
  for (const withShift of [false, true])
    for (let pass = 0; pass < 20; pass++) {
      let improved = false;
      if (withShift)
        layers.forEach((r, k) => {
          // décalage de la ligne entière, sans dépasser la largeur de la plus longue
          // seule une ligne écartée du chemin principal se décale : niveaux sans suite, ou niveau facultatif
          const aside = r.every(leaf) || r.some((id) => LV.byId[id]?.optional);
          if (!aside) return;
          // case vide entre deux niveaux de la ligne
          const fromGap = gap[k];
          let bestGap = fromGap;
          for (let g = -1; g < r.length - 1; g++) {
            if (g === fromGap || (g >= 0 && r.length + 1 > maxLen)) continue;
            gap[k] = g;
            const c = cost();
            if (c < best - 1e-9) {
              best = c;
              bestGap = g;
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
          // essayer chaque place de la ligne pour ce niveau, garder la meilleure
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
        // échanger deux niveaux de la ligne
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
  return Math.floor(best / 1e6); // croisements restants
}
// règles disponibles à un niveau : celles qu'il introduit et celles de tous ses ancêtres
function rulesFor(id: string): Set<string> {
  const lv = LV.byId[id],
    set = new Set(lv.rules || []);
  const ch = LV.chapters.find((c) => c.id === lv.ch);
  if (ch) ch.rules.forEach((r) => set.add(r));
  lv.ancestors.forEach((a) => (LV.byId[a].rules || []).forEach((r) => set.add(r)));
  return set;
}
// un niveau est ouvert quand tous ses prérequis sont réussis
// (un défi : quand assez de niveaux du parcours principal sont réussis, voir LV.baseDone)
const isUnlocked = (id: string, done: Set<string>): boolean =>
  LV.byId[id].bonus ? baseDone(done) : LV.byId[id].req.every((r) => done.has(r));

// dans le navigateur : charger chaque fichier par une balise <script>
// (fonctionne aussi en ouvrant index.html directement depuis le disque)
function load(): Promise<void> {
  globalND().addLevel = addLevel;
  return new Promise((resolve) => {
    if (!globalND().levelIndex) {
      console.error('levels/index.js est absent.');
      resolve();
      return;
    }
    const list = files();
    let left = list.length;
    const done = () => {
      if (--left <= 0) {
        assemble();
        resolve();
      }
    };
    if (!left) done();
    list.forEach((f) => {
      const s = document.createElement('script');
      s.src = f.src;
      s.onload = done;
      s.onerror = () => {
        console.error('Impossible de charger ' + f.src);
        done();
      };
      document.head.appendChild(s);
    });
  });
}

/** Niveaux chargés et rangés, et les fonctions qui les interrogent. */
const LV = {
  chapters: [] as Chapter[],
  levels: [] as Level[],
  byId: {} as Record<string, Level>,
  missing: [] as string[],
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
  isUnlocked,
};
export { LV };
