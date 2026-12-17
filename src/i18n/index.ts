/* =====================================================================
 * i18n/index.ts — Langue de l'interface et accès aux textes
 * ---------------------------------------------------------------------
 * Chaque langue a tous ses textes dans src/i18n/<langue>.ts (interface,
 * règles, preuve rédigée, conseils) ; src/i18n/tips.ts donne la liste
 * des conseils « Comment faire ». Ce module fournit l'objet I :
 *   I.t(clé, variables)   texte traduit, {nom} remplacé (échappé) ;
 *   I.list(clé)           liste de l'aide ou de la licence ;
 *   I.pick({fr, en})      champ bilingue d'un niveau ;
 *   I.ruleName/ruleDesc/ruleFormal/ruleLabel(id)  textes d'une règle ;
 *   I.tips, I.tipText(id) conseils « Comment faire » et leur texte ;
 *   I.lang                langue courante (lecture / écriture).
 * Repli : une clé absente dans la langue courante est prise en français.
 * Ajouter une langue : créer src/i18n/<langue>.ts et l'inscrire dans DATA.
 * ===================================================================== */
import { R } from '../rules.ts';
import { fr } from './fr.ts';
import { en } from './en.ts';
import { tips } from './tips.ts';
import type { TipId } from './tips.ts';
import type { HelpRow, LangData, RuleText } from './types.ts';

const DATA: Record<string, LangData> = { fr, en };
const FALLBACK = 'fr';
const LANGS = Object.keys(DATA);

let lang = FALLBACK;
const dict = (l = lang): LangData => DATA[l] || DATA[FALLBACK];
const raw = (key: string) => dict().strings[key] ?? dict(FALLBACK).strings[key];

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Échappe un texte pour l'insérer dans du HTML. */
const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/**
 * Texte de l'interface : {nom} est remplacé par vars.nom, échappé. Les textes eux-mêmes
 * peuvent contenir du HTML.
 */
function t(key: string, vars: Record<string, unknown> = {}): string {
  const s = raw(key) ?? key;
  if (typeof s !== 'string') return key;
  return s.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? esc(vars[k]) : '{' + k + '}'));
}
/** Liste de l'interface (aide, licence) : lignes [touche ou titre, explication]. */
function list(key: string): HelpRow[] {
  const s = raw(key);
  return Array.isArray(s) ? s : [];
}

/** Textes d'une règle dans la langue courante (repli : français). */
const ruleEntry = (id: string): RuleText =>
  dict().rules[id] || dict(FALLBACK).rules[id] || { name: id, desc: '', formal: '', proof: '' };

export const I = {
  esc,
  t,
  list,
  langs: LANGS,
  get lang(): string {
    return lang;
  },
  set lang(l: string) {
    if (LANGS.includes(l)) lang = l;
  },
  /** Conseils « Comment faire » (niveau d'apparition, mode), voir src/i18n/tips.ts. */
  tips,
  /** Texte d'un conseil dans la langue courante. */
  tipText: (id: TipId): string => dict().tips[id] ?? dict(FALLBACK).tips[id],
  /** Textes d'une langue (repli : français), pour la preuve rédigée. */
  data: (l: string): LangData => DATA[l] || DATA[FALLBACK],
  /** Champ bilingue { fr, en } → texte dans la langue courante. */
  pick: (obj: { [l: string]: unknown } | undefined | null): string => {
    const v = obj && (obj[lang] ?? obj[FALLBACK]);
    return typeof v === 'string' ? v : '';
  },
  /** Champ bilingue dont chaque langue donne un texte ou une liste de textes → liste. */
  pickList: (obj: Record<string, string | string[]> | undefined | null): string[] =>
    ([] as string[]).concat((obj && (obj[lang] ?? obj[FALLBACK])) || []),
  ruleName: (id: string) => ruleEntry(id).name,
  ruleDesc: (id: string) => ruleEntry(id).desc,
  ruleFormal: (id: string) => ruleEntry(id).formal,
  /** Sigle d'une boîte (∧I, ¬¬E…) : le même partout, sauf quelques sigles traduits (TE / LEM). */
  ruleLabel: (id: string) => ruleEntry(id).label || R[id].label,
};
