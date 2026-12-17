// Deux suppositions successives
ND.addLevel({
  id: 'curry',
  premises: ['A ∧ B → C'],
  goal: 'A → B → C',
  rules: [],
  requires: ['swap'],
  title: {
    fr: 'Deux suppositions successives',
    en: 'Two successive assumptions',
  },
  text: {
    fr: "`A → B → C` se lit `A → (B → C)` : « si A, alors (si B, alors C) ». Contrairement au « et », qui se regroupe par la gauche, l'implication se regroupe donc <b>par la droite</b> en l'absence de parenthèses. Deux cadres sont donc nécessaires, l'un <b>à l'intérieur</b> de l'autre ; les boîtes du cadre intérieur peuvent utiliser les deux hypothèses.",
    en: '`A → B → C` reads `A → (B → C)`: “if A, then (if B, then C)”. Unlike “and”, which groups to the left, implication thus groups <b>to the right</b> when there are no parentheses. Two frames are therefore needed, one <b>inside</b> the other; the boxes of the inner frame may use both hypotheses.',
  },
  hint: {
    fr: ['Supposez A, puis B : vous pourrez alors former A ∧ B.'],
    en: ['Assume A, then B: you can then form A ∧ B.'],
  },
  more: {
    fr: "On parle de <i>curryfication</i>, d'après le logicien Haskell Curry.",
    en: 'This is called <i>currying</i>, after the logician Haskell Curry.',
  },
});
