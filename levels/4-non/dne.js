// Éliminer une double négation
ND.addLevel({
  id: 'dne',
  premises: ['¬¬A'],
  goal: 'A',
  rules: ['notNotE'],
  requires: ['exfalso'],
  title: {
    fr: 'Éliminer une double négation',
    en: 'Eliminating a double negation',
  },
  text: {
    fr: "Affirmer qu'il est faux que `φ` soit faux, c'est affirmer `φ` : de `¬¬φ`, la boîte <b>¬¬E</b> permet de conclure `φ`. Le niveau suivant montre à quoi elle sert.",
    en: 'To assert that it is false that `φ` is false is to assert `φ`: from `¬¬φ`, the <b>¬¬E</b> box concludes `φ`. The next level shows what it is used for.',
  },
  hint: {
    fr: ['Une seule boîte suffit.'],
    en: ['A single box is enough.'],
  },
  more: {
    fr: "¬¬E est l'élimination de la double négation. Cette règle est propre à la logique <i>classique</i> : la logique <i>intuitionniste</i> la rejette, car elle permet d'affirmer l'existence d'un objet sans le construire. Le raisonnement par l'absurde s'en déduit (niveau suivant).",
    en: '¬¬E is double negation elimination. This rule belongs to <i>classical</i> logic: <i>intuitionistic</i> logic rejects it, because it allows one to assert that an object exists without constructing it. Proof by contradiction follows from it (next level).',
  },
});
