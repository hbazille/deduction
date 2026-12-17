/* =====================================================================
 * storage.ts — Sauvegarde : progression, preuves, exercices du bac à sable
 * ---------------------------------------------------------------------
 * Cookie « nd_progress » = JSON { v, done:[ids], seen:[ids d'annonces vues], lang, cur,
 *   wiresBehind (option « fils en retrait ») }
 * Copie de secours dans localStorage (certains contextes, comme un
 * fichier ouvert en file:// ou une iframe isolée, refusent les cookies).
 * localStorage « nd_proofs » : preuves enregistrées ; « nd_custom » :
 * exercices validés du bac à sable. exportAll / importAll regroupent le
 * tout dans un fichier, pour changer de navigateur ou d'appareil.
 * ===================================================================== */
import type { SavedGraph } from './graph.ts';

/** Progression : niveaux réussis, annonces vues, langue, dernier niveau ouvert, options. */
export interface Progress {
  v: number;
  done: string[];
  seen: string[];
  lang: string | null;
  cur: string | null;
  wiresBehind: boolean;
}
/** Preuves d'un niveau : en cours (draft) et réussie (solution). */
export interface ProofEntry {
  draft?: SavedGraph;
  solution?: SavedGraph;
  at?: number;
}
/** Exercice validé du bac à sable. */
export interface CustomExercise {
  premises: string[];
  goal: string;
}
export interface Backup {
  progress: Progress;
  proofs: Record<string, ProofEntry>;
  custom: CustomExercise[];
}
type Json = Record<string, unknown>;

const KEY = 'nd_progress';
const MAX_AGE = 60 * 60 * 24 * 365; // un an

const empty = (): Progress => ({ v: 1, done: [], seen: [], lang: null, cur: null, wiresBehind: false });

function readCookie(): Json | null {
  try {
    const m = document.cookie.match(new RegExp('(?:^|; )' + KEY + '=([^;]*)'));
    return m ? JSON.parse(decodeURIComponent(m[1])) : null;
  } catch {
    return null;
  }
}
function readLocal(): Json | null {
  try {
    const v = localStorage.getItem(KEY);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}

function load(): Progress {
  const d = readCookie() || readLocal();
  if (!d || typeof d !== 'object') return empty();
  // niveaux renommés : l'ancien identifiant compte pour le nouveau
  const RENAMED: Record<string, string> = { raa: 'dne' };
  const ids = (a: unknown) => strings(a).map((x) => RENAMED[x] || x);
  const cur = typeof d.cur === 'string' ? RENAMED[d.cur] || d.cur : null;
  return Object.assign(empty(), d, { done: ids(d.done), seen: ids(d.seen), cur });
}

function save(data: Progress): void {
  const json = JSON.stringify(data);
  try {
    document.cookie = KEY + '=' + encodeURIComponent(json) + '; max-age=' + MAX_AGE + '; path=/; SameSite=Lax';
  } catch {
    /* cookies indisponibles */
  }
  try {
    localStorage.setItem(KEY, json);
  } catch {
    /* idem */
  }
}

function clear(): void {
  // stockage indisponible (navigation privée, file:// sur certains navigateurs) : rien à effacer
  try {
    document.cookie = KEY + '=; max-age=0; path=/; SameSite=Lax';
  } catch {
    /* ignoré */
  }
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignoré */
  }
}

// Exercices du bac à sable validés (démontrés) : [{ premises:[texte], goal:texte }].
// Gardés dans le stockage local du navigateur (un cookie serait trop petit pour une liste).
const CKEY = 'nd_custom';
function loadCustom(): CustomExercise[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CKEY) || '[]');
    return Array.isArray(v) ? v.filter(isExercise) : [];
  } catch {
    return [];
  }
}
function saveCustom(list: CustomExercise[]): void {
  try {
    localStorage.setItem(CKEY, JSON.stringify(list));
  } catch {
    /* stockage indisponible */
  }
}

