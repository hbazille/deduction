// Permuter les suppositions
ND.addLevel({
  id: 'swap',
  premises: ['A → B → C'],
  goal: 'B → A → C',
  rules: [],
  requires: ['weak', 'syll'],
  title: {
    fr: 'Permuter les suppositions',
    en: 'Swapping the assumptions',
  },
  text: {
    fr: "Avec →I et →E uniquement. L'ordre dans lequel les suppositions sont faites est sans importance.",
    en: 'With →I and →E only. The order in which the assumptions are made is irrelevant.',
  },
  hint: {
    fr: ['Supposez B, puis A ; il reste à obtenir C.', "Avec A, l'hypothèse donne B → C ; avec B, on obtient C."],
    en: ['Assume B, then A; it remains to obtain C.', 'With A, the hypothesis yields B → C; with B, we get C.'],
  },
});
