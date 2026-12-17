// « Il existe » et « ou »
ND.addLevel({
  id: 'exOr',
  premises: ['∃x (P(x) ∨ Q(x))'],
  goal: '∃x P(x) ∨ ∃x Q(x)',
  rules: [],
  requires: ['exE'],
  optional: true,
  title: {
    fr: '« Il existe » et « ou »',
    en: '“There exists” and “or”',
  },
  text: {
    fr: 'Un cadre ∃E contenant un raisonnement par cas.',
    en: 'An ∃E frame containing a proof by cases.',
  },
  hint: {
    fr: [
      "Nommez l'objet, puis raisonnez par cas.",
      "Dans chaque cas, construisez d'abord le « il existe », puis le « ou ».",
    ],
    en: ['Name the object, then reason by cases.', 'In each case, first build the “there exists”, then the “or”.'],
  },
});
