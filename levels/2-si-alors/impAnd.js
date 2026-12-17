// Deux conséquences
ND.addLevel({
  id: 'impAnd',
  premises: ['A → B', 'A → C'],
  goal: 'A → B ∧ C',
  rules: [],
  requires: ['swap'],
  title: {
    fr: 'Deux conséquences',
    en: 'Two consequences',
  },
  text: {
    fr: 'Une même hypothèse peut servir plusieurs fois.',
    en: 'The same hypothesis may be used several times.',
  },
  hint: {
    fr: ['Supposez A : il faut alors obtenir B et C séparément.'],
    en: ['Assume A: you then need to obtain B and C separately.'],
  },
});
