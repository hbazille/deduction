/* =====================================================================
 * ui/levelmap.ts — Carte des niveaux (graphe des prérequis) et bac à sable
 * ---------------------------------------------------------------------
 * La disposition en couches vient de LV.layout() ; ici, on place
 * les cases, on trace les flèches (d'un prérequis vers le niveau qu'il
 * ouvre) et on range les défis à part, sous le graphe.
 * ===================================================================== */
import { ui } from './context.ts';
import * as L from '../logic.ts';
import { I } from '../i18n/index.ts';
import * as Store from '../storage.ts';
import { LV } from '../levels.ts';
import type { Level } from '../levels.ts';
import type { CustomExercise, Backup } from '../storage.ts';
import type { Point } from './context.ts';

const S = ui.state;
const { t, esc } = I;
// fenêtres : appel au moment voulu (aucune dépendance au chargement, voir ui/context.ts)
const openModal = (html: string, wide = false) => ui.overlays.openModal(html, wide);
const closeModal = () => ui.overlays.closeModal();
const onEach = (selector: string, handler: (el: HTMLElement) => void) => ui.overlays.onEach(selector, handler);

// couleur d'un chapitre : celle du connecteur qu'il introduit
const CHAPTER_COLOR: Record<string, string> = { c1: 'and', c2: 'imp', c3: 'or', c4: 'not', c5: 'quant', c6: 'adv' };
const NODE_H = 56;
const ROW = 84; // distance entre deux couches
const PAD = 16;
const BONUS_GAP = 54; // place du séparateur avant les défis
const THEME_H = 26; // place du titre d'un thème de défis, au-dessus de ses cases
const BONUS_NODE_H = 70; // cases des défis : un peu plus hautes, pour les étoiles sous le titre
const BONUS_ROW = BONUS_NODE_H + 28;
const MAP_WIDTH = 900; // largeur disponible dans la fenêtre

/** Largeur des cases et écart entre elles : larges quand la carte est étroite, resserrées sinon. */
function nodeSize(maxRow: number): { W: number; GX: number } {
  const GX = maxRow <= 4 ? 36 : 10;
  const W = maxRow <= 4 ? 170 : Math.max(112, Math.floor((MAP_WIDTH - 2 * PAD - (maxRow - 1) * GX) / maxRow));
  return { W, GX };
}
/** Dimensions données au calcul de la disposition (pour compter les croisements des flèches). */
function mapGeometry(maxRow: number) {
  const { W, GX } = nodeSize(maxRow);
  return { slot: W + GX, row: ROW, nodeH: NODE_H, gap: GX };
}

/** Position de chaque case, et des titres des thèmes de défis : { pos, W, width, height, yBonus, themes }. */
interface MapLayout {
  pos: Record<string, Point & { h?: number }>;
  W: number;
  width: number;
  height: number;
  yBonus: number | null;
  themes: { k: number; y: number }[];
}
function computeLayout(): MapLayout {
  const lay = LV.layout(mapGeometry);
  const maxRow = Math.max(...lay.layers.map((r) => r.length));
  const { W, GX } = nodeSize(maxRow);
  const width = maxRow * (W + GX) - GX + 2 * PAD;
  const pos: MapLayout['pos'] = {};
  const placeAt = (id: string, x: number, y: number) => (pos[id] = { x: width / 2 + x * (W + GX) - W / 2, y });
  const placeRow = (row: string[], y: number) => row.forEach((id, i) => placeAt(id, i - (row.length - 1) / 2, y));
  lay.layers.forEach((row, k) => row.forEach((id) => placeAt(id, lay.x[id], PAD + k * ROW)));
  // défis : à part, sous le graphe, sans flèches (ils s'ouvrent tous ensemble) ; un titre par
  // thème, puis ses défis, sur une ou plusieurs lignes
  const perRow = Math.max(1, maxRow);
  const graphBottom = PAD + lay.layers.length * ROW - (ROW - NODE_H);
  const yBonus = graphBottom + BONUS_GAP;
  const themes: MapLayout['themes'] = [];
  let y = yBonus;
  const byTheme = new Map<number, string[]>();
  lay.bonus.forEach((id) => {
    const k = LV.byId[id].theme ?? -1;
    if (!byTheme.has(k)) byTheme.set(k, []);
    byTheme.get(k)!.push(id);
  });
  for (const [k, ids] of byTheme) {
    if (k >= 0) {
      themes.push({ k, y });
      y += THEME_H;
    }
    for (let i = 0; i < ids.length; i += perRow) {
      const row = ids.slice(i, i + perRow);
      placeRow(row, y);
      row.forEach((id) => (pos[id].h = BONUS_NODE_H));
      y += BONUS_ROW;
    }
  }
  const bottom = lay.bonus.length ? y - (BONUS_ROW - BONUS_NODE_H) : graphBottom;
  return { pos, W, width, height: bottom + PAD, yBonus: lay.bonus.length ? yBonus : null, themes };
}

