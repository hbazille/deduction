// Du « ou » au « si… alors »
ND.addLevel({
  id: 'orToImp',
  premises: ['¬A ∨ B'],
  goal: 'A → B',
  rules: [],
  requires: ['exfalso'],
  title: {
    fr: 'Du « ou » au « si… alors »',
    en: 'From “or” to “if… then”',
  },
  text: {
    fr: "« Si A, alors B » et « non A, ou B » disent la même chose : l'implication n'est fausse que si A est vrai et B faux. Ce niveau en démontre un sens ; un autre niveau démontre la réciproque.",
    en: '“If A, then B” and “not A, or B” say the same thing: the implication is false only when A is true and B is false. This level proves one direction; another level proves the converse.',
  },
  hint: {
    fr: [
      'Supposez A, puis raisonnez par cas sur ¬A ∨ B.',
      "Dans le cas ¬A, l'hypothèse A mène à une contradiction ; or, d'une contradiction, on peut conclure B.",
    ],
    en: [
      'Assume A, then reason by cases on ¬A ∨ B.',
      'In the case ¬A, the assumption A leads to a contradiction; and from a contradiction, B follows.',
    ],
  },
  more: {
    fr: "Ce sens ne demande pas de raisonnement par l'absurde : il est valable aussi en logique intuitionniste.",
    en: 'This direction needs no proof by contradiction: it also holds in intuitionistic logic.',
  },
});
