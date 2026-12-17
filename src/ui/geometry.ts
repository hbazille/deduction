/* =====================================================================
 * ui/geometry.ts — Coordonnées, cadres et mise en page de la zone de travail
 * ---------------------------------------------------------------------
 * Le « monde » est le plan des boîtes (coordonnées des boîtes, en pixels,
 * avant zoom). Les tailles des boîtes sont lues dans le DOM après rendu :
 * plusieurs fonctions ici supposent donc que ui.canvas.render() vient
 * d'être appelé.
 * ===================================================================== */
import { ui } from './context.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import { config } from '../config.ts';
import type { Box } from '../graph.ts';
import type { Point, Rect } from './context.ts';

const S = ui.state;
const { dom } = ui;
const t = I.t;

// ---------- Coordonnées ----------
/** Point de l'écran → coordonnées du monde. */
function toWorld(cx: number, cy: number): Point {
  const r = dom.world.getBoundingClientRect();
  return { x: (cx - r.left) / S.zoom, y: (cy - r.top) / S.zoom };
}
/** Rectangle d'un élément, en coordonnées du monde. */
function worldRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  const a = toWorld(r.left, r.top);
  return { x: a.x, y: a.y, w: r.width / S.zoom, h: r.height / S.zoom };
}
const boxEl = (id: string) => dom.boxes.querySelector<HTMLElement>(`.box[data-box="${id}"]`);
const regionEl = (rid: string) => dom.boxes.querySelector<HTMLElement>(`.region[data-region="${rid}"]`);
/** Centre du point de raccordement d'un port, en coordonnées du monde. */
function portPos(box: string, port: string): Point | null {
  const el = dom.boxes.querySelector(`.port[data-box="${box}"][data-port="${port}"] .dot`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return toWorld(r.left + r.width / 2, r.top + r.height / 2);
}
const isFrame = (b: Box) => {
  const r = RU.R[b.rule];
  return !!(r && r.regions.length);
};
const regionCount = (b: Box) => (RU.R[b.rule] && RU.R[b.rule].regions.length) || 1;

// ---------- Cadres : qui contient quoi ----------
/** Zone de cadre (« b3:0 ») la plus intérieure qui contient le point, hors des boîtes exclues. */
function regionAt(px: number, py: number, exclude: Set<string>): string | null {
  let best: string | null = null;
  let bestDepth = -1;
  dom.boxes.querySelectorAll<HTMLElement>('.region').forEach((el) => {
    const rid = el.dataset.region!;
    const owner = rid.split(':')[0];
    if (exclude.has(owner)) return;
    const r = worldRect(el);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
      const d = S.graph.depth(owner);
      if (d > bestDepth) {
        best = rid;
        bestDepth = d;
      }
    }
  });
  return best;
}
/** Range une boîte dans le cadre où se trouve son coin supérieur gauche. */
function reparent(id: string): void {
  const g = S.graph;
  const b = g.boxes[id];
  if (ui.isFixedBox(b)) {
    b.parent = null;
    return;
  }
  b.parent = regionAt(b.x + 14, b.y + 12, new Set([id, ...g.descendants(id)]));
}
/** Après le redimensionnement d'un cadre : les boîtes sorties du cadre remontent d'un niveau. */
function refit(frameId: string): void {
  const g = S.graph;
  const f = g.boxes[frameId];
  for (const id of g.order) {
    const b = g.boxes[id];
    if (!b.parent || b.parent.split(':')[0] !== frameId) continue;
    const el = regionEl(b.parent);
    const r = el && worldRect(el);
    const out = !r || b.x + 14 < r.x || b.x + 14 > r.x + r.w || b.y + 12 < r.y || b.y + 12 > r.y + r.h;
    if (out) b.parent = f.parent;
  }
}

/** Zone (0, 1…) du cadre frameId où se trouve la boîte id, directement ou non ; -1 si hors du cadre. */
function regionIndex(frameId: string, id: string): number {
  const g = S.graph;
  let reg = g.boxes[id].parent;
  while (reg) {
    const [owner, k] = reg.split(':');
    if (owner === frameId) return Number(k);
    reg = g.boxes[owner].parent;
  }
  return -1;
}
/**
 * Les zones d'un cadre se partagent sa largeur à parts égales : quand le cadre s'élargit,
 * les zones suivantes se décalent vers la droite. Le contenu de la zone k (boîtes imbriquées
 * comprises) se décale de k·dw, dw étant la largeur gagnée par chaque zone : il garde ainsi
 * sa place dans sa zone, au lieu de déborder sur la voisine.
 */
function shiftRegions(frameId: string, dw: number): void {
  const g = S.graph;
  for (const c of g.descendants(frameId)) {
    const k = regionIndex(frameId, c);
    if (k > 0) g.boxes[c].x += Math.round(k * dw);
  }
}

// ---------- Ajustement des tailles ----------
/**
 * Une boîte de largeur fixée (cadre, boîte redimensionnée) s'élargit si une rangée de ports
 * (formules et libellés) ne tient plus : la boîte est toujours plus large que ses formules.
 */
