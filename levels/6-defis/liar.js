// Le paradoxe du menteur
ND.addLevel({
  id: 'liar',
  premises: [],
  goal: '(P(a) → ∀x ¬P(x)) → ¬P(a)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 1,
  intuitions: 0,
  title: {
    fr: 'Le paradoxe du menteur',
    en: 'The liar paradox',
  },
  text: {
    fr: "Lisez `P(x)` comme « x dit vrai », et `a` comme une personne qui affirme : « personne ne dit vrai ». Si ce qu'elle dit est vrai, alors personne ne dit vrai… elle non plus. Paradoxe ?",
    en: 'Read `P(x)` as “x tells the truth”, and `a` as a person who claims: “nobody tells the truth”. If what she says is true, then nobody tells the truth… not even her. Paradox?',
  },
  hint: {
    fr: ['Supposez que `a` dise vrai, et cherchez une contradiction.'],
    en: ['Suppose that `a` tells the truth, and look for a contradiction.'],
  },
  more: {
    fr: "Le paradoxe du menteur, attribué à Épiménide le Crétois (« tous les Crétois sont menteurs ») ou à Eubulide (« je mens »), n'en est pas vraiment un sous cette forme : on démontre seulement que l'affirmation est fausse, sans contradiction. Le vrai paradoxe naît de la phrase « cette phrase est fausse », qui parle d'elle-même : elle ne peut être ni vraie ni fausse. Tarski en a tiré qu'un langage ne peut pas exprimer sa propre notion de vérité, et Gödel s'en est inspiré pour son théorème d'incomplétude, en remplaçant « fausse » par « indémontrable ».",
    en: 'The liar paradox, attributed to Epimenides the Cretan (“all Cretans are liars”) or to Eubulides (“I am lying”), is not really a paradox in this form: one only proves that the claim is false, with no contradiction. The true paradox arises from the sentence “this sentence is false”, which speaks about itself: it can be neither true nor false. Tarski concluded that a language cannot express its own notion of truth, and Gödel drew on it for his incompleteness theorem, replacing “false” with “unprovable”.',
  },
});
