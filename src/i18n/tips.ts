/* =====================================================================
 * i18n/tips.ts — Conseils « Comment faire » : la liste, sans les textes
 * ---------------------------------------------------------------------
 * Chaque conseil apparaît à partir du premier niveau où il sert :
 *   id     : clé de son texte, dans la rubrique tips de chaque langue (fr.ts, en.ts…) ;
 *   from   : identifiant de ce niveau (le conseil vaut pour lui et ceux qui en dépendent) ;
 *   manual : true → seulement en mode « formules à écrire » (chapitre 1),
 *            false → seulement hors de ce mode ; absent → toujours.
 * Ajouter un conseil : une entrée ici, puis son texte dans chaque langue
 * (TypeScript signale une langue où il manque).
 * ===================================================================== */

export interface TipDef {
  id: string;
  from?: string;
  manual?: boolean;
}

const TIPS = [
  { id: 'save', from: 'andI' },
  { id: 'wire', from: 'hyp' },
  { id: 'place', from: 'andI' },
  { id: 'writeFormula', from: 'andI', manual: true },
  { id: 'autoFill', from: 'impI', manual: false },
  { id: 'unplug', from: 'unplug' },
  { id: 'frameScope', from: 'impI' },
  { id: 'moveResize', from: 'frameIn' },
  { id: 'multiSelect', from: 'group' },
] as const satisfies readonly TipDef[];

/** Identifiant d'un conseil. */
export type TipId = (typeof TIPS)[number]['id'];
/** Les conseils, dans l'ordre d'affichage. */
export const tips: readonly (TipDef & { id: TipId })[] = TIPS;