/** Séparateur des défis : le seuil d'ouverture et l'avancement, tant qu'ils sont fermés. */
function bonusSepText(): string {
  const done = ui.doneSet();
  if (LV.baseDone(done)) return t('bonusSepOpen');
  return t('bonusSep', { n: LV.bonusThreshold(), k: LV.baseCount(done) });
}

/** Étoiles de difficulté d'un défi (★★★☆☆), avec leur description pour les lecteurs d'écran. */
function starsHTML(lv: Level): string {
  if (!lv.stars) return '';
  const label = t('difficulty', { n: lv.stars });
  return `<span class="stars" title="${esc(label)}" aria-label="${esc(label)}">${'★'.repeat(lv.stars)}<span class="off">${'★'.repeat(5 - lv.stars)}</span></span>`;
}

function mapHTML(geo: MapLayout): string {
  const { pos, W } = geo;
  const levels = ui.levels();
  // flèches : du bas d'un prérequis vers le haut du niveau qui en dépend
  const edges = levels
    .flatMap((lv) =>
      lv.req.map((r) => {
        const a = pos[r];
        const b = pos[lv.id];
        const x1 = a.x + W / 2;
        const y1 = a.y + NODE_H;
        const x2 = b.x + W / 2;
        const y2 = b.y;
        const dy = Math.max(18, (y2 - y1) / 2);
        const on = S.save.done.includes(r) ? ' on' : '';
        return `<path class="dag-edge${on}" data-from="${r}" data-to="${lv.id}" d="M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}"/>`;
      }),
    )
    .join('');
  const nodes = levels
    .map((lv, i) => {
      const p = pos[lv.id];
      const unlocked = ui.isUnlocked(i);
      const done = ui.isDone(i);
      const current = S.mode?.kind === 'level' && S.mode.idx === i;
      const status = done ? 'done' : unlocked ? 'open' : 'locked';
      const wip = !done && !!Store.getProof(lv.id).draft; // preuve commencée, enregistrée
      const cls = ['dag-node', 'c-' + CHAPTER_COLOR[lv.ch], status, current ? 'cur' : '', wip ? 'wip' : ''];
      return `<button class="${cls.join(' ')}" data-lvl="${i}" style="left:${p.x}px;top:${p.y}px;width:${W}px;height:${p.h || NODE_H}px" aria-disabled="${!unlocked}">
      ${done ? '<span class="dn">✓</span>' : wip ? `<span class="dn" title="${t('inProgress')}">●</span>` : ''}<span class="dt">${esc(I.pick(lv.title))}</span>${starsHTML(lv)}</button>`;
    })
    .join('');
  const sep =
    geo.yBonus != null
      ? `<div class="dag-sep" style="top:${geo.yBonus - BONUS_GAP + 8}px">${esc(bonusSepText())}</div>`
      : '';
  const bonusThemes = LV.chapters.find((c) => c.bonus)?.themes ?? [];
  const themes = geo.themes
    .map((th) => `<div class="dag-theme" style="top:${th.y}px">${esc(I.pick(bonusThemes[th.k]))}</div>`)
    .join('');
  return `<div class="dag-wrap"><div class="dag" style="width:${geo.width}px;height:${geo.height}px">
    <svg width="${geo.width}" height="${geo.height}">${edges}</svg>${sep}${themes}${nodes}</div></div>`;
}

