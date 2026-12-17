/* =====================================================================
 * ui/input.ts — Souris, doigt et clavier
 * ---------------------------------------------------------------------
 * Un geste commence au pointerdown (S.drag = { mode, … }), ne devient un
 * glisser qu'au-delà de quelques pixels (startDrag), et se conclut au
 * pointerup (endDrag). Sans glisser, c'est un clic. Modes :
 *   wire    tirer un fil depuis un port (clic : saisir sa formule)
 *   box     déplacer la sélection (clic : sélectionner)
 *   resize  redimensionner une boîte par un bord ou un coin
 *   marquee rectangle de sélection sur le fond
 *   pal     poser une règle de la palette (clic : au centre de la vue)
 *   pan     faire défiler la vue (bouton du milieu, doigt, ou Alt)
 * ===================================================================== */
import { ui } from './context.ts';
import * as RU from '../rules.ts';
import { Graph, isInput } from '../graph.ts';
import { config } from '../config.ts';
import type { Endpoint, GraphData } from '../graph.ts';
import type { Point, Rect } from './context.ts';

// ---------- Gestes ----------
interface DragBase {
  x0: number;
  y0: number;
  started?: boolean;
  /** la zone a défilé d'elle-même (défilement automatique), pas par une barre de défilement */
  ownScroll?: boolean;
}
interface WireDrag extends DragBase {
  mode: 'wire';
  start: Endpoint;
  snap?: GraphData;
  unplugged?: boolean;
  src?: Endpoint;
  fromInput?: boolean;
  anchor?: Point;
}
interface BoxDrag extends DragBase {
  mode: 'box';
  id: string;
  snap: GraphData;
  add: boolean;
  /** clic sur une étiquette : la formule à saisir */
  pin?: Endpoint;
  ids?: string[];
  start?: Map<string, Point>;
  minX?: number;
  minY?: number;
}
interface ResizeDrag extends DragBase {
  mode: 'resize';
  dir: string;
  id: string;
  bx: number;
  by: number;
  w0: number;
  h0: number;
  snap: GraphData;
  minW?: number;
  minH?: number;
  /** contenu d'un cadre, qui doit rester dedans (en hauteur) */
  kids?: { y1: number; y2: number };
  /** cadre : largeur minimale pour que chaque zone garde son contenu */
  needW?: number;
  /** cadre : boîtes intérieures, leur zone et leur position de départ (elles suivent leur zone) */
  inner?: { id: string; k: number; x: number }[];
}
interface MarqueeDrag extends DragBase {
  mode: 'marquee';
  w0: Point;
  add: boolean;
  rect?: Rect;
}
interface PalDrag extends DragBase {
  mode: 'pal';
  rule: string;
  el: HTMLElement;
  ghost?: HTMLElement;
}
interface PanDrag extends DragBase {
  mode: 'pan';
  sx: number;
  sy: number;
}
export type Drag = WireDrag | BoxDrag | ResizeDrag | MarqueeDrag | PalDrag | PanDrag;

/** Élément le plus proche (lui-même ou un ancêtre) qui correspond au sélecteur. */
const up = (el: EventTarget | null, selector: string): HTMLElement | null =>
  el instanceof Element ? (el.closest(selector) as HTMLElement | null) : null;

const S = ui.state;
const { dom } = ui;
const DRAG_THRESHOLD = 5; // pixels avant qu'un clic devienne un glisser
const SCROLLBAR_BAND = 16; // largeur où peut se trouver une barre de défilement superposée (macOS…)

const geo = () => ui.geometry;
const addKey = (e: MouseEvent) => e.shiftKey || e.ctrlKey || e.metaKey; // ajouter à la sélection

/** Premier élément sous le pointeur qui correspond au sélecteur (même recouvert par un fil). */
function pickAt(x: number, y: number, selector: string): HTMLElement | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const m = up(el, selector);
    if (m) return m;
  }
  return null;
}

/**
 * Le pointeur est-il sur une barre de défilement de la zone de travail ? Barres classiques :
 * hors de la zone cliente ; barres superposées : bande le long du bord, si la zone défile.
 */
