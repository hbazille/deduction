/* =====================================================================
 * ui/panels.ts — En-tête, palette des règles, fiche du niveau (à droite)
 * ===================================================================== */
import { ui } from './context.ts';
import * as L from '../logic.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import type { Level } from '../levels.ts';
import type { Category } from '../rules.ts';

const S = ui.state;
const { dom } = ui;
const { t, esc } = I;

// titres des groupes de la palette
const CATEGORIES: Category[] = ['and', 'imp', 'or', 'not', 'quant', 'adv'];
const CAT_TITLE: Partial<Record<Category, string>> = { and: '∧', imp: '→', or: '∨', not: '¬ ⊥', quant: '∀ ∃' };

/** Redessine toute l'interface (après un changement de niveau ou de langue). */
function renderAll(): void {
  document.documentElement.lang = I.lang;
  document.title = t('appTitle');
  ui.$('#appTitle').textContent = t('appTitle');
  document
    .querySelectorAll<HTMLElement>('.lang button')
    .forEach((b) => b.classList.toggle('on', b.dataset.lang === I.lang));
  ui.$('#zOut').title = t('zoomOut');
  ui.$('#zIn').title = t('zoomIn');
  const center = ui.$('#btnCenter');
  center.textContent = '⌖ ' + t('recenter');
  center.title = t('recenterTip');
  const seek = ui.$('#btnSeek');
  seek.textContent = '⌖ ' + t('seek');
  seek.title = t('seekTip');
  renderWiresButton();
  ui.$('#btnTree').textContent = t('treeBtn');
  ui.$('#btnText').textContent = t('textBtn');
  const help = ui.$('#btnHelp');
  help.title = t('helpBtn');
  help.setAttribute('aria-label', t('helpBtn'));
  ui.$('#helpKeysItem').textContent = t('helpTitle');
  ui.$('#helpLicenseItem').textContent = t('licenseTitle');
  ui.$('#helpCookiesItem').textContent = t('cookiesTitle');
  renderHeader();
  renderPalette();
  ui.canvas.render();
  renderInfo();
}

/** Bouton « fils en retrait » : deux aspects, selon que l'option est active ou non. */
function renderWiresButton(): void {
  const on = !!S.save.wiresBehind;
  const btn = ui.$('#btnWires');
  btn.classList.toggle('on', on);
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = (on ? '◧ ' : '◨ ') + t('wiresBehind');
  btn.title = t(on ? 'wiresBehindOnTip' : 'wiresBehindOffTip');
}

function renderHeader(): void {
  const levels = ui.levels();
  const done = levels.filter((_, i) => ui.isDone(i)).length;
  const lv = ui.currentLevel();
  const title = lv ? I.pick(lv.title) : t('sandbox');
  ui.$('#btnLevels').innerHTML = `${esc(title)} · ${done}/${levels.length} ▾`;
  const undo = ui.$<HTMLButtonElement>('#btnUndo');
  undo.textContent = '↶ ' + t('undo');
  undo.disabled = !S.history.length;
  const reset = ui.$('#btnReset');
  reset.textContent = '⟲ ' + t('reset');
  reset.title = t('resetTip');
}

// ---------- Palette ----------
function palBlock(id: string): string {
  const r = RU.R[id];
  const isNew = ui.newRules().includes(id);
  return `<div class="pal-block c-${r.cat}${ui.infoRule() === id ? ' active' : ''}" data-rule="${id}" tabindex="0" role="button" aria-label="${esc(I.ruleName(id))}">
    <span class="lbl">${esc(I.ruleLabel(id))}</span><span class="mini">${esc(r.mini)}</span>${isNew ? `<span class="new">${t('newBadge')}</span>` : ''}</div>`;
}
function renderPalette(): void {
  const avail = ui.rulesAvailable();
  const groups: Partial<Record<Category, string[]>> = {};
  avail.forEach((id) => (groups[RU.R[id].cat] ??= []).push(id));
  let html = `<div class="pal-title">${t('rulesTitle')}</div>`;
  if (!avail.length) html += `<p class="pal-help">${t('noRuleYet')}</p>`;
  for (const cat of CATEGORIES) {
    const ids = groups[cat];
    if (!ids) continue;
    const title = cat === 'adv' ? t('catAdv') : CAT_TITLE[cat];
    html += `<div class="pal-group"><div class="pal-title">${title}</div>${ids.map(palBlock).join('')}</div>`;
  }
  if (avail.length) html += `<p class="pal-help">${t('palHelp')}</p>`;
  dom.palette.innerHTML = html;
}
const renderPaletteActive = () =>
  dom.palette
    .querySelectorAll<HTMLElement>('.pal-block')
    .forEach((b) => b.classList.toggle('active', b.dataset.rule === ui.infoRule()));

