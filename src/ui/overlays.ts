/* =====================================================================
 * ui/overlays.ts — Fenêtre modale, bulles d'aide, menu contextuel
 * ===================================================================== */
import { ui } from './context.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import { config } from '../config.ts';

const S = ui.state;
const { dom } = ui;
const { t, esc } = I;

// ---------- Fenêtre modale ----------
const isModalOpen = () => !dom.modal.hidden;
function openModal(html: string, wide = false): void {
  dom.modalCard.className = 'modal-card' + (wide ? ' wide' : '');
  dom.modalCard.innerHTML = html;
  dom.modal.hidden = false;
  dom.modalCard.scrollTop = 0; // une fenêtre longue s'ouvre toujours en haut
}
function closeModal(): void {
  dom.modal.hidden = true;
  dom.modalCard.innerHTML = '';
  dom.modal.classList.remove('peek');
  if (S.conflictWires.size) {
    S.conflictWires = new Set();
    ui.canvas.renderWires();
  }
}
/** Associe un gestionnaire à chaque élément de la fenêtre qui correspond au sélecteur. */
const onEach = (selector: string, handler: (el: HTMLElement) => void) =>
  dom.modalCard.querySelectorAll<HTMLElement>(selector).forEach((el) => (el.onclick = () => handler(el)));

// ---------- Bulles d'aide ----------
/**
 * Affiche la bulle à côté de l'élément (à droite si la place le permet, sinon à gauche, ou
 * dessous quand fallback === 'below', par exemple pour la palette en haut sur téléphone).
 */
function showTip(anchor: Element, html: string, cls: string, fallback: 'left' | 'below' = 'left'): void {
  const tip = dom.tip;
  tip.className = 'tip ' + cls;
  tip.innerHTML = html;
  tip.hidden = false;
  const br = anchor.getBoundingClientRect();
  const tr = tip.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let x = br.right + 10;
  let y = br.top + br.height / 2 - tr.height / 2;
  if (x + tr.width > vw - 8) {
    if (fallback === 'below') {
      x = Math.max(8, Math.min(br.left, vw - tr.width - 8));
      y = br.bottom + 10;
    } else x = br.left - tr.width - 10;
  }
  tip.style.left = Math.max(8, x) + 'px';
  tip.style.top = Math.max(8, Math.min(y, vh - tr.height - 8)) + 'px';
  tip.classList.toggle('right', x > br.right);
}
let tipTimer: ReturnType<typeof setTimeout> | undefined;
let tipFor: HTMLElement | null = null;
function hideTip(): void {
  clearTimeout(tipTimer);
  tipFor = null;
  dom.tip.hidden = true;
}

/** Bulle d'une règle de la palette. */
function showRuleTip(block: HTMLElement): void {
  const id = block.dataset.rule!;
  const html = `<h3><span class="tag">${esc(I.ruleLabel(id))}</span>${esc(I.ruleName(id))}</h3>
    <p>${esc(I.ruleDesc(id))}</p><p class="tip-how">${t('tipHow')}</p>`;
  showTip(block, html, 'c-' + RU.R[id].cat, 'below');
}
/** Bulle de règle après un court délai (survol à la souris). */
function scheduleRuleTip(block: HTMLElement): void {
  if (tipFor === block) return;
  clearTimeout(tipTimer);
  tipFor = block;
  tipTimer = setTimeout(() => {
    if (tipFor === block && !S.drag && document.contains(block)) showRuleTip(block);
  }, config.tipDelay);
}
const tipPending = () => tipFor !== null;

// ---------- Menu contextuel (clic droit sur une boîte) ----------
function showMenu(e: MouseEvent): void {
  const m = dom.menu;
  const del = ui.deletableSel().length ? `<button data-act="del" class="danger">${t('remove')}</button>` : '';
  m.innerHTML = `<button data-act="back">${t('toBack')}</button><button data-act="front">${t('toFront')}</button>${del}`;
  m.hidden = false;
  m.style.left = Math.min(e.clientX, window.innerWidth - m.offsetWidth - 8) + 'px';
  m.style.top = Math.min(e.clientY, window.innerHeight - m.offsetHeight - 8) + 'px';
}
/** Ferme le menu, sauf si l'événement vient du menu lui-même. */
function hideMenu(e?: Event): void {
  if (e?.target instanceof Element && e.target.closest('#ctxMenu')) return;
  dom.menu.hidden = true;
}

export {
  isModalOpen,
  openModal,
  closeModal,
  onEach,
  showTip,
  hideTip,
  showRuleTip,
  scheduleRuleTip,
  tipPending,
  showMenu,
  hideMenu,
};
