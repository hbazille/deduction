// Dans l'autre ordre
ND.addLevel({
  id: 'andComm',
  premises: ['A ∧ B'],
  goal: 'B ∧ A',
  rules: [],
  requires: ['andE'],
  title: {
    fr: "Dans l'autre ordre",
    en: 'In the other order',
  },
  text: {
    fr: 'Combinez les deux gestes précédents : démontrer un « et », et exploiter un « et ». Chaque boîte justifie sa sortie à partir de ses entrées.',
    en: 'Combine the two previous moves: proving an “and”, and using an “and”. Each box justifies its output from its inputs.',
  },
  hint: {
    fr: ["Démontez A ∧ B, puis remontez les morceaux dans l'autre ordre."],
    en: ['Take A ∧ B apart, then put the pieces back together in the other order.'],
  },
  more: {
    fr: 'On dit que le « et » est <i>commutatif</i>.',
    en: 'One says that “and” is <i>commutative</i>.',
  },
});
