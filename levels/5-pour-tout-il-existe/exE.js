// Exploiter un « il existe »
ND.addLevel({
  id: 'exE',
  premises: ['∃x (P(x) ∧ Q(x))'],
  goal: '∃x P(x)',
  rules: ['exE'],
  requires: ['exI'],
  title: {
    fr: 'Exploiter un « il existe »',
    en: 'Using a “there exists”',
  },
  text: {
    fr: "Lorsque l'on sait qu'il existe un `x` tel que `φ(x)`, on nomme `y` un tel objet et l'on exploite `φ(y)` : c'est le cadre <b>∃E</b>. Comme on ne sait rien d'autre de `y`, la conclusion ne doit pas faire intervenir `y`.",
    en: 'When it is known that there exists an `x` such that `φ(x)`, one names such an object `y` and uses `φ(y)`: this is the <b>∃E</b> frame. Since nothing else is known about `y`, the conclusion must not involve `y`.',
  },
  hint: {
    fr: [
      "Nommez l'objet dont l'hypothèse affirme l'existence.",
      'Cet objet vérifie P et Q ; il suffit donc à montrer ∃x P(x).',
    ],
    en: [
      'Name the object whose existence the hypothesis asserts.',
      'This object satisfies P and Q; it is therefore enough to prove ∃x P(x).',
    ],
  },
  more: {
    fr: 'Ici encore, `y` doit être <i>frais</i> : il ne doit figurer ni dans la conclusion, ni dans les autres hypothèses.',
    en: 'Here again, `y` must be <i>fresh</i>: it must occur neither in the conclusion nor in the other hypotheses.',
  },
});
