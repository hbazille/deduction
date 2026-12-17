// « Pour tout » et « si… alors »
ND.addLevel({
  id: 'allImp',
  premises: ['∀x (P(x) → Q(x))', '∀x P(x)'],
  goal: '∀x Q(x)',
  rules: [],
  requires: ['allI'],
  title: {
    fr: '« Pour tout » et « si… alors »',
    en: '“For all” and “if… then”',
  },
  text: {
    fr: 'Appliquez deux « pour tout » au même objet quelconque.',
    en: 'Apply two “for all”s to the same arbitrary object.',
  },
  hint: {
    fr: ["Prenez un objet y quelconque : il s'agit de montrer Q(y)."],
    en: ['Take an arbitrary object y: the task is to prove Q(y).'],
  },
});