function fitWidths(): boolean {
  let grew = false;
  dom.boxes.querySelectorAll<HTMLElement>('.box').forEach((el) => {
    const b = S.graph.boxes[el.dataset.box!];
    if (!b || !b.w) return;
    let diff = 0;
    el.querySelectorAll<HTMLElement>('.ports, .rtop, .rbot').forEach((row) => {
      if (row.closest('.box') !== el) return; // rangée d'un cadre imbriqué
      const cs = getComputedStyle(row);
      const kids = ([...row.children] as HTMLElement[]).filter((c) => c.offsetWidth);
      if (!kids.length) return;
      const gap = parseFloat(cs.columnGap) || 0;
      // largeur réelle de chaque élément : une case de formule comprimée déborde (scrollWidth)
      const widthOf = (c: HTMLElement) =>
        Math.max(c.offsetWidth, c.scrollWidth, ...[...c.children].map((x) => x.scrollWidth));
      const need = kids.reduce((sum, c) => sum + widthOf(c), 0) + gap * (kids.length - 1);
      const avail = row.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      diff = Math.max(diff, need - avail);
    });
    if (diff > 0.5) {
      const add = Math.ceil(diff + 4); // par zone
      b.w = b.w! + add * regionCount(b);
      shiftRegions(b.id, add);
      grew = true;
    }
  });
  return grew;
}

