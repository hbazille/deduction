/* =====================================================================
 * ui/canvas.ts — Rendu de la zone de travail : boîtes, fils, statut
 * ---------------------------------------------------------------------
 * render() recalcule la preuve (formules par unification, erreurs, statut)
 * puis redessine toutes les boîtes. Les fils sont dessinés à part
 * (renderWires), en SVG, d'après la position réelle des ports.
 * ===================================================================== */
import { ui } from './context.ts';
import * as L from '../logic.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import type { Box, Wire } from '../graph.ts';
import type { Point, Rect } from './context.ts';

const S = ui.state;
const { dom } = ui;
const { t, esc } = I;

// poignées de redimensionnement : quatre bords et quatre coins
const RESIZE_DIRS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
// libellé à côté de l'entrée du bas d'un cadre (ce qu'il faut établir dans le cadre)
const BOTTOM_LABEL: Record<string, string> = {
  impI: 'botImpI',
  notI: 'botContra',
  orE: 'botShow',
  allI: 'botShow',
  exE: 'botShow',
};

const formulaAt = (box: string, port: string) => L.show(S.sol.U.full(S.sol.P[box][port]));
const grips = (id: string) =>
  RESIZE_DIRS.map((d) => `<i class="rz rz-${d}" data-resize="${id}" data-dir="${d}"></i>`).join('');

/** Ordre d'empilement choisi (arrière-plan / premier plan) ; hypothèses et but au-dessus par défaut. */
const zOf = (id: string): number => {
  const b = S.graph.boxes[id];
  if (b.z != null) return b.z;
  return ui.isFixedBox(b) ? 1e6 : 0;
};

function portHTML(b: Box, port: string, kind: 'in' | 'out' | 'hyp', missing: Set<string>): string {
  const g = S.graph;
  const wired =
    kind === 'in' ? !!g.wireInto(b.id, port) : g.wires.some((w) => w.from.box === b.id && w.from.port === port);
  const cls = [
    'port',
    'p-' + kind,
    wired ? 'wired' : '',
    missing.has(b.id + '/' + port) ? 'missing' : '',
    b.pins[port] ? 'pinned' : '',
  ].join(' ');
  const formula = `<span class="pf">${esc(formulaAt(b.id, port))}</span>`;
  const dot = '<i class="dot"></i>';
  const title = t(kind === 'in' ? 'tipIn' : 'tipOut');
  return `<div class="${cls}" data-box="${b.id}" data-port="${port}" title="${title}">${kind === 'in' ? dot + formula : formula + dot}</div>`;
}

function fixedBoxHTML(b: Box, style: string, selClass: string, missing: Set<string>): string {
  if (b.rule === 'prem') {
    return `<div class="box c-prem${selClass}" data-box="${b.id}" style="${style}">
      <div class="bhead"><span class="tag">${esc(b.label || '')}</span><span class="bname">${t('premise')}</span></div>
      <div class="ports outs">${portHTML(b, 'out', 'out', missing)}</div>${grips(b.id)}</div>`;
  }
  const ok = S.st.complete;
  return `<div class="box c-goal${ok ? ' ok' : ''}${selClass}" data-box="${b.id}" style="${style}">
    <div class="ports ins">${portHTML(b, 'in0', 'in', missing)}</div>
    <div class="bhead"><span class="tag">${ok ? '✓ ' : ''}${t('goal')}</span></div>${grips(b.id)}</div>`;
}

function regionHTML(b: Box, rg: ReturnType<typeof RU.ports>['regs'][number], k: number, missing: Set<string>): string {
  const y = b.eigen[k] ? `<span class="eig">${esc(b.eigen[k])}</span>` : '';
  let lab = t('assume');
  if (rg.eigen) lab = rg.hyp ? t('letSuch', { y: '§' }) : t('letFresh', { y: '§' });
  return `<div class="region" data-region="${b.id}:${k}">
    <div class="rtop"><span class="rlab">${lab.replace('§', y)}</span>${rg.hyp ? portHTML(b, rg.hyp, 'hyp', missing) : ''}</div>
    <div class="rbot"><span class="rlab2">${t(BOTTOM_LABEL[b.rule] || 'botShow')}</span>${portHTML(b, rg.input, 'in', missing)}</div>
  </div>`;
}

