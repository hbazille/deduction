// Une hypothèse superflue
ND.addLevel({
  id: 'weak',
  premises: [],
  goal: 'A → B → A',
  rules: [],
  requires: ['group'],
  title: {
    fr: 'Une hypothèse superflue',
    en: 'A superfluous hypothesis',
  },
  text: {
    fr: "Rien n'oblige à utiliser une hypothèse. Ici, `B` est supposée mais ne sert pas.",
    en: 'Nothing requires a hypothesis to be used. Here, `B` is assumed but plays no part.',
  },
  hint: {
    fr: ['La formule se lit A → (B → A) : supposez A, puis B.'],
    en: ['The formula reads A → (B → A): assume A, then B.'],
  },
});
