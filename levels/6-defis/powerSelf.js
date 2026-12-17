// Tout ensemble appartient à l'ensemble de ses parties
ND.addLevel({
  id: 'powerSelf',
  premises: ['∀a ∃p ∀y (F(y,p) ↔ ∀z (F(z,y) → F(z,a)))'],
  goal: '∀a ∃p F(a,p)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 2,
  intuitions: 0,
  title: {
    fr: "L'ensemble des parties",
    en: 'The power set',
  },
  text: {
    fr: "Lisez `F(x,y)` comme « x appartient à y ». L'hypothèse est l'axiome de l'ensemble des parties : pour tout ensemble `a`, il existe un ensemble `p` dont les éléments sont exactement les parties de `a`. Montrez que tout ensemble appartient à l'ensemble de ses parties.",
    en: 'Read `F(x,y)` as “x belongs to y”. The hypothesis is the power set axiom: for every set `a`, there is a set `p` whose elements are exactly the subsets of `a`. Show that every set belongs to its own power set.',
  },
  hint: {
    fr: ['Un ensemble est-il inclus dans lui-même ?'],
    en: ['Is a set included in itself?'],
  },
  more: {
    fr: "Ici, « y est une partie de a » s'écrit `∀z (F(z,y) → F(z,a))` : tout élément de `y` est un élément de `a`. L'axiome de l'ensemble des parties fait partie de la théorie de Zermelo-Fraenkel ; on note habituellement 𝒫(a) l'ensemble qu'il fournit. D'après le théorème de Cantor, 𝒫(a) est toujours strictement plus grand que `a` : il n'existe aucune surjection de `a` sur 𝒫(a). Remarquez enfin que `a ∈ 𝒫(a)` alors que, d'après l'axiome de fondation, `a ∉ a`.",
    en: 'Here, “y is a subset of a” is written `∀z (F(z,y) → F(z,a))`: every element of `y` is an element of `a`. The power set axiom is part of Zermelo–Fraenkel set theory; the set it provides is usually written 𝒫(a). By Cantor’s theorem, 𝒫(a) is always strictly larger than `a`: there is no surjection from `a` onto 𝒫(a). Note finally that `a ∈ 𝒫(a)` whereas, by the axiom of foundation, `a ∉ a`.',
  },
});
