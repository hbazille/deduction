// Réutiliser l'exemple
ND.addLevel({
  id: 'exImp',
  premises: ['∃x P(x)', '∀x (P(x) → Q(x))'],
  goal: '∃x Q(x)',
  rules: [],
  requires: ['exE', 'socrates'],
  title: {
    fr: "Réutiliser l'exemple",
    en: 'Reusing the example',
  },
  text: {
    fr: "L'objet obtenu au moyen de ∃E sert d'exemple dans ∃I.",
    en: 'The object obtained by ∃E serves as the example in ∃I.',
  },
  hint: {
    fr: ["Nommez l'objet qui vérifie P.", "La règle générale montre qu'il vérifie aussi Q."],
    en: ['Name the object that satisfies P.', 'The general rule shows that it also satisfies Q.'],
  },
});
