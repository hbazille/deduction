// Le barbier de Russell
ND.addLevel({
  id: 'barber',
  premises: [],
  goal: '¬∃x ∀y (R(x,y) ↔ ¬R(y,y))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : l'hypothèse à réfuter : R(b,b)
  title: {
    fr: 'Le barbier de Russell',
    en: "Russell's barber",
  },
  text: {
    fr: "« Le barbier du village rase tous les hommes qui ne se rasent pas eux-mêmes, et seulement ceux-là. » Mais alors, qui rase le barbier ? Ici, `R(x,y)` se lit « x rase y ». Démontrez qu'un tel barbier ne peut pas exister.",
    en: '“The village barber shaves all the men who do not shave themselves, and only those.” But then, who shaves the barber? Here, `R(x,y)` reads “x shaves y”. Prove that such a barber cannot exist.',
  },
  hint: {
    fr: [
      "Supposez qu'un tel barbier existe, et cherchez une contradiction.",
      "Que dit sa propriété lorsqu'on l'applique au barbier lui-même ?",
    ],
    en: [
      'Assume that such a barber exists, and look for a contradiction.',
      'What does his property say when applied to the barber himself?',
    ],
  },
  more: {
    fr: "Bertrand Russell a utilisé cette énigme pour illustrer le paradoxe qui porte son nom : l'ensemble des ensembles qui ne s'appartiennent pas à eux-mêmes ne peut pas exister. Le même argument, dit <i>diagonal</i>, permet à Cantor de montrer qu'il n'existe pas de surjection d'un ensemble sur l'ensemble de ses parties. Cette démonstration n'a pas besoin du tiers exclu : elle reste valable en logique intuitionniste.",
    en: 'Bertrand Russell used this riddle to illustrate the paradox that bears his name: the set of all sets that do not belong to themselves cannot exist. The same argument, called <i>diagonal</i>, allows Cantor to show that there is no surjection from a set onto the set of its subsets. This proof does not need the law of excluded middle: it remains valid in intuitionistic logic.',
  },
});