// Preuves enregistrées, par niveau (ou par exercice du bac à sable) :
//   { [clé]: { draft: preuve en cours, solution: preuve réussie, at: date } }
// Chaque preuve est au format de Graph#serialize. Stockage local du navigateur uniquement.
const PKEY = 'nd_proofs';
function loadProofs(): Record<string, ProofEntry> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(PKEY) || '{}');
    return isPlainObject(v) ? (v as Record<string, ProofEntry>) : {};
  } catch {
    return {};
  }
}
function writeProofs(all: Record<string, ProofEntry>): boolean {
  try {
    localStorage.setItem(PKEY, JSON.stringify(all));
    return true;
  } catch {
    return false; // stockage plein ou indisponible : la preuve n'est pas gardée
  }
}
/** Preuve enregistrée pour une clé : { draft, solution } (chacune éventuellement absente). */
const getProof = (key: string): ProofEntry => loadProofs()[key] || {};
/** Enregistre (data) ou efface (null) la preuve en cours ('draft') ou réussie ('solution'). */
function setProof(key: string, slot: 'draft' | 'solution', data: SavedGraph | null): boolean {
  const all = loadProofs();
  const entry: ProofEntry = { ...(all[key] || {}) };
  if (data) entry[slot] = data;
  else delete entry[slot];
  if (entry.draft || entry.solution) all[key] = { ...entry, at: Date.now() };
  else delete all[key];
  return writeProofs(all);
}
function clearProofs(): void {
  try {
    localStorage.removeItem(PKEY);
  } catch {
    /* ignoré */
  }
}

// ---------- Fichier de sauvegarde (exporter / importer) ----------
const FILE_APP = 'atelier-deduction-naturelle';
const FILE_FORMAT = 1;

/** Toute la sauvegarde, prête à être écrite dans un fichier. */
function exportAll() {
  return {
    app: FILE_APP,
    format: FILE_FORMAT,
    exportedAt: new Date().toISOString(),
    progress: load(),
    proofs: loadProofs(),
    custom: loadCustom(),
  };
}

function isPlainObject(x: unknown): x is Json {
  return !!x && typeof x === 'object' && !Array.isArray(x);
}
function isExercise(x: unknown): x is CustomExercise {
  return (
    isPlainObject(x) &&
    Array.isArray(x.premises) &&
    x.premises.every((f) => typeof f === 'string') &&
    typeof x.goal === 'string'
  );
}
function strings(a: unknown): string[] {
  return Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : [];
}

/**
 * Lit un fichier de sauvegarde (objet issu de JSON.parse). Renvoie la sauvegarde nettoyée
 * { progress, proofs, custom }, ou null si ce n'est pas une sauvegarde de l'atelier.
 * Rien n'est écrit : voir importAll.
 */
function parseExport(data: unknown): Backup | null {
  if (!isPlainObject(data) || data.app !== FILE_APP || data.format !== FILE_FORMAT) return null;
  if (!isPlainObject(data.progress)) return null;
  const p = data.progress;
  const progress: Progress = {
    ...empty(),
    done: strings(p.done),
    seen: strings(p.seen),
    lang: typeof p.lang === 'string' ? p.lang : null,
    cur: typeof p.cur === 'string' ? p.cur : null,
    wiresBehind: p.wiresBehind === true,
  };
  // preuves : chaque preuve est revérifiée à l'ouverture de son niveau (Graph.restore)
  const proofs: Record<string, ProofEntry> = {};
  if (isPlainObject(data.proofs)) {
    for (const [key, entry] of Object.entries(data.proofs)) {
      if (!isPlainObject(entry)) continue;
      const kept: ProofEntry = {};
      if (isPlainObject(entry.draft)) kept.draft = entry.draft as unknown as SavedGraph;
      if (isPlainObject(entry.solution)) kept.solution = entry.solution as unknown as SavedGraph;
      if (kept.draft || kept.solution) proofs[key] = { ...kept, at: Number(entry.at) || Date.now() };
    }
  }
  const custom = (Array.isArray(data.custom) ? data.custom : []).filter(isExercise);
  return { progress, proofs, custom };
}

/** Remplace toute la sauvegarde par celle lue avec parseExport. Renvoie false si l'écriture échoue. */
function importAll(backup: Backup): boolean {
  save(backup.progress);
  saveCustom(backup.custom);
  return writeProofs(backup.proofs);
}

export {
  load,
  save,
  clear,
  loadCustom,
  saveCustom,
  getProof,
  setProof,
  clearProofs,
  exportAll,
  parseExport,
  importAll,
};
