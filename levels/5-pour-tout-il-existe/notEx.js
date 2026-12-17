// « Il n'existe pas » et « pour tout… non »
ND.addLevel({
  id: 'notEx',
  premises: ['¬∃x P(x)'],
  goal: '∀x ¬P(x)',
  rules: [],
  requires: ['exI', 'allI'],
  title: {
    fr: "« Il n'existe pas » et « pour tout… non »",
    en: '“There is no” and “for all… not”',
  },
  text: {
    fr: 'Si aucun objet ne possède la propriété P, alors aucun objet pris individuellement ne la possède : pour tout x, non P(x).',
    en: 'If no object has property P, then no individual object has it: for all x, not P(x).',
  },
  hint: {
    fr: ['Prenez un objet y quelconque, et réfutez P(y).', 'Si y vérifiait P, il existerait un x tel que P(x).'],
    en: ['Take an arbitrary object y, and refute P(y).', 'If y satisfied P, there would exist an x such that P(x).'],
  },
});
