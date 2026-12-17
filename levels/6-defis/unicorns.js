// Les licornes
ND.addLevel({
  id: 'unicorns',
  premises: ['¬∃x L(x)'],
  goal: '∀x (L(x) → R(x)) ∧ ∀x (L(x) → ¬R(x))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : la formule à contredire : ∃x L(x)
  title: {
    fr: 'Les licornes',
    en: 'Unicorns',
  },
  text: {
    fr: "S'il n'existe aucune licorne, alors toutes les licornes sont roses… et aucune licorne n'est rose ! Ici, `L(x)` se lit « x est une licorne » et `R(x)` « x est rose ». Surprenant ?",
    en: 'If there are no unicorns, then all unicorns are pink… and no unicorn is pink! Here, `L(x)` reads “x is a unicorn” and `R(x)` “x is pink”. Surprising?',
  },
  hint: {
    fr: ['Démontrez séparément les deux « pour tout ».', "Une licorne, quelle qu'elle soit, contredirait l'hypothèse."],
    en: ['Prove the two “for all” statements separately.', 'Any unicorn whatsoever would contradict the hypothesis.'],
  },
  more: {
    fr: "On parle de vérité <i>par vacuité</i> : « tous les A sont B » est vrai dès qu'il n'existe aucun A, faute de contre-exemple. C'est le même phénomène qu'avec « si… alors » : une implication dont l'hypothèse est fausse est vraie. Ainsi, en mathématiques, tout élément de l'ensemble vide vérifie n'importe quelle propriété.",
    en: 'This is called <i>vacuous</i> truth: “all A are B” is true as soon as there is no A, for lack of a counterexample. It is the same phenomenon as with “if… then”: an implication whose hypothesis is false is true. Thus, in mathematics, every element of the empty set satisfies any property whatsoever.',
  },
});
