/* =====================================================================
 * ui/main.ts — Déroulement : niveaux, bac à sable, victoire, lancement
 * ---------------------------------------------------------------------
 * changed() est appelé après toute modification de la preuve : il
 * redessine, ajuste les cadres, enregistre la preuve, et détecte une
 * preuve complète (niveau réussi, exercice du bac à sable validé).
 *
 * Enregistrement (storage.ts, stockage local du navigateur) : pour chaque
 * niveau ou exercice, la preuve en cours (draft) à chaque modification, et
 * la dernière preuve complète (solution). En revenant à un niveau, on
 * reprend la preuve en cours, à défaut la preuve réussie.
 * ===================================================================== */
import { ui } from './context.ts';
import * as L from '../logic.ts';
import { I } from '../i18n/index.ts';
import * as Store from '../storage.ts';
import { Graph } from '../graph.ts';
import { LV } from '../levels.ts';
import { config } from '../config.ts';
import type { Formula } from '../logic.ts';
import type { Mode } from './context.ts';

type SandboxMode = Extract<Mode, { kind: 'sandbox' }>;
/** Le mode courant (posé par le premier niveau ouvert, au lancement). */
const mode = (): Mode => S.mode!;

const S = ui.state;
const { dom } = ui;
const MAX_FIT_PASSES = 6; // les cadres imbriqués s'agrandissent de proche en proche

// ---------- Niveaux et bac à sable ----------
/** Remet à zéro ce qui dépend de la preuve en cours (nouveau niveau, nouvel exercice). */
function resetRun(restored: unknown): void {
  S.history = [];
  S.won = false;
  S.sel = null;
  S.shown = new Set();
  S.hint = { open: false, step: 1 };
  dom.canvas.scrollTo(0, 0);
  S.needCenter = !restored; // une preuve reprise garde la disposition de l'élève
}

// ---------- Preuves enregistrées ----------
/** Clé d'enregistrement de la preuve en cours : l'identifiant du niveau, ou l'énoncé de l'exercice. */
function proofKey(): string {
  const m = mode();
  return m.kind === 'level' ? ui.levels()[m.idx].id : 'sandbox:' + JSON.stringify(sandboxKey(m.premises, m.goal));
}
/**
 * Preuve enregistrée pour cet énoncé, reconstruite sur un graphe neuf (makeBase) : la preuve
 * en cours d'abord, sinon la preuve réussie. Renvoie { graph, slot } ou null.
 */
function savedProof(key: string, makeBase: () => Graph): { graph: Graph; slot: 'draft' | 'solution' } | null {
  const saved = Store.getProof(key);
  for (const slot of ['draft', 'solution'] as const) {
    const g = saved[slot] && Graph.restore(makeBase(), saved[slot]);
    if (g) return { graph: g, slot };
  }
  return null;
}
/** Enregistre la preuve en cours (et la preuve réussie si elle est complète). */
function saveProof(): void {
  const data = S.graph.serialize();
  const key = proofKey();
  Store.setProof(key, 'draft', data);
  if (S.st.complete) Store.setProof(key, 'solution', data);
}
/** La preuve réussie de l'énoncé en cours, si elle existe (pour « Revoir ma preuve réussie »). */
const hasSolution = () => !!(S.mode && Store.getProof(proofKey()).solution);
/** Remplace la preuve par la preuve réussie enregistrée (annulable). */
function loadSolution(): void {
  const data = Store.getProof(proofKey()).solution;
  const m = mode();
  const base = m.kind === 'level' ? Graph.fromLevel(ui.levels()[m.idx]) : new Graph(m.premises, m.goal);
  const g = data && Graph.restore(base, data);
  if (!g) return;
  S.quietWin = true; // déjà réussie : pas de nouvelle fenêtre de victoire
  ui.editing.commit(() => {
    S.graph = g;
    S.sel = null;
    return { ok: true };
  });
  S.quietWin = false;
}
/** Après l'ouverture d'une preuve reprise : pas de victoire « à nouveau », et un mot pour le dire. */
function afterOpen(resumed: { slot: string } | null): void {
  if (!resumed) return;
  S.won = S.st.complete;
  if (resumed.slot === 'draft') ui.toast(I.t('resumed'));
}

