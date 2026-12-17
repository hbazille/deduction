// Algèbre de Boole : sous b, disjoint du complément de b
ND.addLevel({
  id: 'meetCompl',
  premises: [
    '∀x ∀y (L(m(x,y),x) ∧ L(m(x,y),y))',
    '∀x ∀y ∀z ((L(z,x) ∧ L(z,y)) → L(z,m(x,y)))',
    '∀x ∀y ∀z ((L(x,y) ∧ L(y,z)) → L(x,z))',
    '∀x L(m(x,c(x)),o)',
    'L(a,b)',
  ],
  goal: 'L(m(a,c(b)),o)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 5,
  intuitions: 2, // à trouver : les conclusions intermédiaires L(m(a,c(b)),b) et L(m(a,c(b)),m(b,c(b)))
  title: {
    fr: 'Disjoint du complément',
    en: 'Disjoint from the complement',
  },
  text: {
    fr: "Mêmes notations que pour la croissance. De plus, `c(x)` est le complément de `x` et `o` le plus petit élément : un élément et son complément n'ont en commun que `o`. Sachant que `a ≤ b`, montrez que `a` et le complément de `b` n'ont en commun que `o`.",
    en: 'Same notation as for monotonicity. Moreover, `c(x)` is the complement of `x` and `o` the least element: an element and its complement have only `o` in common. Knowing that `a ≤ b`, show that `a` and the complement of `b` have only `o` in common.',
  },
  hint: {
    fr: ['Comparez `m(a,c(b))` à `b`, puis à `c(b)`.'],
    en: ['Compare `m(a,c(b))` with `b`, then with `c(b)`.'],
  },
  more: {
    fr: "En termes d'ensembles : si `A ⊆ B`, alors `A` ne rencontre pas le complémentaire de `B`. En termes de propositions : si A entraîne B, alors « A et non B » est contradictoire. La réciproque est vraie aussi dans une algèbre de Boole, mais sa démonstration demande la distributivité : `a = a ∧ (b ∨ c(b)) = (a ∧ b) ∨ (a ∧ c(b))`.",
    en: 'In terms of sets: if `A ⊆ B`, then `A` does not meet the complement of `B`. In terms of propositions: if A entails B, then “A and not B” is contradictory. The converse also holds in a Boolean algebra, but its proof requires distributivity: `a = a ∧ (b ∨ c(b)) = (a ∧ b) ∨ (a ∧ c(b))`.',
  },
});
