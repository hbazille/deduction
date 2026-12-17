// Pas d'ensemble de tous les ensembles
ND.addLevel({
  id: 'noUniversal',
  premises: ['∀z ∃y ∀x (F(x,y) ↔ (F(x,z) ∧ ¬F(x,x)))'],
  goal: '¬∃z ∀x F(x,z)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 4,
  intuitions: 1, // à trouver : l'hypothèse à réfuter : F(v,v)
  title: {
    fr: "Pas d'ensemble de tous les ensembles",
    en: 'No set of all sets',
  },
  text: {
    fr: 'Lisez `F(x,y)` comme « x appartient à y ». L’hypothèse affirme que, dans tout ensemble `z`, on peut former l’ensemble `y` des éléments de `z` qui ne s’appartiennent pas à eux-mêmes. Montrez qu’aucun ensemble ne contient tout.',
    en: 'Read `F(x,y)` as “x belongs to y”. The hypothesis states that, within any set `z`, one can form the set `y` of the elements of `z` that do not belong to themselves. Show that no set contains everything.',
  },
  hint: {
    fr: ['Le barbier de Russell n’est pas loin.'],
    en: ['Russell’s barber is not far away.'],
  },
  more: {
    fr: 'C’est le paradoxe de Russell (1901), devenu théorème. En théorie naïve des ensembles, on peut former l’ensemble de tous les ensembles qui ne s’appartiennent pas, et l’on aboutit à une contradiction. La théorie de Zermelo-Fraenkel ne permet de former un tel ensemble qu’à l’intérieur d’un ensemble déjà donné : c’est l’<i>axiome de séparation</i>, l’hypothèse de ce niveau. Le paradoxe devient alors la preuve qu’il n’existe pas d’ensemble de tous les ensembles.',
    en: 'This is Russell’s paradox (1901), turned into a theorem. In naive set theory, one can form the set of all sets that do not belong to themselves, and a contradiction follows. Zermelo–Fraenkel set theory only allows such a set to be formed inside an already given set: this is the <i>axiom of separation</i>, the hypothesis of this level. The paradox then becomes the proof that there is no set of all sets.',
  },
});