function onScrollbar(e: MouseEvent): boolean {
  const c = dom.canvas;
  const r = c.getBoundingClientRect();
  const x = e.clientX - r.left - c.clientLeft;
  const y = e.clientY - r.top - c.clientTop;
  if (x >= c.clientWidth || y >= c.clientHeight) return true;
  if (c.scrollWidth > c.clientWidth && y >= c.clientHeight - SCROLLBAR_BAND) return true;
  return c.scrollHeight > c.clientHeight && x >= c.clientWidth - SCROLLBAR_BAND;
}

/** Défilement automatique quand on approche du bord en glissant. */
function autoScroll(e: MouseEvent): void {
  const c = dom.canvas;
  const r = c.getBoundingClientRect();
  const x0 = c.scrollLeft;
  const y0 = c.scrollTop;
  if (e.clientX > r.right - 30) c.scrollLeft += 14;
  else if (e.clientX < r.left + 30 && e.clientX > r.left - 40) c.scrollLeft -= 14;
  if (e.clientY > r.bottom - 30) c.scrollTop += 14;
  else if (e.clientY < r.top + 30 && e.clientY > r.top - 40) c.scrollTop -= 14;
  if (S.drag && (c.scrollLeft !== x0 || c.scrollTop !== y0)) S.drag.ownScroll = true;
}

const startPan = (e: MouseEvent): PanDrag => ({
  mode: 'pan',
  sx: dom.canvas.scrollLeft,
  sy: dom.canvas.scrollTop,
  x0: e.clientX,
  y0: e.clientY,
});

// ---------- Début d'un geste ----------
function onPointerDown(e: PointerEvent): void {
  ui.overlays.hideMenu(e);
  if (e.button > 1 || ui.overlays.isModalOpen()) return;
  const tg = e.target;
  if (e.button === 1) {
    if (up(tg, '#canvas')) {
      e.preventDefault();
      S.drag = startPan(e);
    }
    return;
  }
  if (up(tg, 'button')) return;
  const pal = up(tg, '.pal-block');
  if (pal) {
    e.preventDefault();
    ui.overlays.hideTip();
    S.drag = { mode: 'pal', rule: pal.dataset.rule!, el: pal, x0: e.clientX, y0: e.clientY };
    return;
  }
  if (!up(tg, '#canvas')) return;
  // barre de défilement : on laisse faire le navigateur, sans toucher à la boîte située dessous
  if (onScrollbar(e)) return;

  // un port ou une poignée sous le pointeur passe avant un fil qui le recouvre
  const stack = document.elementsFromPoint(e.clientX, e.clientY);
  const pick = (selector: string): HTMLElement | null => {
    for (const el of stack) {
      const m = up(el, selector);
      if (m) return m;
    }
    return null;
  };
  const base = { x0: e.clientX, y0: e.clientY };
  const dot = pick('#boxes .port .dot');
  if (dot) {
    const port = up(dot, '.port')!;
    e.preventDefault();
    S.drag = { ...base, mode: 'wire', start: { box: port.dataset.box!, port: port.dataset.port! } };
    return;
  }
  const label = pick('#boxes .port');
  if (label) {
    e.preventDefault();
    const pin = { box: label.dataset.box!, port: label.dataset.port! };
    S.drag = { ...base, mode: 'box', id: pin.box, snap: ui.editing.snapshot(), add: addKey(e), pin };
    return;
  }
  // sous les fils, le premier élément rencontré décide : poignée ou boîte
  let wire: HTMLElement | null = null;
  let grip: HTMLElement | null = null;
  let box: HTMLElement | null = null;
  for (const el of stack) {
    if (up(el, '[data-wire]')) {
      wire = wire || up(el, '[data-wire]');
      continue;
    }
    if (el instanceof HTMLElement && el.matches('[data-resize]')) {
      grip = el;
      break;
    }
    if (up(el, '#boxes .box')) {
      box = up(el, '#boxes .box');
      break;
    }
    if (up(el, '#canvas')) break;
  }
  if (grip) {
    e.preventDefault();
    const b = S.graph.boxes[grip.dataset.resize!];
    const el = up(grip, '.box')!;
    S.drag = {
      ...base,
      mode: 'resize',
      dir: grip.dataset.dir!,
      id: b.id,
      bx: b.x,
      by: b.y,
      w0: b.w || el.offsetWidth,
      h0: b.h || el.offsetHeight,
      snap: ui.editing.snapshot(),
    };
    return;
  }
  if (wire) {
    S.sel = { kind: 'wire', id: wire.dataset.wire! };
    ui.canvas.render();
    return;
  }
  if (box) {
    e.preventDefault();
    S.drag = { ...base, mode: 'box', id: box.dataset.box!, snap: ui.editing.snapshot(), add: addKey(e) };
    return;
  }
  e.preventDefault();
  // fond : rectangle de sélection (souris), défilement (doigt ou Alt)
  if (e.pointerType === 'touch' || e.altKey) S.drag = startPan(e);
  else S.drag = { ...base, mode: 'marquee', w0: geo().toWorld(e.clientX, e.clientY), add: addKey(e) };
}

