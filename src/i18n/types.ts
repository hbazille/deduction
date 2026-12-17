/* =====================================================================
 * i18n/types.ts — Forme des fichiers de textes (une langue = un LangData)
 * ===================================================================== */

import type { TipId } from './tips.ts';

/** Liste de l'aide : [touche ou geste, explication]. */
export type HelpRow = [string, string];
/** Phrases de la preuve rédigée pour une règle à cadre (start, end, cases…). */
export type FramePhrases = Record<string, string>;
export interface RuleText {
  name: string;
  desc: string;
  formal: string;
  /** sigle traduit, à la place du symbole (TE / LEM) */
  label?: string;
  /** phrase de la preuve rédigée : une chaîne, ou des phrases pour une règle à cadre */
  proof: string | FramePhrases;
}
export interface LangData {
  /** textes de l'interface ; quelques entrées sont des listes (aide, licence) */
  strings: Record<string, string | HelpRow[]>;
  rules: Record<string, RuleText>;
  /** phrases générales de la preuve rédigée */
  proof: Record<string, string>;
  /** texte de chaque conseil « Comment faire » (tous obligatoires, voir tips.ts) */
  tips: Record<TipId, string>;
}
