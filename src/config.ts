/* =====================================================================
 * config.ts — Réglages de l'atelier
 * ===================================================================== */

export const config = {
  // false (pour les élèves) : les niveaux s'ouvrent au fil de la progression.
  // true : tous les niveaux sont ouverts d'emblée (relecture, démonstration en classe).
  // Après un changement : npm run build.
  unlockAll: false,
  // nombre d'actions que « Annuler » (Ctrl + Z) peut défaire
  historyLimit: 300,
  // zoom de la zone de travail : bornes et pas (boutons, Ctrl + molette)
  zoom: { min: 0.4, max: 1.6, step: 0.1, minAutoFit: 0.5 },
  // décalage d'une copie collée (Ctrl + V) par rapport à l'original, en pixels
  pasteOffset: 30,
  // nombre maximal d'exercices du bac à sable gardés dans « Mes exercices validés »
  maxCustomExercises: 50,
  // délai avant la fenêtre de victoire, et avant la bulle d'aide d'une règle (ms)
  winDelay: 400,
  tipDelay: 250,
};
