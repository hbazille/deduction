// Remonter un « si… alors »
ND.addLevel({
  id: 'tollens',
  premises: ['A → B', '¬B'],
  goal: '¬A',
  rules: [],
  requires: ['nonContra'],
  title: {
    fr: 'Remonter un « si… alors »',
    en: 'Reasoning backwards along an “if… then”',
  },
  text: {
    fr: 'Si A entraîne B et que B est faux, alors A est faux.',
    en: 'If A implies B and B is false, then A is false.',
  },
  hint: {
    fr: ['Réfutez A : que donnerait A, avec A → B ?'],
    en: ['Refute A: what would A yield, together with A → B?'],
  },
  more: {
    fr: 'Ce raisonnement porte le nom de <i>modus tollens</i>.',
    en: 'This reasoning is called <i>modus tollens</i>.',
  },
});