// ---------- Fiche d'une règle ----------
/** La règle sous forme d'arbre (notation formelle, dans « Pour aller plus loin »). */
function schemaHTML(id: string): string {
  const s = RU.R[id].help;
  const prem = s.prem
    .map((p) =>
      p.length === 2
        ? `<span class="pr"><span class="dis">[${esc(p[1])}]</span><span class="dis">⋮</span><span>${esc(p[0])}</span></span>`
        : `<span class="pr"><span>${esc(p[0])}</span></span>`,
    )
    .join('');
  const side = s.side === 'fresh' ? `<span class="side">(${t('fresh')})</span>` : '';
  return `<div class="schema"><div class="prem">${prem}</div><div class="bar"><span>${esc(I.ruleLabel(id))}</span></div><div class="concl">${esc(s.concl)}</div>${side}</div>`;
}
function ruleCard(id: string | null | undefined): string {
  if (!id) return `<div class="rulecard empty">${t('ruleHelp')}</div>`;
  const r = RU.R[id];
  return `<div class="rulecard c-${r.cat}"><h3><span class="tag">${esc(I.ruleLabel(id))}</span>${esc(I.ruleName(id))}</h3>
    <p class="rdesc">${esc(I.ruleDesc(id))}</p>
    <details class="more"><summary>${t('moreTitle')}</summary>
      <p><b>${t('formalName')} :</b> ${esc(I.ruleLabel(id))}, ${esc(I.ruleFormal(id))}.</p>
      <p>${t('ruleTreeIntro')}</p>${schemaHTML(id)}</details></div>`;
}

/** Le séquent en toutes lettres : « sachant A et B, démontrer C » (formules entre accents graves). */
function readSequent(): string {
  const g = S.graph;
  const prem = g.order.filter((id) => g.boxes[id].rule === 'prem').map((id) => '`' + L.show(g.boxes[id].f!) + '`');
  const goal = '`' + L.show(g.boxes[g.goalId].f!) + '`';
  const list = prem.length > 1 ? prem.slice(0, -1).join(', ') + ' ' + t('and') + ' ' + prem[prem.length - 1] : prem[0];
  const key = ['readNone', 'readOne'][prem.length] || 'readMany';
  return t(key, { h: '§H', g: '§G' })
    .replace('§H', list || '')
    .replace('§G', goal);
}

// ---------- Fiche du niveau ----------
/** Indices : au plus deux, dévoilés l'un après l'autre ; l'état survit aux rafraîchissements. */
const hintsOf = (lv: Level): string[] => I.pickList(lv.hint).filter(Boolean).slice(0, 2);
function hintHTML(lv: Level): string {
  const hints = hintsOf(lv);
  if (!hints.length) return '';
  const shown = hints.slice(0, S.hint.step);
  const num = (k: number) => (hints.length > 1 ? `<b>${k + 1}.</b> ` : '');
  return `<details class="hintbox" id="hintBox"${S.hint.open ? ' open' : ''}><summary>${t('hint')}</summary>
    ${shown.map((x, k) => `<p>${num(k)}${esc(x)}</p>`).join('')}
    ${S.hint.step < hints.length ? `<button class="linkish" id="hintMore">${t('hintMore')}</button>` : ''}</details>`;
}

