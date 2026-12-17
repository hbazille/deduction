/* =====================================================================
 * ui/context.ts — État partagé de l'interface et petits outils communs
 * ---------------------------------------------------------------------
 * L'interface est découpée en modules (src/ui/*.ts), reliés par l'objet
 * ui (src/app.ts y rattache chaque module). Ils partagent :
 *   ui.state  l'état courant (niveau, preuve, sélection, zoom…) ;
 *   ui.dom    les éléments fixes de la page ;
 *   ui.*      les fonctions de chaque module (ui.canvas, ui.panels…).
 * Un module n'appelle les autres qu'au moment de l'exécution (jamais au
 * chargement), par ui : les modules ne s'importent pas entre eux, sauf
 * pour les types.
 * ===================================================================== */
import * as RU from '../rules.ts';
import { I } from '../i18n/index.ts';
import type * as Canvas from './canvas.ts';
import type * as Dialogs from './dialogs.ts';
import type * as Editing from './editing.ts';
import type * as Geometry from './geometry.ts';
import type * as Input from './input.ts';
import type * as LevelMap from './levelmap.ts';
import type * as Main from './main.ts';
import type * as Overlays from './overlays.ts';
import type * as Panels from './panels.ts';
import * as Store from '../storage.ts';
import type { Progress } from '../storage.ts';
import type { Graph, GraphData, Solution, Status, Box, Wire, EngineError } from '../graph.ts';
import type { Level, Chapter } from '../levels.ts';
import type { Formula } from '../logic.ts';
import type { Drag } from './input.ts';
import { LV } from '../levels.ts';
import { config } from '../config.ts';

/** Élément de la page (supposé présent : éléments fixes de index.html, ou juste rendus). */
const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T =>
  root.querySelector(selector) as T;

/** Éléments fixes de la page (voir index.html). */
const dom = {
  canvas: $('#canvas'),
  wires: $<SVGSVGElement>('#wires'),
  sizer: $('#sizer'),
  world: $('#world'),
  boxes: $('#boxes'),
  wireX: $('#wireX'),
  marquee: $('#marquee'),
  palette: $('#palette'),
  info: $('#info'),
  tip: $('#tip'),
  menu: $('#ctxMenu'),
  toast: $('#toast'),
  modal: $('#modal'),
  modalCard: $('#modalCard'),
};

/**
 * État de l'interface. Le graphe (la preuve en cours) est remplacé à chaque niveau et à
 * chaque annulation ; sol et st sont recalculés à chaque rendu (formules, erreurs, statut).
 */
export type Mode =
  | { kind: 'level'; idx: number }
  | { kind: 'sandbox'; premises: Formula[]; goal: Formula; valid: boolean; newlyValid?: boolean };
export type Selection = { kind: 'box'; ids: Set<string> } | { kind: 'wire'; id: string };
export interface Point {
  x: number;
  y: number;
}
/** Rectangle dans les coordonnées du monde (avant zoom). */
export interface Rect extends Point {
  w: number;
  h: number;
}
/** Boîtes copiées (Ctrl + C) : boîtes, fils intérieurs, formules imposées. */
export interface Clipboard {
  boxes: Box[];
  wires: Omit<Wire, 'id'>[];
}
interface State {
  save: Progress;
  mode: Mode | null;
  graph: Graph;
  sol: Solution;
  st: Status;
  history: GraphData[];
  won: boolean;
  quietWin: boolean;
  newlyOpen: Level[];
  bonusNews: boolean;
  hint: { open: boolean; step: number };
  sel: Selection | null;
  focusRule: string | null;
  infoShown: string | null | undefined;
  zoom: number;
  shown: Set<string>;
  needCenter: boolean;
  conflictWires: Set<string>;
  tempWire: { a: Point; b: Point } | null;
  drag: Drag | null;
  clipboard: Clipboard | null;
  pasteCount: number;
  seekKey: string | null;
}
const state: State = {
  save: Store.load(),
  mode: null,
  // graph, sol, st : posés par le premier niveau ouvert (main.startLevel), avant tout rendu
  graph: null as unknown as Graph,
  sol: null as unknown as Solution,
  st: null as unknown as Status,
  history: [], // instantanés pour « Annuler » (voir editing.snapshot)
  won: false,
  quietWin: false, // annulation vers une preuve finie : pas de nouvelle fenêtre de victoire
  newlyOpen: [], // niveaux ouverts par la dernière réussite
  bonusNews: false, // annoncer les défis à la prochaine victoire
  hint: { open: false, step: 1 }, // indices : ouverts ? combien dévoilés ?
  sel: null, // { kind: 'box', ids: Set } | { kind: 'wire', id }
  focusRule: null, // dernière règle survolée dans la palette
  infoShown: undefined, // règle décrite dans le panneau de droite
  zoom: 1,
  shown: new Set(), // boîtes déjà affichées (seules les nouvelles sont animées)
  needCenter: false, // centrer la preuve au prochain rendu
  conflictWires: new Set(), // fils surlignés : ceux qu'une formule saisie obligerait à retirer
  tempWire: null, // fil en cours de tracé : { a: {x, y}, b: {x, y} }
  drag: null, // geste en cours (voir ui/input.ts)
  clipboard: null, // boîtes copiées (Ctrl + C)
  pasteCount: 0,
  seekKey: null, // dernière entrée montrée par « Entrée à justifier » (boîte/port)
};

