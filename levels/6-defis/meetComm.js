// Algèbre de Boole : la borne inférieure est commutative
ND.addLevel({
  id: 'meetComm',
  premises: ['∀x ∀y (L(m(x,y),x) ∧ L(m(x,y),y))', '∀x ∀y ∀z ((L(z,x) ∧ L(z,y)) → L(z,m(x,y)))'],
  goal: '∀x ∀y L(m(x,y),m(y,x))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 2,
  intuitions: 0,
  title: {
    fr: 'Une borne inférieure commutative',
    en: 'A commutative greatest lower bound',
  },
  text: {
    fr: "Considérons des objets ordonnés, comme des nombres (la borne inférieure de deux nombres est alors le plus petit des deux) ou des ensembles ordonnés par l'inclusion. Lisez `L(x,y)` comme « x ≤ y » et `m(x,y)` comme la borne inférieure de `x` et `y`, notée x ∧ y. Les hypothèses disent que `m(x,y)` est inférieur à `x` et à `y`, et qu'il est le plus grand à l'être. Montrez que `m(x,y) ≤ m(y,x)`.",
    en: 'Consider ordered objects, such as numbers (the greatest lower bound of two numbers is then the smaller of the two) or sets ordered by inclusion. Read `L(x,y)` as “x ≤ y” and `m(x,y)` as the greatest lower bound of `x` and `y`, written x ∧ y. The hypotheses say that `m(x,y)` is below `x` and `y`, and that it is the greatest element to be so. Show that `m(x,y) ≤ m(y,x)`.',
  },
  hint: {
    fr: ['De quels éléments `m(x,y)` est-il inférieur ?'],
    en: ['Which elements is `m(x,y)` below?'],
  },
  more: {
    fr: "Définir une opération par une propriété universelle (« le plus grand élément inférieur à x et à y ») évite tout calcul : la commutativité découle de la symétrie de la définition. Les propositions elles-mêmes, ordonnées par « A entraîne B », forment une algèbre de Boole, l'<i>algèbre de Lindenbaum-Tarski</i> : la conjonction y est la borne inférieure, la disjonction la borne supérieure, la négation le complément. Les niveaux sur la commutativité ou l'associativité de ∧ démontrent donc déjà des lois d'algèbre de Boole.",
    en: 'Defining an operation by a universal property (“the greatest element below x and y”) avoids any computation: commutativity follows from the symmetry of the definition. Propositions themselves, ordered by “A entails B”, form a Boolean algebra, the <i>Lindenbaum–Tarski algebra</i>: conjunction is the greatest lower bound, disjunction the least upper bound, negation the complement. The levels on the commutativity or associativity of ∧ therefore already prove Boolean algebra laws.',
  },
});
