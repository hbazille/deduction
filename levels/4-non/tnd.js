// Défi : A ou non A
ND.addLevel({
  id: 'tnd',
  premises: [],
  goal: 'A ∨ ¬A',
  rules: [],
  requires: ['absurd'],
  title: {
    fr: 'Défi : A ou non A',
    en: 'Challenge: A or not A',
  },
  text: {
    fr: "Aucune des deux boîtes ∨I ne convient directement. Il faut raisonner par l'absurde sur l'énoncé tout entier.",
    en: 'Neither ∨I box works directly. One must reason by contradiction on the entire statement.',
  },
  hint: {
    fr: [
      "Ce niveau peut être résolu avec deux preuves par l'absurde imbriquées.",
      'La première suppose ¬(A ∨ ¬A) ; la seconde réfute A.',
    ],
    en: [
      'This level can be solved with two nested proofs by contradiction.',
      'The first assumes ¬(A ∨ ¬A); the second refutes A.',
    ],
  },
  more: {
    fr: "C'est le principe du <i>tiers exclu</i> : une affirmation est vraie ou fausse, sans troisième possibilité.",
    en: 'This is the law of <i>excluded middle</i>: a statement is either true or false, with no third possibility.',
  },
});
