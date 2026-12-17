// Exploiter un « et »
ND.addLevel({
  id: 'andE',
  premises: ['A ∧ B'],
  goal: 'B',
  rules: ['andE1', 'andE2'],
  requires: ['unplug'],
  title: {
    fr: 'Exploiter un « et »',
    en: 'Using an “and”',
  },
  text: {
    fr: "Lorsque l'on sait `φ ∧ ψ`, on sait en particulier `φ` (boîte <b>∧E₁</b>, qui retient la partie gauche) et `ψ` (boîte <b>∧E₂</b>, qui retient la partie droite). Écrivez la formule d'entrée de la boîte : sa sortie s'en déduit selon la règle.",
    en: "When `φ ∧ ψ` is known, `φ` is known in particular (box <b>∧E₁</b>, which keeps the left part), and so is `ψ` (box <b>∧E₂</b>, which keeps the right part). Write the box's input formula: its output follows from the rule.",
  },
  hint: {
    fr: ["Quelle boîte permet de récupérer le côté droit d'un « et » ?"],
    en: ['Which box extracts the right-hand side of an “and”?'],
  },
  more: {
    fr: "∧E signifie « élimination de la conjonction » : on exploite un « et » pour en extraire l'une des deux parties.",
    en: '∧E means “conjunction elimination”: an “and” is used to extract one of its two parts.',
  },
});
