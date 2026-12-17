// Il existe au moins un objet
ND.addLevel({
  id: 'allEx',
  premises: ['∀x P(x)'],
  goal: '∃x P(x)',
  rules: [],
  requires: ['exI', 'allE'],
  title: {
    fr: 'Il existe au moins un objet',
    en: 'There is at least one object',
  },
  text: {
    fr: "Si tous les objets possèdent la propriété P, alors l'un d'eux la possède… pourvu qu'il existe au moins un objet. C'est une convention de la logique usuelle : n'importe quel nom peut alors servir d'exemple.",
    en: 'If every object has property P, then some object has it… provided there is at least one object. This is a convention of standard logic: any name may then serve as the example.',
  },
  hint: {
    fr: ["Si tout objet vérifie P, il suffit d'en exhiber un."],
    en: ['If every object satisfies P, it is enough to exhibit one.'],
  },
});
