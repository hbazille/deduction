/* =====================================================================
 * ui/editing.ts — Modifier la preuve : historique, suppression, ordre
 * d'empilement, copier / coller, saisie d'une formule
 * ---------------------------------------------------------------------
 * Toute modification passe par commit(fn) : un instantané est gardé pour
 * « Annuler », puis l'interface est mise à jour (ui.main.changed).
 * ===================================================================== */
import { ui } from './context.ts';
import * as L from '../logic.ts';
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import { Graph } from '../graph.ts';
import { config } from '../config.ts';
import type { GraphData } from '../graph.ts';
import type { Formula } from '../logic.ts';

const S = ui.state;
const { dom } = ui;
const { t, esc } = I;

// ---------- Historique ----------
const snapshot = (): GraphData => JSON.parse(JSON.stringify(S.graph.toJSON()));
function pushHistory(snap: GraphData): void {
  S.history.push(snap);
  if (S.history.length > config.historyLimit) S.history.shift();
}
/**
 * Applique une modification annulable. fn() modifie S.graph et peut renvoyer { ok: false, … }
 * pour refuser (rien n'est alors enregistré). Renvoie { ok: true } ou le refus.
 */
function commit<R extends { ok: boolean }>(fn: () => R): R | { ok: true } {
  const snap = snapshot();
  const r = fn();
  if (!r.ok) return r;
  pushHistory(snap);
  ui.main.changed();
  return { ok: true };
}
function undo(): void {
  const prev = S.history.pop();
  if (!prev) return;
  S.graph = Graph.fromJSON(prev);
  S.sel = null;
  S.won = false;
  S.quietWin = true; // revenir à une preuve finie ne rouvre pas la fenêtre de victoire
  ui.main.changed();
  S.quietWin = false;
}

// ---------- Suppression, ordre d'empilement ----------
function deleteSelection(): void {
  const ids = [...ui.selBoxes()];
  S.sel = null;
  if (ids.length) {
    commit(() => {
      ids.forEach((id) => S.graph.removeBox(id));
      return { ok: true };
    });
  }
  ui.canvas.render();
}
function deleteBox(id: string): void {
  ui.selBoxes().delete(id);
  commit(() => ({ ok: S.graph.removeBox(id) }));
  ui.canvas.render();
}
function deleteWire(id: string): void {
  S.sel = null;
  commit(() => {
    S.graph.disconnect(id);
    return { ok: true };
  });
}
/** Fait passer la sélection au premier plan (front) ou à l'arrière-plan. */
function restack(front: boolean): void {
  const g = S.graph;
  const { zOf } = ui.canvas;
  const ids = [...ui.selBoxes()].filter((id) => g.boxes[id]);
  if (!ids.length) return;
  commit(() => {
    const others = g.order.map(zOf);
    ids.sort((a, b) => zOf(a) - zOf(b));
    const base = front ? Math.max(...others) + 1 : Math.min(...others) - ids.length;
    ids.forEach((id, i) => (g.boxes[id].z = base + i));
    return { ok: true };
  });
}

// ---------- Copier / coller ----------
// Duplique les boîtes sélectionnées (et le contenu des cadres), avec les fils qui les relient
// entre elles et les formules forcées ; les fils venant de l'extérieur ne sont pas recopiés.
// Le presse-papiers est interne à l'atelier.
function copySelection(): void {
  const g = S.graph;
  const ids = new Set<string>();
  ui.selBoxes().forEach((id) => {
    const b = g.boxes[id];
    if (!b || ui.isFixedBox(b)) return;
    ids.add(id);
    g.descendants(id).forEach((d) => ids.add(d));
  });
  if (!ids.size) return;
  const list = g.order.filter((id) => ids.has(id));
  S.clipboard = {
    boxes: list.map((id) => JSON.parse(JSON.stringify(g.boxes[id]))),
    wires: g.wires
      .filter((w) => ids.has(w.from.box) && ids.has(w.to.box))
      .map((w) => ({ from: { ...w.from }, to: { ...w.to } })),
  };
  S.pasteCount = 0;
  ui.toast(t(list.length === 1 ? 'copied1' : 'copiedN', { n: list.length }));
}
function paste(): void {
  const clip = S.clipboard;
  if (!clip) return;
  const allowed = new Set(ui.rulesAvailable());
  const boxes = clip.boxes.filter((b) => allowed.has(b.rule));
  if (!boxes.length) {
    ui.toast(t('pasteNone'), true);
    return;
  }
  S.pasteCount++;
  const d = config.pasteOffset * S.pasteCount;
  const copyOf: Record<string, string> = {}; // id d'origine → id de la copie
  commit(() => {
    const g = S.graph;
    boxes.forEach((b) => {
      const nb = g.addBox(b.rule, b.x + d, b.y + d);
      if (b.w) Object.assign(nb, { w: b.w, h: b.h });
      nb.pins = { ...b.pins };
      copyOf[b.id] = nb.id;
    });
    // même cadre que l'original, ou la copie de ce cadre s'il a été copié avec
    boxes.forEach((b) => {
      if (!b.parent) return;
      const [pid, k] = b.parent.split(':');
      const fallback = g.boxes[pid] ? b.parent : null;
      g.boxes[copyOf[b.id]].parent = copyOf[pid] ? `${copyOf[pid]}:${k}` : fallback;
    });
    clip.wires.forEach((w) => {
      if (!copyOf[w.from.box] || !copyOf[w.to.box]) return;
      g.connect({ box: copyOf[w.from.box], port: w.from.port }, { box: copyOf[w.to.box], port: w.to.port });
    });
    return { ok: true };
  });
  ui.selectBoxes(new Set(Object.values(copyOf)));
  ui.canvas.render();
}