function boxHTML(b: Box, missing: Set<string>): string {
  const style = `left:${b.x}px;top:${b.y}px;${b.w ? `width:${b.w}px;height:${b.h}px;` : ''}`;
  const selClass = ui.isSelBox(b.id) ? ' sel' : '';
  if (ui.isFixedBox(b)) return fixedBoxHTML(b, style, selClass, missing);

  const rule = RU.R[b.rule];
  const p = RU.ports(rule);
  const err = S.sol.errors.box[b.id];
  // « à préciser » seulement quand la boîte est utile et que ses entrées sont toutes reliées
  const pending =
    S.sol.pending.includes(b.id) && S.st.reach.has(b.id) && S.graph.inputsOf(b).every((q) => S.graph.wireInto(b.id, q));
  const ins = p.ins.map((x) => portHTML(b, x, 'in', missing)).join('');
  const del = `<button class="x" data-del="${b.id}" title="${t('remove')}" aria-label="${t('remove')}">×</button>`;
  const name = esc(I.ruleName(b.rule));
  const head = `<div class="bhead"><span class="tag" title="${name}">${esc(I.ruleLabel(b.rule))}</span>${p.regs.length ? `<span class="bname">${name}</span>` : ''}${del}</div>`;
  const regs = p.regs.length
    ? `<div class="regions">${p.regs.map((rg, k) => regionHTML(b, rg, k, missing)).join('')}</div>`
    : '';
  let msg = '';
  if (err) msg = `<div class="berr">${t(err.err, err.args || {})}</div>`;
  else if (pending) msg = `<div class="bwait">${t('pendingQ')}</div>`;
  const cls = `box ${p.regs.length ? 'frame ' : ''}c-${rule.cat}${selClass}${err ? ' has-err' : ''}`;
  return `<div class="${cls}" data-box="${b.id}" style="${style}">
    ${ins ? `<div class="ports ins">${ins}</div>` : ''}${head}${regs}${msg}
    <div class="ports outs">${portHTML(b, 'out', 'out', missing)}</div>${grips(b.id)}</div>`;
}

/** Redessine toute la zone de travail (et recalcule la preuve). */
function render(): void {
  if (S.needCenter) {
    // premier rendu d'un niveau : mesurer, centrer, redessiner
    S.needCenter = false;
    render();
    if (ui.geometry.centerLayout()) render();
    return;
  }
  const g = S.graph;
  S.sol = g.solve();
  S.st = g.status(S.sol);
  const missing = new Set(S.st.missing.map((m) => m.box + '/' + m.port));
  // un cadre est toujours sous son contenu ; à profondeur égale, l'ordre choisi (z) décide
  const ids = g.order
    .slice()
    .sort((a, b) => g.depth(a) - g.depth(b) || zOf(a) - zOf(b) || g.order.indexOf(a) - g.order.indexOf(b));
  dom.boxes.innerHTML = ids.map((id) => boxHTML(g.boxes[id], missing)).join('');
  // seules les boîtes qui viennent d'apparaître sont animées (une animation fausserait la position des fils)
  if (S.shown.size) {
    ids.filter((id) => !S.shown.has(id)).forEach((id) => ui.geometry.boxEl(id)?.classList.add('fresh'));
  }
  S.shown = new Set(ids);
  sizeWorld();
  renderWires();
  renderStatus();
  renderSelTools();
  // arbre et preuve rédigée : seulement pour une preuve complète
  ui.$('#views').classList.toggle('invisible', !S.st.complete);
  if (ui.infoRule() !== S.infoShown) {
    ui.panels.renderInfo();
    ui.panels.renderPaletteActive();
  }
}

/** Taille du monde : le contenu, plus une marge, et au moins la zone visible. */
function sizeWorld(): void {
  let w = 0;
  let h = 0;
  dom.boxes.querySelectorAll<HTMLElement>('.box').forEach((el) => {
    const b = S.graph.boxes[el.dataset.box!];
    w = Math.max(w, b.x + el.offsetWidth);
    h = Math.max(h, b.y + el.offsetHeight);
  });
  w = Math.max(w + 400, dom.canvas.clientWidth / S.zoom);
  h = Math.max(h + 300, dom.canvas.clientHeight / S.zoom);
  Object.assign(dom.world.style, { width: w + 'px', height: h + 'px', transform: `scale(${S.zoom})` });
  Object.assign(dom.sizer.style, { width: w * S.zoom + 'px', height: h * S.zoom + 'px' });
  dom.wires.setAttribute('width', String(w));
  dom.wires.setAttribute('height', String(h));
}

