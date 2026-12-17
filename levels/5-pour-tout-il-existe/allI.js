// Démontrer un « pour tout »
ND.addLevel({
  id: 'allI',
  premises: ['∀x (P(x) ∧ Q(x))'],
  goal: '∀x P(x)',
  rules: ['allI'],
  requires: ['allE'],
  title: {
    fr: 'Démontrer un « pour tout »',
    en: 'Proving a “for all”',
  },
  text: {
    fr: "Pour démontrer `∀x φ(x)`, on considère un objet `y` <b>quelconque</b>, dont on ne sait rien de particulier, et l'on démontre `φ(y)`. Le cadre <b>∀I</b> fournit cet objet `y` ; les boîtes qui portent sur `y` se placent dans le cadre. C'est exactement la démarche qui commence par « Soit `y` un réel quelconque ».",
    en: 'To prove `∀x φ(x)`, one considers an <b>arbitrary</b> object `y`, about which nothing particular is known, and proves `φ(y)`. The <b>∀I</b> frame provides this object `y`; the boxes dealing with `y` are placed in the frame. This is exactly the approach that begins with “Let `y` be an arbitrary real number”.',
  },
  hint: {
    fr: ['Pour démontrer ∀x P(x), prenez un objet y quelconque et démontrez P(y).'],
    en: ['To prove ∀x P(x), take an arbitrary object y and prove P(y).'],
  },
  more: {
    fr: "On dit que `y` doit être <i>frais</i> : il ne doit figurer dans aucune des hypothèses utilisées, faute de quoi il ne serait plus quelconque. L'application le vérifie.",
    en: 'One says that `y` must be <i>fresh</i>: it must not occur in any of the hypotheses used, otherwise it would no longer be arbitrary. The application checks this.',
  },
});