// ---------- Saisie de la formule d'un port ----------
const FORMULA_KEYS = ['¬', '∧', '∨', '→', '↔', '⊥', '∀', '∃', '(', ')'];

// parties encore inconnues d'une formule, telles que les affiche L.show : une lettre suivie
// d'un indice (φ₁, ψ₂, t₃)
const HOLE = /\p{L}[₀-₉]+/gu;
const HOLE_ONE = /\p{L}[₀-₉]+/u;

/** Fenêtre de saisie de la formule d'un port (préremplie avec la formule actuelle). */
function openPin(box: string, port: string): void {
  const g = S.graph;
  const b = g.boxes[box];
  if (ui.isFixedBox(b)) {
    ui.toast(t('fixedPort'));
    return;
  }
  const pin = b.pins[port];
  // formule actuelle (forcée, ou connue), pour pouvoir la retoucher : ses parties encore
  // inconnues (φ₁, t₁…) y figurent telles quelles, à remplacer ; rien si elle est toute inconnue
  const cur = S.sol.U.full(S.sol.P[box][port]);
  const initial = pin ? L.show(pin) : cur.k === 'fmeta' ? '' : L.show(cur);
  const cat = RU.R[b.rule].cat;
  ui.overlays
    .openModal(`<h2><span class="tag" style="background:var(--${cat})">${esc(I.ruleLabel(b.rule))}</span>${t('pinTitle')}</h2>
    <p class="prompt">${t('pinText', { f: ui.canvas.formulaAt(box, port) })}</p>
    <input class="field" id="pIn" autocomplete="off" spellcheck="false" value="${esc(initial)}">
    <div class="keys">${FORMULA_KEYS.map((k) => `<button data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div>
    <div class="preview" id="pPrev"></div>
    <p class="small syntax">${t('syntaxHelp')}</p>
    <div class="row">${pin ? `<button class="btn danger" id="pDel">${t('pinRemove')}</button>` : ''}
      <button class="btn" data-close>${t('cancel')}</button><button class="btn btn-main" id="pOk">${t('confirm')}</button></div>`);
  const input = ui.$<HTMLInputElement>('#pIn');
  const prev = ui.$('#pPrev');
  const showError = (html: string) => {
    prev.className = 'preview bad';
    prev.innerHTML = html;
  };
  /** Aperçu : renvoie la formule lue, null si le champ est vide, undefined si elle est mal écrite. */
  const update = (): Formula | null | undefined => {
    prev.className = 'preview';
    prev.textContent = '';
    if (!input.value.trim()) return null;
    const holes = [...new Set(input.value.match(HOLE) || [])];
    if (holes.length) {
      showError(t('pinHoles', { list: holes.join(', ') }));
      return undefined;
    }
    try {
      const f = L.parse(input.value);
      prev.innerHTML = `${t('preview')} : ${ui.fm(L.show(f))}`;
      return f;
    } catch (e) {
      showError(esc(e instanceof L.ParseError ? t(e.code, e.info) : e instanceof Error ? e.message : String(e)));
      return undefined;
    }
  };
  const submit = () => {
    const f = update();
    if (f === undefined) return;
    const r = commit(() => g.pin(box, port, f));
    if (r.ok) {
      ui.overlays.closeModal();
      return;
    }
    // formule correcte pour la boîte mais incompatible avec des fils : proposer de les retirer
    const bad = f ? g.pinConflicts(box, port, f) : null;
    if (!bad || !bad.length) {
      showError(ui.errMsg(r));
      return;
    }
    S.conflictWires = new Set(bad);
    ui.canvas.renderWires();
    const one = bad.length === 1;
    showError(
      `${t(one ? 'pinConflict1' : 'pinConflictN', { n: bad.length })} <button class="btn sm danger" id="pFix">${t(one ? 'pinFix1' : 'pinFixN', { n: bad.length })}</button>`,
    );
    dom.modal.classList.add('peek'); // laisser voir les fils surlignés
    ui.$('#pFix').onclick = () => {
      commit(() => {
        bad.forEach((id) => g.disconnect(id));
        return g.pin(box, port, f);
      });
      S.conflictWires = new Set();
      ui.overlays.closeModal();
      ui.canvas.render();
    };
  };
  input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    submit();
  });
  ui.$('#pOk').onclick = submit;
  if (pin) {
    ui.$('#pDel').onclick = () => {
      commit(() => g.pin(box, port, null));
      ui.overlays.closeModal();
    };
  }
  // clavier de symboles : insère à la place de la sélection
  ui.overlays.onEach('[data-key]', (btn) => {
    const k = btn.dataset.key!;
    const a = input.selectionStart ?? input.value.length;
    const z = input.selectionEnd ?? a;
    input.value = input.value.slice(0, a) + k + input.value.slice(z);
    input.focus();
    input.setSelectionRange(a + k.length, a + k.length);
    update();
  });
  update();
  input.focus();
  // la première partie inconnue est sélectionnée, prête à être remplacée ; sinon toute la
  // formule (taper la remplace, les flèches permettent de la retoucher)
  const hole = HOLE_ONE.exec(input.value);
  if (hole) input.setSelectionRange(hole.index, hole.index + hole[0].length);
  else input.select();
}

export {
  snapshot,
  pushHistory,
  commit,
  undo,
  deleteSelection,
  deleteBox,
  deleteWire,
  restack,
  copySelection,
  paste,
  openPin,
};