function sandboxHTML(mine: CustomExercise[]): string {
  const sb = S.mode?.kind === 'sandbox' ? S.mode : null;
  const premises = sb ? sb.premises.map((f) => L.show(f)).join('\n') : 'P → Q\nQ → R';
  const goal = sb ? L.show(sb.goal) : 'P → R';
  const list = mine.length
    ? `<ul class="mine">${mine
        .map(
          (
            x,
            k,
          ) => `<li><button class="linkish" data-open="${k}">${x.premises.length ? x.premises.map(ui.fm).join(', ') : t('noHypList')} <span class="mute">·</span> ${t('toProve')} : ${ui.fm(x.goal)}</button>
      <button class="x sm-x" data-drop="${k}" title="${t('remove')}" aria-label="${t('remove')}">×</button></li>`,
        )
        .join('')}</ul>`
    : `<p class="small">${t('mineNone')}</p>`;
  return `<div class="sandbox"><div class="chap" style="margin:0">${t('sbTitle')}</div>
    <p class="small">${t('sbIntro')}</p>
    <label for="sbP">${t('sbPremises')}</label><textarea class="field" id="sbP" spellcheck="false">${esc(premises)}</textarea>
    <label for="sbG">${t('sbGoal')}</label><input class="field" id="sbG" spellcheck="false" value="${esc(goal)}">
    <div class="preview" id="sbErr"></div>
    <div class="row" style="margin-top:0"><button class="btn btn-main" id="sbGo">${t('sbStart')}</button></div>
    <div class="chap" style="margin:14px 0 4px">${t('mineTitle')}</div>${list}
  </div>`;
}

/** Bulle d'un niveau (énoncé, état), et mise en évidence de ses flèches. */
function showLevelTip(dag: HTMLElement, btn: HTMLElement): void {
  const i = Number(btn.dataset.lvl);
  const lv = ui.levels()[i];
  dag
    .querySelectorAll<SVGElement>('.dag-edge')
    .forEach((e) => e.classList.toggle('hl', e.dataset.from === lv.id || e.dataset.to === lv.id));
  const prem = lv.premises.map((x) => L.show(L.parse(x)));
  let status = ui.isUnlocked(i) ? t('available') : t('locked');
  if (ui.isDone(i)) status = '✓ ' + t('done');
  else if (Store.getProof(lv.id).draft) status = t('inProgress');
  ui.overlays.showTip(
    btn,
    `<h3>${esc(I.pick(lv.title))}</h3>
    <p class="lvstat">${status}${lv.tuto ? ' · ' + t('tutoBadge') : ''}${lv.stars ? ' · ' + starsHTML(lv) : ''}</p>
    <p><b>${t('hyps')} :</b> ${prem.length ? prem.map(ui.fm).join(', ') : t('noHyp')}<br>
      <b>${t('toProve')} :</b> ${ui.fm(L.show(L.parse(lv.goal)))}</p>`,
    'lvtip c-' + CHAPTER_COLOR[lv.ch],
  );
}

function open(): void {
  const levels = ui.levels();
  const done = levels.filter((_, i) => ui.isDone(i)).length;
  const geo = computeLayout();
  const mine = Store.loadCustom();
  const legend = LV.chapters
    .map((c) => `<span class="lg c-${CHAPTER_COLOR[c.id]}"><i></i>${esc(I.pick(c.title))}</span>`)
    .join('');
  openModal(
    `<div class="lvhead"><h2>${t('levels')}</h2>
      <div class="lvtools">
        <button class="btn sm" id="btnExport" title="${t('exportTip')}">⤓ ${t('exportBtn')}</button>
        <button class="btn sm" id="btnImport" title="${t('importTip')}">⤒ ${t('importBtn')}</button>
        <input type="file" id="importFile" accept=".json,application/json" hidden>
        <button class="btn danger sm" id="btnWipe">${t('resetProgress')}</button>
      </div></div>
    <div class="preview" id="ioMsg" role="status"></div>
    <div class="small">${t('progress', { d: done, t: levels.length })}</div>
    <div class="bar-prog"><i style="width:${((100 * done) / levels.length).toFixed(1)}%"></i></div>
    <div class="dag-legend">${legend}<span class="lg locked"><i></i>${t('locked')}</span></div>
    <p class="small">${t('dagHelp')}</p>
    ${mapHTML(geo)}
    ${sandboxHTML(mine)}
    <div class="row"><button class="btn" data-close>${t('close')}</button></div>`,
    true,
  );
  bind(geo, mine);
}