/** Courbe d'un fil, de la sortie a vers l'entrée b. */
function curve(a: Point, b: Point): string {
  const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
  return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`;
}

/** Point de la courbe d'un fil (mêmes points de contrôle que curve), pour s de 0 à 1. */
function curvePoint(a: Point, b: Point, s: number): Point {
  const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
  const u = 1 - s;
  const k = [u * u * u, 3 * u * u * s, 3 * u * s * s, s * s * s];
  return {
    x: (k[0] + k[1]) * a.x + (k[2] + k[3]) * b.x,
    y: k[0] * a.y + k[1] * (a.y + dy) + k[2] * (b.y - dy) + k[3] * b.y,
  };
}

// ---------- Fils en retrait ----------
// Option : un fil passe sous les boîtes, y compris celles qu'il relie par une entrée ou une
// sortie ordinaire. Il reste visible au-dessus des cadres à l'intérieur desquels il circule :
// ceux qui contiennent ses extrémités, et le cadre dont il part ou qu'il rejoint par un port
// intérieur (hypothèse introduite par le cadre, conclusion à atteindre dans le cadre). Le dessin
// du fil est masqué là où la boîte visible au premier plan ne le concerne pas ; sa zone
// cliquable aussi.
const BOX_RADIUS = 8; // arrondi des boîtes (css : .box)
const LABEL_RADIUS = 6; // arrondi des étiquettes de formule (css : .pf)
const HIT_SAMPLES = 48;

/**
 * Zones occupées par les boîtes affichées, dans l'ordre où elles sont peintes (de l'arrière vers
 * l'avant) : le corps de chaque boîte, puis les étiquettes de ses ports, qui peuvent en dépasser.
 */
interface Zone extends Rect {
  id: string;
  rx: number;
}
function paintedBoxes(): Zone[] {
  const zones: Zone[] = [];
  for (const el of dom.boxes.querySelectorAll<HTMLElement>('.box')) {
    const id = el.dataset.box!;
    zones.push({ id, rx: BOX_RADIUS, ...ui.geometry.worldRect(el) });
    for (const pf of el.querySelectorAll<HTMLElement>(`.port[data-box="${id}"] .pf`))
      zones.push({ id, rx: LABEL_RADIUS, ...ui.geometry.worldRect(pf) });
  }
  return zones;
}
const INNER_PORT = /^r\d+(h|in)$/; // ports intérieurs d'un cadre
/**
 * Boîtes au-dessus desquelles un fil reste visible : les cadres qui contiennent ses extrémités,
 * et le cadre lui-même quand le fil part d'un de ses ports intérieurs ou y arrive.
 */
function wireBoxes(w: Wire): Set<string> {
  const g = S.graph;
  const set = new Set<string>();
  const parentOf = (id: string) => g.boxes[id].parent?.split(':')[0];
  for (const end of [w.from, w.to]) {
    let id: string | undefined = INNER_PORT.test(end.port) ? end.box : parentOf(end.box);
    while (id && g.boxes[id]) {
      set.add(id);
      id = parentOf(id);
    }
  }
  return set;
}
const inside = (p: Point, r: Rect) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
/** Le point est-il couvert par une boîte qui ne concerne pas le fil ? (la plus en avant décide) */
function hiddenAt(p: Point, rects: Zone[], mine: Set<string>): boolean {
  for (let i = rects.length - 1; i >= 0; i--) if (inside(p, rects[i])) return !mine.has(rects[i].id);
  return false;
}
/**
 * Fil en retrait : masque de dessin, et zone cliquable réduite aux morceaux visibles.
 * Renvoie null si aucune boîte étrangère ne croise le fil.
 */
function tuckWire(w: Wire, a: Point, b: Point, rects: Zone[]) {
  const box = {
    x: Math.min(a.x, b.x) - 4,
    y: Math.min(a.y, b.y) - 60,
    w: Math.abs(a.x - b.x) + 8,
    h: Math.abs(a.y - b.y) + 120,
  };
  const near = rects.filter(
    (r) => r.x < box.x + box.w && box.x < r.x + r.w && r.y < box.y + box.h && box.y < r.y + r.h,
  );
  const mine = wireBoxes(w);
  if (!near.some((r) => !mine.has(r.id))) return null;
  const id = 'tuck-' + String(w.id).replace(/[^\w-]/g, '');
  // masque : blanc = fil visible ; chaque boîte, dans l'ordre de peinture, montre ou cache le fil
  const shapes = near
    .map(
      (r) =>
        `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="${mine.has(r.id) ? '#fff' : '#000'}"/>`,
    )
    .join('');
  const mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${box.x - 20}" y="${box.y - 20}" width="${box.w + 40}" height="${box.h + 40}"><rect x="${box.x - 20}" y="${box.y - 20}" width="${box.w + 40}" height="${box.h + 40}" fill="#fff"/>${shapes}</mask>`;
  // zone cliquable : les morceaux de courbe visibles
  let hit = '';
  let open = false;
  for (let i = 0; i <= HIT_SAMPLES; i++) {
    const p = curvePoint(a, b, i / HIT_SAMPLES);
    if (hiddenAt(p, near, mine)) open = false;
    else {
      hit += `${open ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)} `;
      open = true;
    }
  }
  return { mask, maskRef: ` mask="url(#${id})"`, hit: hit.trim() };
}

