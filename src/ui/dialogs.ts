/* =====================================================================
 * ui/dialogs.ts — Fenêtres : aide, arbre de preuve, preuve rédigée,
 * victoire, annonces (nouveauté d'un niveau, ouverture des défis)
 * ===================================================================== */
import { ui } from './context.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import { LV } from '../levels.ts';
import * as EX from '../export.ts';
import type { Level } from '../levels.ts';
import type { HelpRow } from '../i18n/types.ts';

const S = ui.state;
const { t, esc } = I;
// fenêtres : appel au moment voulu (aucune dépendance au chargement, voir ui/context.ts)
const openModal = (html: string, wide = false) => ui.overlays.openModal(html, wide);
const closeModal = () => ui.overlays.closeModal();
const onEach = (selector: string, handler: (el: HTMLElement) => void) => ui.overlays.onEach(selector, handler);

// règles présentées à l'ouverture des défis (catégorie 'adv') : les techniques avancées
// (règles dérivées), puis les règles d'un nouveau connecteur (l'équivalence)
const advancedRules = (derived: boolean) =>
  RU.ORDER.filter((id) => RU.R[id].cat === 'adv' && !!RU.R[id].derived === derived);
const ruleItems = (ids: string[]) =>
  ids
    .map(
      (id) =>
        `<li><span class="tag c-adv">${esc(I.ruleLabel(id))}</span><span><b>${esc(I.ruleName(id))}</b> — ${esc(I.ruleDesc(id))}</span></li>`,
    )
    .join('');
// marque « annonce des défis vue », gardée dans save.seen
const BONUS_NEWS = '#defis';

/** Bouton de lien vers un niveau (data-go = indice du niveau). */
const levelLink = (lv: Level) =>
  `<li><button class="linkish" data-go="${ui.levels().indexOf(lv)}">${esc(I.pick(lv.title))}</button></li>`;
const bindLevelLinks = () =>
  onEach('[data-go]', (b) => {
    closeModal();
    ui.main.startLevel(Number(b.dataset.go));
  });
const bindToLevels = () => {
  const btn = ui.$('#wLevels');
  btn.onclick = () => {
    closeModal();
    ui.levelMap.open();
  };
  btn.focus({ preventScroll: true }); // la fenêtre s'ouvre en haut, pas défilée jusqu'au bouton
};

// ---------- Aide ----------
function openHelp(): void {
  const keys = (combo: string) =>
    combo
      .split(/\s*,\s*/)
      .map(
        (x) =>
          `<span class="keys-combo">${x
            .split(' + ')
            .map((c) => `<kbd>${esc(c)}</kbd>`)
            .join(' + ')}</span>`,
      )
      .join(' ');
  const rows = (list: HelpRow[], fmt: (s: string) => string) =>
    list.map(([k, d]) => `<tr><td>${fmt(k)}</td><td>${esc(d)}</td></tr>`).join('');
  openModal(
    `<h2>${t('helpTitle')}</h2>
    <div class="helpgrid">
      <section><h3>${t('helpMouse')}</h3><table class="help">${rows(I.list('helpMouseList'), esc)}</table></section>
      <section><h3>${t('helpKeys')}</h3><table class="help">${rows(I.list('helpKeysList'), keys)}</table><p class="small">${t('helpMac')}</p></section>
    </div>
    <div class="row"><button class="btn btn-main" data-close>${t('close')}</button></div>`,
    true,
  );
}

// ---------- Licence ----------
const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/';
function openLicense(): void {
  const deed = LICENSE_URL + (I.lang === 'fr' ? 'deed.fr' : '');
  const items = I.list('licenseList')
    .map(([k, d]) => `<li><b>${esc(k)}</b> — ${esc(d)}</li>`)
    .join('');
  openModal(
    `<h2>${t('licenseTitle')}</h2>
    <p>${t('licenseIntro')}</p>
    <ul class="license">${items}</ul>
    <p>${t('licenseOther')}</p>
    <p><a href="${deed}" target="_blank" rel="noopener license">${t('licenseLink')}</a></p>
    <div class="row"><button class="btn btn-main" data-close>${t('close')}</button></div>`,
  );
}

// ---------- Cookies et données locales ----------
function openCookies(): void {
  openModal(
    `<h2>${t('cookiesTitle')}</h2>
    <p>${t('cookiesIntro')}</p>
    <p class="warn-note">${t('cookiesWarn')}</p>
    <p>${t('cookiesExport')}</p>
    <div class="row"><button class="btn btn-main" data-close>${t('close')}</button></div>`,
  );
}

// ---------- Menu du bouton « ? » ----------
function toggleHelpMenu(open?: boolean): void {
  const menu = ui.$('#helpMenu');
  const show = open ?? menu.hidden;
  menu.hidden = !show;
  ui.$('#btnHelp').setAttribute('aria-expanded', String(show));
  if (show) menu.querySelector('button')?.focus();
}

// ---------- Arbre de preuve et preuve rédigée ----------
async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    ui.toast(t('copied'));
  } catch {
    ui.toast(t('copyFail'), true);
  }
}
const proofTree = () => EX.tree(S.graph, S.graph.solve());