/** Les cadres s'agrandissent pour contenir les boîtes posées à l'intérieur. Renvoie true si une taille a changé. */
function autoFit(): boolean {
  const g = S.graph;
  let grew = fitWidths();
  const frames = g.order.filter((id) => isFrame(g.boxes[id])).sort((a, b) => g.depth(b) - g.depth(a));
  for (const id of frames) {
    const f = g.boxes[id];
    const n = RU.R[f.rule].regions.length;
    let dw = 0;
    let dh = 0;
    let dl = 0;
    let dt = 0;
    for (let k = 0; k < n; k++) {
      const rel = regionEl(`${id}:${k}`);
      if (!rel) continue;
      const r = worldRect(rel);
      g.descendants(id).forEach((c) => {
        // la boîte est-elle (directement ou non) dans la zone k de ce cadre ?
        let reg: string | null | undefined = g.boxes[c].parent;
        while (reg && reg.split(':')[0] !== id) reg = g.boxes[reg.split(':')[0]].parent;
        if (reg !== `${id}:${k}`) return;
        const el = boxEl(c);
        if (!el) return;
        const cr = worldRect(el);
        cr.y -= 28; // ports à cheval sur les bords haut et bas
        cr.h += 56;
        dw = Math.max(dw, cr.x + cr.w + 14 - (r.x + r.w));
        dh = Math.max(dh, cr.y + cr.h + 50 - (r.y + r.h)); // place pour l'entrée du bas et son libellé
        dl = Math.max(dl, r.x + 8 - cr.x);
        dt = Math.max(dt, r.y + 30 - cr.y);
      });
    }
    if (dw > 0 || dh > 0) {
      const add = Math.ceil(Math.max(0, dw)); // par zone
      f.w = (f.w ?? 0) + add * n;
      f.h = (f.h ?? 0) + Math.ceil(Math.max(0, dh));
      shiftRegions(id, add);
      grew = true;
    }
    // vers la gauche et vers le haut : le contenu de la première zone garde sa place,
    // celui des suivantes suit sa zone (chaque zone gagne dl de largeur)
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

/** La formule à montrer se décale sous un cadre qui la recouvrirait. Renvoie true si elle a bougé. */
function clearGoal(): boolean {
  const g = S.graph;
  const goal = g.boxes[g.goalId];
  const ge = boxEl(goal.id);
  if (!ge) return false;
  const gr = worldRect(ge);
  let bottom: number | null = null;
  g.order.forEach((id) => {
    const b = g.boxes[id];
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

// ---------- Cadrage de la vue ----------
/** Étendue des boîtes affichées, en coordonnées du monde (marges verticales comprises). */
function extent(): { x1: number; y1: number; x2: number; y2: number } | null {
  const els = [...dom.boxes.querySelectorAll('.box')];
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
/** Choisit le zoom qui fait tenir la proportion « fit » (jamais au-delà de 100 %). */
function zoomToFit(fit: number): void {
  S.zoom = Math.max(config.zoom.minAutoFit, Math.floor(Math.min(1, fit) * 10) / 10);
  ui.$('#zLbl').textContent = Math.round(S.zoom * 100) + '%';
}
const shiftAll = (dx: number, dy: number) =>
  S.graph.order.forEach((id) => {
    S.graph.boxes[id].x += dx;
    S.graph.boxes[id].y += dy;
  });

/**
 * Au début d'un niveau, d'après les largeurs réelles des boîtes (une longue formule élargit
 * sa boîte) : les hypothèses côte à côte sans se chevaucher, et la formule à montrer centrée
 * sous elles. Met aussi à jour la page, pour que les mesures qui suivent soient justes.
 */
function alignStart(): void {
  const g = S.graph;
  const GAP = 40;
  const place = (b: Box, x: number) => {
    b.x = Math.round(x);
    const el = boxEl(b.id);
    if (el) el.style.left = b.x + 'px';
  };
  const width = (b: Box) => boxEl(b.id)?.offsetWidth ?? 0;
  const prem = g.order.map((id) => g.boxes[id]).filter((b) => b.rule === 'prem');
  for (let i = 1; i < prem.length; i++) {
    const minX = prem[i - 1].x + width(prem[i - 1]) + GAP;
    if (prem[i].x < minX) place(prem[i], minX);
  }
  if (!prem.length) return;
  const left = Math.min(...prem.map((b) => b.x));
  const right = Math.max(...prem.map((b) => b.x + width(b)));
  const goal = g.boxes[g.goalId];
  // peut sortir à gauche pour l'instant : le centrage qui suit décale tout l'ensemble
  place(goal, (left + right) / 2 - width(goal) / 2);
}

/**
 * Au début d'un niveau : centre horizontalement les boîtes de départ (le haut reste en haut).
 * Sans hypothèse, « À montrer » descend (on construit la preuve au-dessus), sans sortir de la vue.
 */
function centerLayout(): boolean {
  alignStart();
  const e = extent();
  if (!e) return false;
  const { canvas } = dom;
  zoomToFit((canvas.clientWidth - 40) / (e.x2 - e.x1));
  const vw = canvas.clientWidth / S.zoom;
  const vh = canvas.clientHeight / S.zoom;
  const dx = Math.round(Math.max(20, (vw - (e.x2 - e.x1)) / 2) - e.x1);
  let dy = Math.round(30 - e.y1);
  const g = S.graph;
  const goalEl = boxEl(g.goalId);
  if (goalEl && !g.order.some((id) => g.boxes[id].rule === 'prem')) {
    const gr = worldRect(goalEl);
    const target = Math.max(30 + (gr.y - e.y1), Math.min(vh - gr.h - 70, 430));
    dy = Math.round(target - gr.y);
  }
  shiftAll(dx, dy);
  return true;
}

/** « Recentrer » : remet toute la preuve dans la zone visible (dézoome si elle est trop grande). */
function recenter(): void {
  const e = extent();
  if (!e) return;
  const { canvas } = dom;
  zoomToFit(Math.min((canvas.clientWidth - 40) / (e.x2 - e.x1), (canvas.clientHeight - 40) / (e.y2 - e.y1)));
  const vw = canvas.clientWidth / S.zoom;
  const vh = canvas.clientHeight / S.zoom;
  shiftAll(
    Math.round(Math.max(20, (vw - (e.x2 - e.x1)) / 2) - e.x1),
    Math.round(Math.max(20, (vh - (e.y2 - e.y1)) / 2) - e.y1),
  );
  canvas.scrollTo(0, 0);
  ui.canvas.render();
}

/**
 * « Entrée à justifier » : amène à l'écran la prochaine entrée non reliée (de haut en bas, puis de
 * gauche à droite), sélectionne sa boîte et fait clignoter l'entrée. Un nouveau clic passe à la
 * suivante.
 */
function seekUnlinked(): void {
  const portEl = (m: { box: string; port: string }) =>
    dom.boxes.querySelector<HTMLElement>(`.port[data-box="${m.box}"][data-port="${m.port}"]`);
  const list = S.graph
    .unlinkedInputs()
    .map((m) => ({ ...m, key: m.box + '/' + m.port, el: portEl(m) }))
    .flatMap((m) => (m.el ? [{ ...m, r: worldRect(m.el) }] : []))
    .sort((a, b) => a.r.y - b.r.y || a.r.x - b.r.x);
  if (!list.length) {
    ui.toast(t('allLinked'));
    return;
  }
  const last = list.findIndex((m) => m.key === S.seekKey);
  const k = (last + 1) % list.length;
  const m = list[k];
  S.seekKey = m.key;
  ui.selectBoxes(new Set([m.box]));
  ui.canvas.render();
  ui.panels.renderInfo();
  const el = portEl(m);
  if (!el) return;
  el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  el.classList.add('seek');
  setTimeout(() => el.classList.remove('seek'), 1600);
  ui.toast(t('unlinkedAt', { i: k + 1, n: list.length }));
}

function setZoom(z: number): void {
  const { min, max } = config.zoom;
  S.zoom = Math.min(max, Math.max(min, Math.round(z * 10) / 10));
  ui.$('#zLbl').textContent = Math.round(S.zoom * 100) + '%';
  ui.canvas.render();
}

export {
  seekUnlinked,
  toWorld,
  worldRect,
  boxEl,
  portPos,
  isFrame,
  reparent,
  refit,
  regionIndex,
  autoFit,
  clearGoal,
  centerLayout,
  recenter,
  setZoom,
};