/** Ouvre un niveau ; options.fresh : repartir de zéro, sans reprendre la preuve enregistrée. */
function startLevel(i: number, options: { fresh?: boolean } = {}): void {
  const lv = ui.levels()[i];
  S.mode = { kind: 'level', idx: i };
  const resumed = options.fresh ? null : savedProof(lv.id, () => Graph.fromLevel(lv));
  S.graph = resumed ? resumed.graph : Graph.fromLevel(lv);
  resetRun(resumed);
  // règle présentée d'abord : la première qu'introduit le niveau (ou son chapitre, pour un défi)
  S.focusRule = (lv.rules || [])[0] || (ui.chapterOf(lv).rules || [])[0] || null;
  S.save.cur = lv.id;
  ui.persist();
  ui.panels.renderAll();
  afterOpen(resumed);
  if (lv.announce && !S.save.seen.includes(lv.id)) {
    S.save.seen.push(lv.id);
    ui.persist();
    ui.dialogs.showAnnounce(lv);
  }
}

/** Clé d'un exercice du bac à sable (pour le retrouver dans « Mes exercices validés »). */
const sandboxKey = (premises: Formula[], goal: Formula): Store.CustomExercise => ({
  premises: premises.map((f) => L.show(f)),
  goal: L.show(goal),
});
const sameExercise = (a: Store.CustomExercise, b: Store.CustomExercise) => JSON.stringify(a) === JSON.stringify(b);

function startSandbox(premises: Formula[], goal: Formula, options: { fresh?: boolean } = {}): void {
  const key = sandboxKey(premises, goal);
  S.mode = { kind: 'sandbox', premises, goal, valid: Store.loadCustom().some((x) => sameExercise(x, key)) };
  const resumed = options.fresh ? null : savedProof(proofKey(), () => new Graph(premises, goal));
  S.graph = resumed ? resumed.graph : new Graph(premises, goal);
  resetRun(resumed);
  S.focusRule = null;
  ui.panels.renderAll();
  afterOpen(resumed);
}

/** « Recommencer » : remet le niveau dans son état de départ ; Ctrl + Z ramène la preuve effacée. */
function restart(): void {
  const before = ui.editing.snapshot();
  const past = S.history;
  const m = mode();
  if (m.kind === 'level') startLevel(m.idx, { fresh: true });
  else startSandbox(m.premises, m.goal, { fresh: true });
  // en revenant plus tard, on retrouve la preuve vierge (la preuve réussie reste consultable)
  Store.setProof(proofKey(), 'draft', S.graph.serialize());
  const g = S.graph;
  if (past.length || g.wires.length !== before.wires.length || g.order.length !== before.order.length) {
    S.history = past.concat([before]);
    ui.panels.renderHeader();
  }
}

function wipeProgress(): void {
  S.save.done = [];
  S.save.seen = [];
  Store.clear();
  Store.clearProofs();
  ui.persist();
  ui.overlays.closeModal();
  startLevel(0);
}

// ---------- Exporter / importer la progression ----------
/** Date et heure locales au format aammjjhhmmss (ex. 261216233405), pour nommer un fichier. */
function stamp(d: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()]
    .map(two)
    .join('');
}