// ---------- Le geste devient un glisser ----------
function startDrag(d: Drag): void {
  ui.overlays.hideTip();
  if (d.mode === 'wire') startWire(d);
  else if (d.mode === 'pal') {
    d.ghost = d.el.cloneNode(true) as HTMLElement;
    d.ghost.classList.add('ghost');
    document.body.appendChild(d.ghost);
    document.body.classList.add('dragging');
    S.focusRule = d.rule;
    ui.panels.renderInfo();
    ui.panels.renderPaletteActive();
  } else if (d.mode === 'box') startMove(d);
  else if (d.mode === 'resize') startResize(d);
}

function startWire(d: WireDrag): void {
  d.snap = ui.editing.snapshot();
  let src = d.start;
  // tirer depuis une entrée déjà reliée : on débranche le fil et on le tient par son autre bout
  if (isInput(src.port)) {
    const w = S.graph.wireInto(src.box, src.port);
    if (w) {
      S.graph.disconnect(w.id);
      d.unplugged = true;
      src = w.from;
      ui.canvas.render();
    }
  }
  d.src = src;
  d.fromInput = isInput(src.port);
  d.anchor = geo().portPos(src.box, src.port) ?? undefined;
  document.body.classList.add('wiring');
  // ports où le fil peut aboutir (une hypothèse de cadre peut aller vers une entrée du même cadre)
  dom.boxes.querySelectorAll<HTMLElement>('.port').forEach((p) => {
    if (isInput(p.dataset.port!) === d.fromInput) return;
    if (p.dataset.box !== src.box || /^r\d/.test(p.dataset.port + src.port)) p.classList.add('target');
  });
}

function startMove(d: BoxDrag): void {
  const g = S.graph;
  document.body.classList.add('dragging');
  // on déplace la sélection si la boîte en fait partie, sinon la boîte seule
  if (!ui.isSelBox(d.id)) ui.selectBoxes(new Set(d.add ? [...ui.selBoxes(), d.id] : [d.id]));
  d.ids = [...ui.selBoxes()];
  const moved = new Set<string>();
  d.ids.forEach((id) => {
    moved.add(id);
    g.descendants(id).forEach((c) => moved.add(c));
  });
  d.start = new Map([...moved].map((id) => [id, { x: g.boxes[id].x, y: g.boxes[id].y }]));
  const starts = [...d.start.values()];
  d.minX = Math.min(...starts.map((p) => p.x));
  d.minY = Math.min(...starts.map((p) => p.y));
  dom.boxes
    .querySelectorAll<HTMLElement>('.box')
    .forEach((el) => el.classList.toggle('sel', ui.isSelBox(el.dataset.box!)));
}

