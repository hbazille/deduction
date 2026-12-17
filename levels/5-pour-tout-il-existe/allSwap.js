// Permuter deux « pour tout »
ND.addLevel({
  id: 'allSwap',
  premises: ['∀x ∀y R(x,y)'],
  goal: '∀y ∀x R(x,y)',
  rules: [],
  requires: ['allI'],
  title: {
    fr: 'Permuter deux « pour tout »',
    en: 'Swapping two “for all”s',
  },
  text: {
    fr: '« Pour tout x, pour tout y » équivaut à « pour tout y, pour tout x ».',
    en: '“For all x, for all y” is equivalent to “for all y, for all x”.',
  },
  hint: {
    fr: ['Prenez deux objets quelconques.', "L'hypothèse s'exploite en deux étapes : une par « pour tout »."],
    en: ['Take two arbitrary objects.', 'The hypothesis is used in two steps: one per “for all”.'],
  },
});
