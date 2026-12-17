// Nier un « pour tout »
ND.addLevel({
  id: 'notAll',
  premises: ['¬∀x P(x)'],
  goal: '∃x ¬P(x)',
  rules: [],
  requires: ['exAll', 'notEx'],
  optional: true,
  title: {
    fr: 'Nier un « pour tout »',
    en: 'Negating a “for all”',
  },
  text: {
    fr: "Si « pour tout x, P(x) » est faux, alors il existe un x pour lequel P(x) est faux. Il faut raisonner par l'absurde… à deux reprises.",
    en: 'If “for all x, P(x)” is false, then there is an x for which P(x) is false. Proof by contradiction is required… twice.',
  },
  hint: {
    fr: [
      "Ce niveau peut être résolu avec deux preuves par l'absurde imbriquées.",
      'La première suppose ¬∃x ¬P(x) ; la seconde, pour un objet y quelconque, suppose ¬P(y).',
    ],
    en: [
      'This level can be solved with two nested proofs by contradiction.',
      'The first assumes ¬∃x ¬P(x); the second, for an arbitrary object y, assumes ¬P(y).',
    ],
  },
  more: {
    fr: "Ce résultat n'est valable qu'en logique classique.",
    en: 'This result holds only in classical logic.',
  },
});
