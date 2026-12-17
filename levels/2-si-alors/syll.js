// Enchaîner les « si… alors »
ND.addLevel({
  id: 'syll',
  premises: ['A → B', 'B → C'],
  goal: 'A → C',
  rules: [],
  requires: ['group'],
  title: {
    fr: 'Enchaîner les « si… alors »',
    en: 'Chaining “if… then”s',
  },
  text: {
    fr: 'Si A entraîne B, et si B entraîne C, alors A entraîne C. Commencez par le cadre →I, puis employez deux fois →E.',
    en: 'If A implies B, and B implies C, then A implies C. Begin with the →I frame, then use →E twice.',
  },
  hint: {
    fr: ["Supposez A ; il s'agit alors d'atteindre C.", 'Dans le cadre, passez de A à B, puis de B à C.'],
    en: ['Assume A; the task is then to reach C.', 'Inside the frame, go from A to B, then from B to C.'],
  },
  more: {
    fr: 'Ce raisonnement est un <i>syllogisme</i>.',
    en: 'This reasoning is a <i>syllogism</i>.',
  },
});
