// Le paradoxe du transfert de culpabilité
ND.addLevel({
  id: 'blame',
  premises: [],
  goal: '(∀x A(x) → ∃y I(y)) → ∃z (A(z) → I(z))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 4,
  intuitions: 1, // à trouver : la formule du tiers exclu : ∀x A(x) ∨ ¬∀x A(x)
  title: {
    fr: 'Le paradoxe du transfert de culpabilité',
    en: 'The paradox of shifting blame',
  },
  text: {
    fr: 'Lisez `A(x)` comme « x est accusé » et `I(x)` comme « x est innocent ». Supposons que, si tout le monde est accusé, alors quelqu’un est innocent. Il existe alors une personne qui, si elle est accusée, est innocente. Étrange ?',
    en: 'Read `A(x)` as “x is accused” and `I(x)` as “x is innocent”. Suppose that, if everyone is accused, then someone is innocent. Then there is a person who, if accused, is innocent. Strange?',
  },
  hint: {
    fr: ['Tout le monde est-il accusé, ou non ?'],
    en: ['Is everyone accused, or not?'],
  },
  more: {
    fr: 'Comme pour le paradoxe du buveur, l’étrangeté vient de la lecture de l’implication : la personne trouvée peut très bien être quelqu’un qui n’est pas accusé, et pour qui `A(z) → I(z)` est vrai sans rien dire de son innocence. La démonstration est non constructive : elle affirme qu’une telle personne existe sans dire laquelle, et elle repose sur le tiers exclu. En logique intuitionniste, cet énoncé n’est pas démontrable.',
    en: 'As with the drinker paradox, the strangeness comes from how implication reads: the person found may well be someone who is not accused, for whom `A(z) → I(z)` holds without saying anything about their innocence. The proof is non-constructive: it asserts that such a person exists without saying which one, and it relies on the law of excluded middle. In intuitionistic logic, this statement is not provable.',
  },
});
