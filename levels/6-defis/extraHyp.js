// Une hypothèse de trop
ND.addLevel({
  id: 'extraHyp',
  premises: ['∀x ∃y F(x,y)', '∀x ∃y G(x,y)', '∀x ∀y ((F(x,y) ∨ G(x,y)) → ∀z ((F(y,z) ∨ G(y,z)) → H(x,z)))'],
  goal: '∀x ∃y H(x,y)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 0,
  title: {
    fr: 'Une hypothèse de trop ?',
    en: 'One hypothesis too many?',
  },
  text: {
    fr: 'Démontrez que, pour tout `x`, il existe `y` tel que `H(x,y)`.',
    en: 'Prove that, for every `x`, there exists `y` such that `H(x,y)`.',
  },
  hint: {
    fr: ['Toutes les hypothèses ne sont pas forcément utiles.'],
    en: ['Not every hypothesis is necessarily useful.'],
  },
  more: {
    fr: 'La deuxième hypothèse ne sert à rien : la première suffit à fournir, deux fois de suite, l’objet dont on a besoin. En mathématiques comme en logique, une démonstration n’a pas à utiliser toutes les hypothèses ; quand l’une d’elles est inutile, c’est souvent le signe qu’un énoncé plus général est vrai. Cet énoncé fait partie des problèmes de Pelletier (1986).',
    en: 'The second hypothesis is useless: the first one is enough to provide, twice in a row, the object one needs. In mathematics as in logic, a proof does not have to use every hypothesis; when one of them is useless, it is often a sign that a more general statement holds. This statement is one of Pelletier’s problems (1986).',
  },
});
