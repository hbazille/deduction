// Raisonner par disjonction de cas
ND.addLevel({
  id: 'orE',
  premises: ['A ∨ B'],
  goal: 'B ∨ A',
  rules: ['orE'],
  requires: ['orI'],
  title: {
    fr: 'Raisonner par disjonction de cas',
    en: 'Reasoning by cases',
  },
  text: {
    fr: "Pour exploiter `φ ∨ ψ`, on raisonne par cas : on établit la conclusion en supposant `φ`, puis on l'établit en supposant `ψ`. Dans les deux cas, on aboutit au même résultat. La boîte <b>∨E</b> comporte une entrée pour le « ou » et deux cadres côte à côte.",
    en: 'To use `φ ∨ ψ`, one reasons by cases: the conclusion is established assuming `φ`, then established assuming `ψ`. Both cases lead to the same result. The <b>∨E</b> box has an input for the “or” and two frames side by side.',
  },
  hint: {
    fr: [
      'Raisonnez par cas sur A ∨ B : dans chaque cas, il faut obtenir B ∨ A.',
      'Dans le premier cas, A est le côté droit de B ∨ A ; dans le second, B en est le côté gauche.',
    ],
    en: [
      'Reason by cases on A ∨ B: in each case, you must obtain B ∨ A.',
      'In the first case, A is the right-hand side of B ∨ A; in the second, B is its left-hand side.',
    ],
  },
  more: {
    fr: '∨E signifie « élimination de la disjonction ».',
    en: '∨E means “disjunction elimination”.',
  },
});
