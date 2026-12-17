// L'un implique l'autre
ND.addLevel({
  id: 'eitherImp',
  premises: [],
  goal: '(A → B) ∨ (B → A)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : la formule du tiers exclu : A ∨ ¬A
  title: {
    fr: "L'un implique l'autre",
    en: 'One implies the other',
  },
  text: {
    fr: "De deux énoncés quelconques, l'un implique l'autre, même s'ils n'ont rien à voir : l'un pourrait parler de la météo, et l'autre d'arithmétique. Surprenant ? Et pourtant, prouvez-le !",
    en: 'Of any two statements, one implies the other, even if they have nothing to do with each other: one might be about the weather, and the other about arithmetic. Surprising? And yet, prove it!',
  },
  hint: {
    fr: [
      'Distinguez deux cas : A est vrai, ou non.',
      "Dans chaque cas, l'une des deux implications s'obtient facilement.",
    ],
    en: ['Distinguish two cases: A is true, or not.', 'In each case, one of the two implications is easy to obtain.'],
  },
  more: {
    fr: "C'est l'un des « paradoxes de l'implication matérielle » : en logique classique, `A → B` n'exprime aucun lien de cause ou de sens entre `A` et `B`, seulement que `B` est vrai dès que `A` l'est. La démonstration repose sur le tiers exclu, et ce théorème n'est pas valable en logique intuitionniste. Les logiques dites <i>de la pertinence</i> ont été conçues pour éviter ce genre de conclusion.",
    en: 'This is one of the “paradoxes of material implication”: in classical logic, `A → B` expresses no causal or meaningful link between `A` and `B`, only that `B` is true whenever `A` is. The proof relies on the law of excluded middle, and this theorem does not hold in intuitionistic logic. The so-called <i>relevance</i> logics were designed to avoid this kind of conclusion.',
  },
});