function bind(geo: MapLayout, mine: CustomExercise[]): void {
  const card = ui.dom.modalCard;
  const dag = ui.$('.dag', card);
  const wrap = ui.$('.dag-wrap', card);
  const hide = () => {
    ui.overlays.hideTip();
    dag.querySelectorAll('.dag-edge.hl').forEach((e) => e.classList.remove('hl'));
  };
  card.querySelectorAll<HTMLElement>('[data-lvl]').forEach((b) => {
    b.addEventListener('pointerenter', () => showLevelTip(dag, b));
    b.addEventListener('pointerleave', hide);
    b.addEventListener('focus', () => showLevelTip(dag, b));
    b.addEventListener('blur', hide);
    b.onclick = () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      hide();
      closeModal();
      ui.main.startLevel(Number(b.dataset.lvl));
    };
  });
  wrap.addEventListener('scroll', hide);
  // faire apparaître le niveau courant
  const cur = card.querySelector<HTMLElement>('.dag-node.cur');
  if (cur) {
    wrap.scrollTop = cur.offsetTop - wrap.clientHeight / 2 + NODE_H / 2;
    wrap.scrollLeft = cur.offsetLeft - wrap.clientWidth / 2 + geo.W / 2;
  }

  // bac à sable
  ui.$('#sbGo').onclick = () => {
    try {
      const premises = ui
        .$<HTMLTextAreaElement>('#sbP')
        .value.split('\n')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => L.parse(x));
      const goal = L.parse(ui.$<HTMLInputElement>('#sbG').value);
      closeModal();
      ui.main.startSandbox(premises, goal);
    } catch (e) {
      const el = ui.$('#sbErr');
      el.className = 'preview bad';
      el.textContent = e instanceof L.ParseError ? t(e.code, e.info) : e instanceof Error ? e.message : String(e);
    }
  };
  onEach('[data-open]', (b) => {
    const x = mine[Number(b.dataset.open)];
    closeModal();
    ui.main.startSandbox(
      x.premises.map((f) => L.parse(f)),
      L.parse(x.goal),
    );
  });
  onEach('[data-drop]', (b) => {
    mine.splice(Number(b.dataset.drop), 1);
    Store.saveCustom(mine);
    closeModal();
    open();
  });

  // exporter / importer la progression
  ui.$('#btnExport').onclick = () => ui.main.exportProgress();
  const file = ui.$<HTMLInputElement>('#importFile');
  ui.$('#btnImport').onclick = () => file.click();
  file.onchange = () => {
    const f = file.files?.[0];
    if (f) readImport(f);
    file.value = '';
  };

  // effacer la progression : un premier clic arme, le second confirme
  let armed = false;
  const wipe = ui.$('#btnWipe');
  wipe.onclick = () => {
    if (!armed) {
      armed = true;
      wipe.textContent = t('resetConfirm');
      return;
    }
    ui.main.wipeProgress();
  };
}

/** Lit le fichier choisi, le vérifie, puis demande confirmation avant de remplacer la progression. */
function readImport(file: File): void {
  const msg = ui.$('#ioMsg');
  const say = (html: string, bad = false) => {
    msg.className = 'preview' + (bad ? ' bad' : ' ok');
    msg.innerHTML = html;
  };
  const reader = new FileReader();
  reader.onerror = () => say(t('importBad'), true);
  reader.onload = () => {
    let backup: Backup | null = null;
    try {
      backup = Store.parseExport(JSON.parse(String(reader.result)));
    } catch {
      backup = null;
    }
    if (!backup) {
      say(t('importBad'), true);
      return;
    }
    const n = backup.progress.done.filter((id) => LV.byId[id]).length;
    say(`${t('importAsk', { n, cur: ui.doneSet().size })}
      <span class="io-actions"><button class="btn sm danger" id="ioYes">${t('importYes')}</button>
      <button class="btn sm" id="ioNo">${t('cancel')}</button></span>`);
    const ok = backup;
    ui.$('#ioYes').onclick = () => ui.main.importProgress(ok);
    ui.$('#ioNo').onclick = () => say('');
  };
  reader.readAsText(file);
}

export { open, starsHTML };
