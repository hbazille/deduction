// « Pour tout » et « et »
ND.addLevel({
  id: 'allAnd',
  premises: ['∀x (P(x) ∧ Q(x))'],
  goal: '∀x P(x) ∧ ∀x Q(x)',
  rules: [],
  requires: ['allI'],
  title: {
    fr: '« Pour tout » et « et »',
    en: '“For all” and “and”',
  },
  text: {
    fr: 'Deux cadres ∀I côte à côte.',
    en: 'Two ∀I frames side by side.',
  },
  hint: {
    fr: ['Démontrez séparément ∀x P(x) et ∀x Q(x).'],
    en: ['Prove ∀x P(x) and ∀x Q(x) separately.'],
  },
});
