// Non vrai et faux à la fois
ND.addLevel({
  id: 'nonContra',
  premises: [],
  goal: '¬(A ∧ ¬A)',
  rules: [],
  requires: ['notI'],
  title: {
    fr: 'Non vrai et faux à la fois',
    en: 'Not both true and false',
  },
  text: {
    fr: 'Sans hypothèse. Une affirmation ne saurait être à la fois vraie et fausse.',
    en: 'No hypothesis. A statement cannot be both true and false.',
  },
  hint: {
    fr: ['Réfutez A ∧ ¬A : supposez-le, et trouvez une contradiction.'],
    en: ['Refute A ∧ ¬A: assume it, and find a contradiction.'],
  },
  more: {
    fr: "C'est le <i>principe de non-contradiction</i>.",
    en: 'This is the <i>principle of non-contradiction</i>.',
  },
});