function startResize(d: ResizeDrag): void {
  const g = S.graph;
  const rule = RU.R[g.boxes[d.id].rule];
  if (!rule || !rule.regions.length) {
    // boîte simple : pas plus petite que son contenu
    const el = geo().boxEl(d.id);
    if (!el) return;
    const { width, height } = el.style;
    el.style.width = '';
    el.style.height = '';
    d.minW = el.offsetWidth;
    d.minH = el.offsetHeight;
    Object.assign(el.style, { width, height });
    return;
  }
  // cadre : taille minimale, et les boîtes intérieures doivent rester dedans
  d.minW = 160 * rule.regions.length;
  d.minH = 140;
  const inside = g.descendants(d.id);
  if (!inside.length) return;
  // les zones se partagent la largeur : le contenu de chaque zone suit sa zone,
  // et le cadre ne peut rétrécir au point qu'une zone ne contienne plus le sien
  const n = rule.regions.length;
  const zone = d.w0 / n;
  const k = { y1: Infinity, y2: -Infinity };
  let need = 0;
  d.inner = [];
  inside.forEach((id) => {
    const zk = geo().regionIndex(d.id, id);
    d.inner!.push({ id, k: zk, x: g.boxes[id].x });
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

// ---------- Pendant le glisser ----------
function onPointerMove(e: PointerEvent): void {
  const d = S.drag;
  if (!d) return;
  if (!d.started) {
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_THRESHOLD) return;
    d.started = true;
    startDrag(d);
  }
  const dx = (e.clientX - d.x0) / S.zoom;
  const dy = (e.clientY - d.y0) / S.zoom;
  if (d.mode === 'box') moveBoxes(d, dx, dy);
  else if (d.mode === 'marquee') drawMarquee(d, e);
  else if (d.mode === 'resize') resizeBox(d, dx, dy);
  else if (d.mode === 'wire') drawWire(d, e);
  else if (d.mode === 'pal') Object.assign(d.ghost!.style, { left: e.clientX + 'px', top: e.clientY + 'px' });
  else if (d.mode === 'pan') {
    dom.canvas.scrollLeft = d.sx - (e.clientX - d.x0);
    dom.canvas.scrollTop = d.sy - (e.clientY - d.y0);
  }
  if (d.mode !== 'pan') autoScroll(e);
}

function moveBoxes(d: BoxDrag, dx: number, dy: number): void {
  // toutes les boîtes déplacées gardent leurs positions relatives, sans sortir du monde
  const mx = Math.max(Math.round(dx), -d.minX!);
  const my = Math.max(Math.round(dy), -d.minY!);
  for (const [id, p0] of d.start!) {
    const b = S.graph.boxes[id];
    b.x = p0.x + mx;
    b.y = p0.y + my;
    const el = geo().boxEl(id);
    if (el) Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px' });
  }
  ui.canvas.renderWires();
}

function drawMarquee(d: MarqueeDrag, e: MouseEvent): void {
  const a = d.w0;
  const b = geo().toWorld(e.clientX, e.clientY);
  d.rect = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  dom.marquee.hidden = false;
  const r = d.rect;
  Object.assign(dom.marquee.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
}

function resizeBox(d: ResizeDrag, dx: number, dy: number): void {
  const b = S.graph.boxes[d.id];
  const k = d.kids; // contenu d'un cadre, qui doit rester dedans
  const minW = d.minW ?? 0,
    minH = d.minH ?? 0;
  const needW = Math.max(minW, d.needW ?? 0);
  let { bx: x, by: y, w0: w, h0: h } = d;
  if (d.dir.includes('e')) w = Math.max(needW, Math.round(d.w0 + dx));
  if (d.dir.includes('s')) {
    h = Math.max(minH, Math.round(d.h0 + dy));
    if (k) h = Math.max(h, k.y2 - y);
  }
  if (d.dir.includes('w')) {
    x = Math.max(0, Math.min(Math.round(d.bx + dx), d.bx + d.w0 - needW));
    w = d.bx + d.w0 - x;
  }
  if (d.dir.includes('n')) {
    y = Math.max(0, Math.min(Math.round(d.by + dy), d.by + d.h0 - minH));
    if (k) y = Math.min(y, k.y1);
    h = d.by + d.h0 - y;
  }
  Object.assign(b, { x, y, w, h });
  Object.assign(geo().boxEl(d.id)?.style ?? {}, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  // le contenu de la zone k suit le bord gauche de sa zone
  if (d.inner) {
    const n = RU.R[b.rule].regions.length;
    for (const c of d.inner) {
      const cx = Math.round(c.x + (x - d.bx) + (c.k * (w - d.w0)) / n);
      S.graph.boxes[c.id].x = cx;
      const el = geo().boxEl(c.id);
      if (el) el.style.left = cx + 'px';
    }
  }
  ui.canvas.renderWires();
}

function drawWire(d: WireDrag, e: MouseEvent): void {
  const p = geo().toWorld(e.clientX, e.clientY);
  const anchor = d.anchor!;
  S.tempWire = d.fromInput ? { a: p, b: anchor } : { a: anchor, b: p };
  const target = pickAt(e.clientX, e.clientY, '.port.target');
  dom.boxes.querySelectorAll('.port.hover').forEach((x) => x !== target && x.classList.remove('hover'));
  if (target) target.classList.add('hover');
  ui.canvas.renderWires();
}

// ---------- Fin du geste ----------
function endDrag(e: MouseEvent | KeyboardEvent, cancelled: boolean): void {
  const d = S.drag;
  if (!d) return;
  S.drag = null;
  document.body.classList.remove('dragging', 'wiring');
  if (d.mode === 'wire') endWire(d, e as MouseEvent, cancelled);
  else if (d.mode === 'box') endMove(d, cancelled);
  else if (d.mode === 'marquee') endMarquee(d);
  else if (d.mode === 'resize') {
    if (!d.started) return;
    if (geo().isFrame(S.graph.boxes[d.id])) geo().refit(d.id);
    ui.editing.pushHistory(d.snap);
    ui.main.changed();
  } else if (d.mode === 'pal') endPalette(d, e as MouseEvent, cancelled);
  else if (d.mode === 'pan' && !d.started) clearSelection();
}

function clearSelection(): void {
  if (!S.sel) return;
  S.sel = null;
  ui.canvas.render();
}

function endWire(d: WireDrag, e: MouseEvent, cancelled: boolean): void {
  S.tempWire = null;
  if (!d.started) {
    if (!cancelled) ui.editing.openPin(d.start.box, d.start.port);
    return;
  }
  const p = cancelled ? null : pickAt(e.clientX, e.clientY, '#boxes .port');
  const src = d.src!,
    snap = d.snap!;
  if (p && !(p.dataset.box === src.box && p.dataset.port === src.port)) {
    const r = S.graph.connect(src, { box: p.dataset.box!, port: p.dataset.port! });
    if (r.ok) {
      ui.editing.pushHistory(snap);
      S.sel = null;
    } else {
      S.graph = Graph.fromJSON(snap); // remet un éventuel fil débranché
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

function endMove(d: BoxDrag, cancelled: boolean): void {
  if (!d.started) {
    // clic sur une étiquette : saisir sa formule
    if (d.pin && !d.add) {
      if (!cancelled) ui.editing.openPin(d.pin.box, d.pin.port);
      return;
    }
    // clic : sélectionner ; Maj / Ctrl + clic : ajouter ou retirer de la sélection
    const ids = new Set<string>(d.add ? ui.selBoxes() : []);
    if (d.add && ids.has(d.id)) ids.delete(d.id);
    else ids.add(d.id);
    ui.selectBoxes(ids);
    ui.canvas.render();
    return;
  }
  // chaque boîte déplacée dont le cadre n'est pas lui-même déplacé change éventuellement de cadre
  const g = S.graph;
  const ids = d.ids!;
  ids.filter((id) => !ids.some((o) => o !== id && g.descendants(o).includes(id))).forEach(geo().reparent);
  ui.editing.pushHistory(d.snap);
  ui.main.changed();
}

function endMarquee(d: MarqueeDrag): void {
  dom.marquee.hidden = true;
  if (!d.started || !d.rect) {
    clearSelection();
    return;
  }
  const r = d.rect;
  const ids = new Set<string>(d.add ? ui.selBoxes() : []);
  dom.boxes.querySelectorAll<HTMLElement>('.box').forEach((el) => {
    const b = geo().worldRect(el);
    if (b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h) ids.add(el.dataset.box!);
  });
  ui.selectBoxes(ids);
  ui.canvas.render();
}

function endPalette(d: PalDrag, e: MouseEvent, cancelled: boolean): void {
  S.focusRule = d.rule;
  ui.panels.renderInfo();
  ui.panels.renderPaletteActive();
  const c = dom.canvas.getBoundingClientRect();
  let pos: Point | null = null;
  if (!d.started) {
    // clic (ou Entrée) : au centre de la vue
    pos = geo().toWorld(c.left + dom.canvas.clientWidth / 2 - 60, c.top + dom.canvas.clientHeight / 2 - 40);
  } else {
    d.ghost?.remove();
    const inside = e.clientX > c.left && e.clientX < c.right && e.clientY > c.top && e.clientY < c.bottom;
    if (!cancelled && inside) pos = geo().toWorld(e.clientX - 20, e.clientY - 14);
  }
  if (!pos) return;
  const at = pos;
  ui.editing.commit(() => {
    const b = S.graph.addBox(d.rule, Math.max(0, Math.round(at.x)), Math.max(0, Math.round(at.y)));
    ui.canvas.render(); // pour mesurer les cadres
    geo().reparent(b.id);
    ui.selectBoxes(new Set([b.id]));
    return { ok: true };
  });
}

/**
 * Si la zone défile pendant un rectangle de sélection sans que ce soit le défilement
 * automatique, c'est qu'on manipule une barre de défilement : on abandonne le rectangle.
 */
function onCanvasScroll(): void {
  const d = S.drag;
  if (!d || d.mode !== 'marquee') return;
  if (d.ownScroll) {
    d.ownScroll = false;
    return;
  }
  S.drag = null;
  dom.marquee.hidden = true;
  document.body.classList.remove('dragging', 'wiring');
}

// ---------- Clics ----------
function onClick(e: MouseEvent): void {
  const del = up(e.target, '[data-del]');
  if (del) {
    ui.editing.deleteBox(del.dataset.del!);
    return;
  }
  const act = up(e.target, '[data-act]');
  if (act) {
    ui.overlays.hideMenu();
    const a = act.dataset.act;
    if (a === 'back') ui.editing.restack(false);
    else if (a === 'front') ui.editing.restack(true);
    else if (a === 'del') ui.editing.deleteSelection();
    return;
  }
  if (e.target === dom.wireX && S.sel && S.sel.kind === 'wire') {
    ui.editing.deleteWire(S.sel.id);
    return;
  }
  if (up(e.target, '[data-close]') || e.target === dom.modal) {
    ui.overlays.closeModal();
    return;
  }
  const lang = up(e.target, '[data-lang]');
  if (lang) ui.main.setLanguage(lang.dataset.lang!);
}

function onContextMenu(e: MouseEvent): void {
  const box = up(e.target, '#boxes .box');
  if (!box) return;
  e.preventDefault();
  const id = box.dataset.box!;
  if (!ui.isSelBox(id)) {
    ui.selectBoxes(new Set([id]));
    ui.canvas.render();
  }
  ui.overlays.showMenu(e);
}

// ---------- Palette : description au survol ----------
function onPointerOver(e: PointerEvent): void {
  if (S.drag) return;
  const block = up(e.target, '.pal-block');
  if (block && e.pointerType === 'mouse') {
    if (block.dataset.rule !== S.focusRule) {
      S.focusRule = block.dataset.rule!;
      ui.panels.renderInfo();
      ui.panels.renderPaletteActive();
    }
    ui.overlays.scheduleRuleTip(block);
  } else if (ui.overlays.tipPending()) ui.overlays.hideTip();
}
function onFocusIn(e: FocusEvent): void {
  const block = up(e.target, '.pal-block');
  if (block) ui.overlays.showRuleTip(block);
  else ui.overlays.hideTip();
}

// ---------- Clavier ----------
function onKeyDown(e: KeyboardEvent): void {
  const ov = ui.overlays;
  const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName ?? '');
  if (e.key === 'Escape' && ov.isModalOpen()) {
    ov.closeModal();
    return;
  }
  if (ov.isModalOpen() || typing) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();
  const run = (fn: () => void) => {
    e.preventDefault();
    fn();
  };
  if (ctrl && key === 'z') return run(ui.editing.undo);
  // Ctrl + C copie les boîtes, sauf si l'on a sélectionné du texte à copier
  if (ctrl && key === 'c' && window.getSelection()?.isCollapsed !== false) return run(ui.editing.copySelection);
  if (ctrl && key === 'v') return run(ui.editing.paste);
  if (ctrl && key === 'a') {
    return run(() => {
      ui.selectBoxes(new Set(S.graph.order));
      ui.canvas.render();
    });
  }
  if (e.key === '?' || e.key === 'F1') return run(ui.dialogs.openHelp);
  if (key === 'c' && !ctrl && !e.altKey) return run(geo().recenter);
  const sel = S.sel;
  if ((e.key === 'Delete' || e.key === 'Backspace') && sel) {
    return run(() => (sel.kind === 'wire' ? ui.editing.deleteWire(sel.id) : ui.editing.deleteSelection()));
  }
  if (e.key === 'Escape' && S.sel) {
    S.sel = null;
    ov.hideMenu();
    ui.canvas.render();
    return;
  }
  // Entrée sur une règle de la palette : la poser au centre de la vue
  const active = document.activeElement;
  if (e.key === 'Enter' && active instanceof HTMLElement && active.classList.contains('pal-block')) {
    S.drag = { mode: 'pal', rule: active.dataset.rule!, el: active, x0: 0, y0: 0 };
    endDrag(e, false);
  }
}

/** Branche tous les écouteurs (une seule fois, au lancement). */
function install(): void {
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('pointermove', onPointerMove);
  document.addEventListener('pointerup', (e) => endDrag(e, false));
  document.addEventListener('pointercancel', (e) => endDrag(e, true));
  document.addEventListener('pointerover', onPointerOver);
  document.addEventListener('pointerleave', ui.overlays.hideTip);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeyDown);
  dom.canvas.addEventListener('contextmenu', onContextMenu);
  dom.canvas.addEventListener('scroll', onCanvasScroll);
  dom.palette.addEventListener('scroll', ui.overlays.hideTip);
  // fils recalculés une fois l'animation d'apparition finie
  dom.boxes.addEventListener('animationend', () => ui.canvas.renderWires());
  // Ctrl + molette : zoom
  dom.canvas.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      geo().setZoom(S.zoom - Math.sign(e.deltaY) * config.zoom.step);
    },
    { passive: false },
  );
  window.addEventListener('resize', () => ui.canvas.render());

  // boutons de la page
  const on = (id: string, fn: () => void) => (ui.$(id).onclick = fn);
  on('#zOut', () => geo().setZoom(S.zoom - config.zoom.step));
  on('#zIn', () => geo().setZoom(S.zoom + config.zoom.step));
  on('#btnCenter', () => geo().recenter());
  on('#btnSeek', () => geo().seekUnlinked());
  on('#btnWires', () => {
    S.save.wiresBehind = !S.save.wiresBehind;
    ui.persist();
    ui.panels.renderWiresButton();
    ui.canvas.renderWires();
  });
  on('#btnTree', () => ui.dialogs.openTree());
  on('#btnText', () => ui.dialogs.openText());
  on('#btnLevels', () => ui.levelMap.open());
  on('#btnHelp', () => ui.dialogs.toggleHelpMenu());
  ui.$('#helpMenu').addEventListener('click', (e) => {
    const item = up(e.target, '[data-help]');
    if (!item) return;
    ui.dialogs.toggleHelpMenu(false);
    const open = { license: ui.dialogs.openLicense, cookies: ui.dialogs.openCookies }[item.dataset.help ?? ''];
    (open ?? ui.dialogs.openHelp)();
  });
  // le menu se ferme au premier clic ailleurs, ou avec Échap
  document.addEventListener('pointerdown', (e) => {
    if (!up(e.target, '.helpwrap')) ui.dialogs.toggleHelpMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !ui.$('#helpMenu').hidden) {
      ui.dialogs.toggleHelpMenu(false);
      ui.$('#btnHelp').focus();
    }
  });
  on('#btnUndo', () => ui.editing.undo());
  on('#btnReset', () => ui.main.restart());
}

export { install };