function levelInfoHTML(lv: Level): string {
  const box = (cls: string, label: string, html: string) =>
    `<div class="${cls}"><span class="nlab">${label}</span><p>${html}</p></div>`;
  // défis : chapitre, thème et difficulté
  const chapter = ui.chapterOf(lv);
  const theme = lv.theme !== undefined && chapter.themes[lv.theme] ? ' · ' + esc(I.pick(chapter.themes[lv.theme])) : '';
  return `<p class="kicker">${esc(I.pick(chapter.title))}${theme}${lv.stars ? ' ' + ui.levelMap.starsHTML(lv) : ''}</p>
    <h2>${esc(I.pick(lv.title))}</h2>
    <p class="goalread">${ui.rich(readSequent())}</p>
    ${lv.announce ? box('news', t('newsLab'), ui.rich(I.pick(lv.announce))) : ''}
    ${lv.manual ? box('manualnote', t('manualLab'), t('manualNote')) : ''}
    ${lv.notation ? box('notation', t('notation'), ui.rich(I.pick(lv.notation))) : ''}
    <p>${ui.rich(I.pick(lv.text))}</p>
    ${lv.more ? `<details class="more"><summary>${t('moreTitle')}</summary><p>${ui.rich(I.pick(lv.more))}</p></details>` : ''}
    ${solutionLinkHTML()}
    ${hintHTML(lv)}`;
}
function sandboxInfoHTML(): string {
  const valid = S.mode?.kind === 'sandbox' && S.mode.valid;
  const status = valid ? '✓ ' + t('sbValid') : t('sbPending');
  return `<p class="kicker">${t('sandbox')}</p><h2>${t('sbTitle')}</h2>
    <p class="goalread">${ui.rich(readSequent())}</p>
    <div class="${valid ? 'sbvalid' : 'sbpending'}"><span class="nlab">${status}</span><p>${valid ? t('sbValidText') : t('sbPendingText')}</p></div>
    <p>${t('sbText')}</p>
    ${solutionLinkHTML()}`;
}
/** Lien vers la preuve réussie enregistrée (si l'énoncé a déjà été démontré). */
const solutionLinkHTML = () =>
  ui.main.hasSolution()
    ? `<p class="solved-link">✓ <button class="linkish" id="showSolution" title="${t('showSolutionTip')}">${t('showSolution')}</button></p>`
    : '';
/** Conseils « Comment faire » : seulement ceux déjà utiles ; ceux qui arrivent à ce niveau sont mis en avant. */
function tipsHTML(lv: Level | null): string {
  const manual = !!(lv && lv.manual);
  const tips = I.tips.filter(
    (x) =>
      (!lv || x.from === lv.id || (x.from !== undefined && lv.ancestors.has(x.from))) &&
      (x.manual === undefined || x.manual === manual),
  );
  if (!tips.length) return '';
  const curId = lv && lv.id;
  const items = tips
    .map((x) => {
      const isNew = x.from === curId;
      return `<li${isNew ? ' class="new"' : ''}>${isNew ? `<span class="newtip">${t('newBadge')}</span> ` : ''}${I.tipText(x.id)}</li>`;
    })
    .join('');
  const open = tips.some((x) => x.from === curId);
  return `<details class="howbox"${open ? ' open' : ''}><summary>${t('howTitle')}</summary><ul class="how">${items}</ul>
    <p class="small">${t('howAll')}</p></details>`;
}

function renderInfo(): void {
  const lv = ui.currentLevel();
  S.infoShown = ui.infoRule();
  dom.info.innerHTML =
    (lv ? levelInfoHTML(lv) : sandboxInfoHTML()) +
    tipsHTML(lv) +
    (ui.rulesAvailable().length ? ruleCard(S.infoShown) : '');
  const sol = ui.$('#showSolution');
  if (sol) sol.onclick = () => ui.main.loadSolution();
  const hintBox = ui.$<HTMLDetailsElement>('#hintBox');
  if (!hintBox) return;
  hintBox.addEventListener('toggle', () => (S.hint.open = hintBox.open));
  const more = ui.$('#hintMore');
  if (more) {
    more.onclick = () => {
      S.hint.step++;
      renderInfo();
    };
  }
}

export { renderAll, renderWiresButton, renderHeader, renderPaletteActive, renderInfo, readSequent };
