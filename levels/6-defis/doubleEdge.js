// Une implication à double tranchant
ND.addLevel({
  id: 'doubleEdge',
  premises: ['∀x ((F(x) ∨ G(x)) → ¬H(x))', '∀x ((G(x) → ¬I(x)) → (F(x) ∧ H(x)))'],
  goal: '∀x I(x)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 4,
  intuitions: 1, // à trouver : l'hypothèse à réfuter : ¬I(x)
  title: {
    fr: 'Une implication à double tranchant',
    en: 'A double-edged implication',
  },
  text: {
    fr: 'Rien, dans les hypothèses, n’affirme directement `I(x)`. Montrez pourtant que `I(x)` est vrai pour tout `x`.',
    en: 'Nothing in the hypotheses directly asserts `I(x)`. Show nonetheless that `I(x)` holds for every `x`.',
  },
  hint: {
    fr: ['Que se passerait-il si `I(x)` était faux ?'],
    en: ['What would happen if `I(x)` were false?'],
  },
  more: {
    fr: 'Supposer `¬I(x)` rend vraie l’implication `G(x) → ¬I(x)`, quel que soit `G(x)` : sa conclusion est déjà acquise. C’est ce qui déclenche la seconde hypothèse, puis la contradiction. Cet énoncé fait partie des problèmes réunis par Francis Jeffry Pelletier en 1986 pour tester les démonstrateurs automatiques.',
    en: 'Assuming `¬I(x)` makes the implication `G(x) → ¬I(x)` true, whatever `G(x)` is: its conclusion is already known. This is what triggers the second hypothesis, then the contradiction. This statement is one of the problems collected by Francis Jeffry Pelletier in 1986 to test automated theorem provers.',
  },
});