function openTree(): void {
  const tree = proofTree();
  openModal(
    `<h2>${t('treeTitle')}</h2><p class="small">${t('treeIntro')}</p>
    <div class="pt-wrap"><div class="pt">${EX.treeHTML(tree)}</div></div>
    <div class="row"><button class="btn" id="cpTex">${t('copyLatex')}</button><button class="btn btn-main" data-close>${t('close')}</button></div>`,
    true,
  );
  ui.$('#cpTex').onclick = () => copyToClipboard(EX.treeLatex(tree));
}
function openText(): void {
  const g = S.graph;
  const prem = g.order
    .filter((id) => g.boxes[id].rule === 'prem')
    .map((id) => ({ label: g.boxes[id].label ?? '', f: g.boxes[id].f! }));
  const res = EX.text(proofTree(), I.lang, prem);
  openModal(
    `<h2>${t('textTitle')}</h2><p class="small">${t('textIntro')}</p>${res.html}
    <div class="row"><button class="btn" id="cpTxt">${t('copyText')}</button><button class="btn btn-main" data-close>${t('close')}</button></div>`,
    true,
  );
  ui.$('#cpTxt').onclick = () => copyToClipboard(res.plain);
}

// ---------- Victoire ----------
function winMessage(): string {
  const mode = S.mode!;
  if (mode.kind === 'sandbox') return t(mode.newlyValid ? 'sbWinNew' : 'sbWinAgain');
  // parcours principal terminé : tous les niveaux hors défis sont réussis
  const mainDone = ui.levels().every((l, i) => l.bonus || ui.isDone(i));
  if (!mainDone) return t('winText');
  return t(ui.nextIdx(mode.idx) < 0 ? 'allDone' : 'allReqDone');
}
function showWin(): void {
  if (!S.won || !S.st.complete || ui.overlays.isModalOpen()) return;
  if (S.bonusNews) {
    S.bonusNews = false;
    showBonus(true);
    return;
  }
  const opened = S.newlyOpen.map(levelLink).join('');
  const unlocked = opened
    ? `<div class="unlocked"><p><b>${t(S.newlyOpen.length > 1 ? 'unlockedMany' : 'unlockedOne')}</b></p><ul>${opened}</ul></div>`
    : '';
  openModal(`<div class="win"><div class="medal">∎</div><h2 style="justify-content:center">${t('winTitle')}</h2>
    <p>${winMessage()}</p>${unlocked}
    <div class="row win-views"><button class="btn sm view-btn" id="wTree">${t('treeBtn')}</button><button class="btn sm view-btn" id="wText">${t('textBtn')}</button></div>
    <div class="row"><button class="btn" data-close>${t('stay')}</button><button class="btn btn-main" id="wLevels">${t('toLevels')}</button></div></div>`);
  bindLevelLinks();
  ui.$('#wTree').onclick = openTree; // la vue remplace la fenêtre ; à sa fermeture, on revoit la preuve
  ui.$('#wText').onclick = openText;
  bindToLevels();
}

// ---------- Annonces ----------
/** Nouveauté d'un niveau (champ announce), montrée la première fois qu'on l'ouvre. */
function showAnnounce(lv: Level): void {
  openModal(`<div class="newsmodal"><span class="nlab">${t('newsLab')}</span><h2>${esc(I.pick(lv.title))}</h2>
    <p>${ui.rich(I.pick(lv.announce!))}</p>
    <div class="row"><button class="btn btn-main" data-close>${t('newsOk')}</button></div></div>`);
  setTimeout(() => ui.$('#modalCard [data-close]')?.focus({ preventScroll: true }), 50);
}

/**
 * Ouverture des défis (une seule fois) : à la fin du parcours principal (fromWin), ou au
 * lancement si le parcours était déjà terminé avant que les défis existent.
 */
function showBonus(fromWin: boolean): void {
  const tools = ruleItems(advancedRules(true));
  const iff = ruleItems(advancedRules(false));
  const levels = ui
    .levels()
    .filter((l) => l.bonus)
    .map(levelLink)
    .join('');
  openModal(`<div class="win bonusnews"><div class="medal adv">★</div><h2 style="justify-content:center">${t('bonusTitle')}</h2>
    ${fromWin ? `<p><b>${t('bonusDone', { n: LV.baseCount(ui.doneSet()) })}</b></p>` : ''}<p>${t('bonusText')}</p>
    <ul class="advlist">${tools}</ul>
    ${iff ? `<p>${t('bonusIff')}</p><ul class="advlist">${iff}</ul>` : ''}
    <div class="unlocked"><p><b>${t('bonusLevels')}</b></p><ul>${levels}</ul></div>
    <div class="row"><button class="btn" data-close>${t(fromWin ? 'stay' : 'close')}</button>
      <button class="btn btn-main" id="wLevels">${t('toLevels')}</button></div></div>`);
  bindLevelLinks();
  bindToLevels();
}

export {
  BONUS_NEWS,
  openHelp,
  openLicense,
  openCookies,
  toggleHelpMenu,
  openTree,
  openText,
  showWin,
  showAnnounce,
  showBonus,
};