function renderWires(): void {
  let html = '';
  let defs = '';
  let mid: Point | null = null; // milieu du fil sélectionné : bouton de suppression
  const rects = S.save.wiresBehind ? paintedBoxes() : null;
  for (const w of S.graph.wires) {
    const a = ui.geometry.portPos(w.from.box, w.from.port);
    const b = ui.geometry.portPos(w.to.box, w.to.port);
    if (!a || !b) continue;
    const err = S.sol.errors.wire[w.id];
    const isSel = S.sel?.kind === 'wire' && S.sel.id === w.id;
    if (isSel) mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const d = curve(a, b);
    const cls = `wire${err ? ' err' : ''}${isSel ? ' sel' : ''}${S.conflictWires.has(w.id) ? ' conflict' : ''}`;
    const title = err ? esc(t(err.err, err.args || {})) : t('removeWire');
    // le fil sélectionné reste entièrement visible
    const tuck = rects && !isSel ? tuckWire(w, a, b, rects) : null;
    if (tuck) defs += tuck.mask;
    const hitD = tuck ? tuck.hit : d;
    html += `<path class="${cls}" d="${d}"${tuck ? tuck.maskRef : ''}/>`;
    if (hitD) html += `<path class="hit" data-wire="${w.id}" d="${hitD}"><title>${title}</title></path>`;
  }
  if (S.tempWire) html += `<path class="wire temp" d="${curve(S.tempWire.a, S.tempWire.b)}"/>`;
  dom.wires.innerHTML = (defs ? `<defs>${defs}</defs>` : '') + html;
  const x = dom.wireX;
  x.hidden = !mid;
  if (mid) {
    Object.assign(x.style, { left: mid.x + 'px', top: mid.y + 'px' });
    x.title = t('removeWire');
  }
}

/** Bandeau au-dessus de la zone : le séquent à démontrer et l'état de la preuve. */
function renderStatus(): void {
  const g = S.graph;
  const prem = g.order.filter((id) => g.boxes[id].rule === 'prem').map((id) => L.show(g.boxes[id].f!));
  const seq = ui.$('#seq');
  seq.innerHTML = `<span class="slab">${t('hyps')} :</span> ${prem.length ? prem.map(ui.fm).join(', ') : `<i>${t('noHyp')}</i>`}
    <span class="ssep">·</span> <span class="slab">${t('toProve')} :</span> ${ui.fm(L.show(g.boxes[g.goalId].f!))}`;
  seq.title = ui.panels.readSequent().replace(/`|<[^>]+>/g, '');
  const el = ui.$('#status');
  el.className = 'status' + (S.st.complete ? ' ok' : '');
  if (S.st.complete) el.textContent = '✓ ' + t('complete');
  else if (!g.wireInto(g.goalId, 'in0')) el.textContent = t('stGoal');
  else if (S.st.bad.length) el.textContent = t('stErrors', { n: new Set(S.st.bad).size });
  else el.textContent = t('stMissing', { n: S.st.missing.length });
}

/** Outils de la sélection. Toujours en place (invisibles sans sélection) : la barre garde sa hauteur. */
function renderSelTools(): void {
  const n = [...ui.selBoxes()].filter((id) => S.graph.boxes[id]).length;
  const el = ui.$('#selTools');
  el.classList.toggle('invisible', !n);
  el.innerHTML = `<span>${t('selCount', { n: n || 1 })}</span>
    <button class="btn sm" data-act="back" title="${t('toBackTip')}">${t('toBack')}</button>
    <button class="btn sm" data-act="front" title="${t('toFrontTip')}">${t('toFront')}</button>
    <button class="btn sm danger${ui.deletableSel().length ? '' : ' invisible'}" data-act="del">${t('remove')}</button>`;
}

export { render, renderWires, formulaAt, zOf };
