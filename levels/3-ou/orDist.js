// Distributivité du « et » sur le « ou »
ND.addLevel({
  id: 'orDist',
  premises: ['A ∧ (B ∨ C)'],
  goal: '(A ∧ B) ∨ (A ∧ C)',
  rules: [],
  requires: ['cases'],
  title: {
    fr: 'Distributivité du « et » sur le « ou »',
    en: 'Distributing “and” over “or”',
  },
  text: {
    fr: 'Un exercice plus long, mêlant « et » et « ou ». Il convient de raisonner par cas avant de choisir un côté.',
    en: 'A longer exercise combining “and” and “or”. One should reason by cases before choosing a side.',
  },
  hint: {
    fr: [
      'Isolez B ∨ C, puis raisonnez par cas.',
      'Dans chaque cas, formez A ∧ B ou A ∧ C, puis ajoutez le « ou » du bon côté.',
    ],
    en: [
      'Isolate B ∨ C, then reason by cases.',
      'In each case, form A ∧ B or A ∧ C, then add the “or” on the correct side.',
    ],
  },
  more: {
    fr: "On dit que le « et » est <i>distributif</i> sur le « ou », comme la multiplication l'est sur l'addition.",
    en: 'One says that “and” <i>distributes</i> over “or”, as multiplication does over addition.',
  },
});
