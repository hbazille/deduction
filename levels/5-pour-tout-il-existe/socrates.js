// Socrate est mortel
ND.addLevel({
  id: 'socrates',
  premises: ['∀x (H(x) → M(x))', 'H(s)'],
  goal: 'M(s)',
  rules: [],
  requires: ['allE'],
  title: {
    fr: 'Socrate est mortel',
    en: 'Socrates is mortal',
  },
  text: {
    fr: 'Tous les hommes sont mortels ; or Socrate est un homme… Enchaînez ∀E et →E.',
    en: 'All men are mortal; Socrates is a man… Chain ∀E and →E.',
  },
  hint: {
    fr: ['Appliquez la règle générale à Socrate (s), puis exploitez le « si… alors » obtenu.'],
    en: ['Apply the general rule to Socrates (s), then make use of the resulting “if… then”.'],
  },
});
