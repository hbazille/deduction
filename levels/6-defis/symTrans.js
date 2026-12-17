// Symétrique et transitive : réflexive ?
ND.addLevel({
  id: 'symTrans',
  premises: ['∀x ∀y (R(x,y) → R(y,x))', '∀x ∀y ∀z ((R(x,y) ∧ R(y,z)) → R(x,z))', '∀x ∃y R(x,y)'],
  goal: '∀x R(x,x)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : la conclusion intermédiaire R(b,x), par symétrie
  title: {
    fr: 'Symétrique, transitive… et réflexive ?',
    en: 'Symmetric, transitive… and reflexive?',
  },
  text: {
    fr: 'La relation `R` est symétrique et transitive, et chaque objet est relié à au moins un objet. Montrez que tout objet est en relation avec lui-même.',
    en: 'The relation `R` is symmetric and transitive, and every object is related to at least one object. Show that every object is related to itself.',
  },
  hint: {
    fr: ['Un objet quelconque est relié à un autre ; que dit la symétrie de ce lien ?'],
    en: ['An arbitrary object is related to another one; what does symmetry say about this link?'],
  },
  more: {
    fr: "On rencontre souvent la « preuve » suivante : si `R(x,y)`, alors `R(y,x)` par symétrie, donc `R(x,x)` par transitivité ; toute relation symétrique et transitive serait donc réflexive. L'erreur est de supposer qu'un tel `y` existe : la relation vide est symétrique et transitive, mais pas réflexive. La troisième hypothèse est exactement ce qui manque à cette « preuve ».",
    en: 'One often meets the following “proof”: if `R(x,y)`, then `R(y,x)` by symmetry, hence `R(x,x)` by transitivity; so every symmetric and transitive relation would be reflexive. The mistake is to assume that such a `y` exists: the empty relation is symmetric and transitive, but not reflexive. The third hypothesis is exactly what this “proof” is missing.',
  },
});
