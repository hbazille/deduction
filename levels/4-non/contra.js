// La contraposée
ND.addLevel({
  id: 'contra',
  premises: ['A → B'],
  goal: '¬B → ¬A',
  rules: [],
  requires: ['nonContra'],
  title: {
    fr: 'La contraposée',
    en: 'The contrapositive',
  },
  text: {
    fr: "Si A entraîne B, alors « non B » entraîne « non A ». Un résultat classique, d'usage constant en mathématiques.",
    en: 'If A implies B, then “not B” implies “not A”. A classical result, in constant use in mathematics.',
  },
  hint: {
    fr: ["Supposez ¬B ; il s'agit alors de réfuter A.", 'Si A était vrai, A → B donnerait B, ce qui contredit ¬B.'],
    en: ['Assume ¬B; the task is then to refute A.', 'If A were true, A → B would yield B, which contradicts ¬B.'],
  },
});
