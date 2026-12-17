// Défi : la loi de Peirce
ND.addLevel({
  id: 'peirce',
  premises: [],
  goal: '((A → B) → A) → A',
  rules: [],
  requires: ['absurd'],
  optional: true,
  title: {
    fr: 'Défi : la loi de Peirce',
    en: "Challenge: Peirce's law",
  },
  text: {
    fr: 'Un énoncé qui ne contient aucune négation… et dont la démonstration en exige pourtant une.',
    en: 'A statement containing no negation… whose proof nonetheless requires one.',
  },
  hint: {
    fr: [
      "Supposez (A → B) → A, puis démontrez A par l'absurde.",
      "En supposant ¬A, on peut démontrer A → B, puis appliquer l'hypothèse.",
    ],
    en: [
      'Assume (A → B) → A, then prove A by contradiction.',
      'Assuming ¬A, one can prove A → B, then apply the hypothesis.',
    ],
  },
  more: {
    fr: "Elle doit son nom au logicien Charles S. Peirce ; elle n'est démontrable qu'en logique classique.",
    en: 'It is named after the logician Charles S. Peirce; it is provable only in classical logic.',
  },
});