// ---------- Textes ----------
/** Formule mise en forme (police mathématique). */
const fm = (s: string) => `<span class="fm">${I.esc(s)}</span>`;
/** Texte de niveau : les formules entre accents graves sont mises en forme. */
const rich = (s: string) => s.replace(/`([^`]+)`/g, (_, f) => fm(f));
/** Message d'erreur du moteur ({ err, args }) dans la langue courante. */
const errMsg = (r: EngineError) => I.t(r.err, r.args || {});

let toastTimer: ReturnType<typeof setTimeout> | undefined;
/** Message bref en bas de l'écran. */
function toast(html: string, isError = false): void {
  dom.toast.innerHTML = html;
  dom.toast.className = 'toast show' + (isError ? ' err' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (dom.toast.className = 'toast'), isError ? 4500 : 2200);
}

// ---------- Niveaux et progression ----------
const levels = () => LV.levels;
const persist = () => {
  state.save.lang = I.lang;
  Store.save(state.save);
};
const doneSet = () => new Set(state.save.done);
const isDone = (i: number) => state.save.done.includes(levels()[i].id);
/** Déblocage selon le graphe des prérequis (levels/README.md) ; un niveau réussi reste ouvert. */
const isUnlocked = (i: number) => config.unlockAll || isDone(i) || LV.isUnlocked(levels()[i].id, doneSet());
const unlockedIds = () =>
  new Set(
    levels()
      .filter((_, i) => isUnlocked(i))
      .map((l) => l.id),
  );
const currentLevel = () => (state.mode && state.mode.kind === 'level' ? levels()[state.mode.idx] : null);
const chapterOf = (lv: Level): Chapter => LV.chapters.find((c) => c.id === lv.ch)!;

/** Niveau conseillé après « from » : le premier ouvert et non réussi (obligatoire d'abord). */
function nextIdx(from: number): number {
  const order = levels().map((_, i) => i);
  const after = order.slice(from + 1).concat(order.slice(0, from + 1));
  const open = after.filter((i) => isUnlocked(i) && !isDone(i) && i !== from);
  return open.find((i) => !levels()[i].optional) ?? open[0] ?? -1;
}

/** Règles de la palette : celles du niveau et de ses ancêtres (toutes dans le bac à sable). */
function rulesAvailable(): string[] {
  const lv = currentLevel();
  if (!lv) return RU.ORDER.slice();
  const set = LV.rulesFor(lv.id);
  return RU.ORDER.filter((r) => set.has(r));
}
/** Règles introduites par le niveau courant (badge « nouveau »). */
const newRules = (): string[] => currentLevel()?.rules ?? [];

// ---------- Sélection ----------
const isFixedBox = (b: Box) => b.rule === 'prem' || b.rule === 'goal';
const selBoxes = (): Set<string> => (state.sel && state.sel.kind === 'box' ? state.sel.ids : new Set());
const isSelBox = (id: string) => selBoxes().has(id);
const selectBoxes = (ids: Set<string>) => {
  state.sel = ids.size ? { kind: 'box', ids } : null;
};
/** Boîtes supprimables de la sélection (hypothèses et formule à montrer ne le sont pas). */
const deletableSel = () => [...selBoxes()].filter((id) => state.graph.boxes[id] && !isFixedBox(state.graph.boxes[id]));

/**
 * Règle décrite dans le panneau de droite : celle de la boîte sélectionnée, si une seule
 * boîte de règle l'est ; sinon la dernière règle survolée dans la palette.
 */
function infoRule(): string | null {
  if (state.sel && state.sel.kind === 'box' && state.sel.ids.size === 1) {
    const b = state.graph.boxes[[...state.sel.ids][0]];
    if (b && RU.R[b.rule]) return b.rule;
  }
  return state.focusRule;
}

/** Fonctions des modules de l'interface, rattachées à ui au démarrage (voir src/app.ts). */
export interface UiModules {
  canvas: typeof Canvas;
  dialogs: typeof Dialogs;
  editing: typeof Editing;
  geometry: typeof Geometry;
  input: typeof Input;
  levelMap: typeof LevelMap;
  main: typeof Main;
  overlays: typeof Overlays;
  panels: typeof Panels;
}

const base = {
  state,
  dom,
  $,
  fm,
  rich,
  errMsg,
  toast,
  levels,
  persist,
  doneSet,
  isDone,
  isUnlocked,
  unlockedIds,
  currentLevel,
  chapterOf,
  nextIdx,
  rulesAvailable,
  newRules,
  isFixedBox,
  selBoxes,
  isSelBox,
  selectBoxes,
  deletableSel,
  infoRule,
};
/** L'interface : état, éléments de la page, outils communs et modules. */
export const ui = base as typeof base & UiModules;
