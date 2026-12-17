// Algèbre de Boole : la borne inférieure est croissante
ND.addLevel({
  id: 'meetMono',
  premises: [
    '∀x ∀y (L(m(x,y),x) ∧ L(m(x,y),y))',
    '∀x ∀y ∀z ((L(z,x) ∧ L(z,y)) → L(z,m(x,y)))',
    '∀x ∀y ∀z ((L(x,y) ∧ L(y,z)) → L(x,z))',
    'L(a,b)',
  ],
  goal: '∀z L(m(a,z),m(b,z))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 4,
  intuitions: 1, // à trouver : la conclusion intermédiaire L(m(a,z),b)
  title: {
    fr: 'Une borne inférieure croissante',
    en: 'A monotone greatest lower bound',
  },
  text: {
    fr: 'Mêmes notations que pour la commutativité : `L(x,y)` se lit « x ≤ y » et `m(x,y)` est la borne inférieure de `x` et `y`. La relation ≤ est de plus transitive, et `a ≤ b`. Montrez que `m(a,z) ≤ m(b,z)` pour tout `z`.',
    en: 'Same notation as for commutativity: `L(x,y)` reads “x ≤ y” and `m(x,y)` is the greatest lower bound of `x` and `y`. Moreover, ≤ is transitive, and `a ≤ b`. Show that `m(a,z) ≤ m(b,z)` for every `z`.',
  },
  hint: {
    fr: ['Comparez d’abord `m(a,z)` à `b`.'],
    en: ['First compare `m(a,z)` with `b`.'],
  },
  more: {
    fr: "En termes d'ensembles : si `A ⊆ B`, alors `A ∩ Z ⊆ B ∩ Z`. En termes de propositions : si A entraîne B, alors « A et Z » entraîne « B et Z ». La même démonstration vaut dans tout <i>treillis</i>, c'est-à-dire tout ensemble ordonné où deux éléments ont une borne inférieure et une borne supérieure ; les algèbres de Boole sont les treillis distributifs où chaque élément a un complément.",
    en: 'In terms of sets: if `A ⊆ B`, then `A ∩ Z ⊆ B ∩ Z`. In terms of propositions: if A entails B, then “A and Z” entails “B and Z”. The same proof holds in any <i>lattice</i>, that is, any ordered set where any two elements have a greatest lower bound and a least upper bound; Boolean algebras are the distributive lattices in which every element has a complement.',
  },
});
