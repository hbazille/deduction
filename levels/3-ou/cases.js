// Deux chemins, une conclusion
ND.addLevel({
  id: 'cases',
  premises: ['A ∨ B', 'A → C', 'B → C'],
  goal: 'C',
  rules: [],
  requires: ['orE'],
  title: {
    fr: 'Deux chemins, une conclusion',
    en: 'Two paths, one conclusion',
  },
  text: {
    fr: 'Le plus simple des raisonnements par cas.',
    en: 'The simplest proof by cases.',
  },
  hint: {
    fr: ['Raisonnez par cas sur A ∨ B.'],
    en: ['Reason by cases on A ∨ B.'],
  },
});