/** Télécharge toute la sauvegarde (progression, preuves, exercices) dans un fichier .json. */
function exportProgress(): void {
  const blob = new Blob([JSON.stringify(Store.exportAll(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `atelier-deduction-${stamp(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  ui.toast(I.t('exported'));
}
/** Remplace la progression par une sauvegarde lue (Store.parseExport), puis reprend. */
function importProgress(backup: Store.Backup): void {
  if (!Store.importAll(backup)) {
    ui.toast(I.t('importFail'), true);
    return;
  }
  S.save = Store.load();
  if (S.save.lang) I.lang = S.save.lang;
  ui.overlays.closeModal();
  startLevel(startIndex());
  ui.toast(I.t('imported', { n: ui.levels().filter((_, i) => ui.isDone(i)).length }));
}

function setLanguage(lang: string): void {
  I.lang = lang;
  ui.persist();
  ui.panels.renderAll();
}

// ---------- Après chaque modification ----------
function changed(): void {
  const { canvas, geometry } = ui;
  canvas.render();
  for (let i = 0; i < MAX_FIT_PASSES && geometry.autoFit(); i++) canvas.render();
  if (geometry.clearGoal()) canvas.render();
  saveProof();
  ui.panels.renderHeader();
  if (!S.st.complete) {
    S.won = false;
    return;
  }
  if (S.won) return;
  S.won = true;
  S.newlyOpen = [];
  const m = mode();
  if (m.kind === 'sandbox') recordSandboxSuccess(m);
  else if (!ui.isDone(m.idx)) recordLevelSuccess(m.idx);
  ui.panels.renderHeader();
  if (!S.quietWin) setTimeout(ui.dialogs.showWin, config.winDelay);
}

/** Un exercice du bac à sable est validé quand il est démontré : on le garde. */
function recordSandboxSuccess(m: SandboxMode): void {
  const key = sandboxKey(m.premises, m.goal);
  m.newlyValid = !m.valid;
  m.valid = true;
  const mine = Store.loadCustom();
  if (!mine.some((x) => sameExercise(x, key))) {
    mine.unshift(key);
    Store.saveCustom(mine.slice(0, config.maxCustomExercises));
  }
  ui.panels.renderInfo();
}

function recordLevelSuccess(idx: number): void {
  const before = ui.unlockedIds();
  const baseBefore = LV.baseDone(ui.doneSet());
  S.save.done.push(ui.levels()[idx].id);
  // seuil d’ouverture des défis atteint pour la première fois : on les annoncera
  const { BONUS_NEWS } = ui.dialogs;
  if (!baseBefore && LV.baseDone(ui.doneSet()) && !S.save.seen.includes(BONUS_NEWS)) {
    S.save.seen.push(BONUS_NEWS);
    S.bonusNews = true;
  }
  ui.persist();
  const after = ui.unlockedIds();
  S.newlyOpen = ui.levels().filter((l) => after.has(l.id) && !before.has(l.id));
}

// ---------- Lancement ----------
/** Niveau où reprendre : le dernier ouvert, sinon le premier niveau obligatoire non réussi. */
function startIndex(): number {
  const levels = ui.levels();
  const cur = levels.findIndex((l) => l.id === S.save.cur);
  if (cur >= 0 && ui.isUnlocked(cur)) return cur;
  return Math.max(
    0,
    levels.findIndex((l, i) => ui.isUnlocked(i) && !ui.isDone(i) && !l.optional),
  );
}

function boot(): void {
  I.lang = S.save.lang || ((navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en');
  ui.input.install();
  startLevel(startIndex());
  // parcours déjà terminé avant que les défis existent : les annoncer une fois
  const { BONUS_NEWS } = ui.dialogs;
  if (LV.baseDone(ui.doneSet()) && !S.save.seen.includes(BONUS_NEWS) && !ui.overlays.isModalOpen()) {
    S.save.seen.push(BONUS_NEWS);
    ui.persist();
    ui.dialogs.showBonus(false);
  }
  if (LV.missing.length) {
    ui.toast('Niveaux introuvables : ' + LV.missing.map(I.esc).join(', '), true);
  }
}

export {
  boot,
  startLevel,
  startSandbox,
  restart,
  wipeProgress,
  exportProgress,
  importProgress,
  setLanguage,
  changed,
  hasSolution,
  loadSolution,
};

// Point d'entrée pour le débogage et les tests de bout en bout (tests/e2e) : window.ND.app.
export const app = {
  startLevel,
  startSandbox,
  refresh: changed,
  get graph() {
    return S.graph;
  },
};
