// Raisonner par l'absurde
ND.addLevel({
  id: 'absurd',
  premises: ['¬A → B', '¬A → ¬B'],
  goal: 'A',
  rules: [],
  requires: ['dne'],
  title: {
    fr: "Raisonner par l'absurde",
    en: 'Proof by contradiction',
  },
  text: {
    fr: "Pour démontrer `φ` <b>par l'absurde</b>, on suppose le contraire, `¬φ`, et l'on aboutit à une contradiction. Aucune boîte ne fait ce raisonnement d'un coup : à vous de le construire avec celles que vous connaissez.",
    en: 'To prove `φ` <b>by contradiction</b>, one assumes the opposite, `¬φ`, and reaches a contradiction. No box performs this reasoning in one go: it is up to you to build it with the ones you know.',
  },
  hint: {
    fr: [
      'Supposez ¬A : les deux hypothèses mènent alors à une contradiction.',
      'Que donne la réfutation de ¬A ? Le niveau précédent permet de conclure.',
    ],
    en: [
      'Assume ¬A: the two hypotheses then lead to a contradiction.',
      'What does refuting ¬A yield? The previous level lets you conclude.',
    ],
  },
  more: {
    fr: "Le raisonnement par l'absurde (<i>reductio ad absurdum</i>) est souvent présenté comme une règle à part entière, RAA : si `¬φ` mène à `⊥`, conclure `φ`. Il ne faut pas le confondre avec une réfutation, qui démontre `¬φ` en supposant `φ`.",
    en: 'Proof by contradiction (<i>reductio ad absurdum</i>) is often presented as a rule in its own right, RAA: if `¬φ` leads to `⊥`, conclude `φ`. It should not be confused with a refutation, which proves `¬φ` by assuming `φ`.',
  },
});
