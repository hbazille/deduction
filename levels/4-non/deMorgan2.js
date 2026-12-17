// « Non A » ou « non B »
ND.addLevel({
  id: 'deMorgan2',
  premises: ['¬A ∨ ¬B'],
  goal: '¬(A ∧ B)',
  rules: [],
  requires: ['deMorgan'],
  optional: true,
  title: {
    fr: '« Non A » ou « non B »',
    en: '“Not A” or “not B”',
  },
  text: {
    fr: 'Si A est faux ou si B est faux, alors « A et B » est faux. La négation et le raisonnement par cas interviennent ensemble.',
    en: 'If A is false or B is false, then “A and B” is false. Negation and reasoning by cases come together.',
  },
  hint: {
    fr: [
      'Réfutez A ∧ B.',
      'Sous cette hypothèse, raisonnez par cas sur ¬A ∨ ¬B : chaque cas mène à une contradiction.',
    ],
    en: ['Refute A ∧ B.', 'Under this assumption, reason by cases on ¬A ∨ ¬B: each case leads to a contradiction.'],
  },
  more: {
    fr: 'Une autre loi de De Morgan.',
    en: "Another of De Morgan's laws.",
  },
});
