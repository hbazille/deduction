// Du « si… alors » au « ou »
ND.addLevel({
  id: 'impToOr',
  premises: ['A → B'],
  goal: '¬A ∨ B',
  rules: ['lem'], // prêtée à ce niveau seulement : aucun niveau ne doit en dépendre
  requires: ['tnd'],
  title: {
    fr: 'Du « si… alors » au « ou »',
    en: 'From “if… then” to “or”',
  },
  text: {
    fr: "« Si A, alors B » et « non A, ou B » disent la même chose : l'implication n'est fausse que si A est vrai et B faux. Ce niveau en démontre un sens ; un autre niveau démontre la réciproque.",
    en: '“If A, then B” and “not A, or B” say the same thing: the implication is false only when A is true and B is false. This level proves one direction; another level proves the converse.',
  },
  announce: {
    fr: "Pour ce niveau, une nouvelle boîte est à votre disposition : <b>A ou non A</b> (TE). Elle n'a aucune entrée et fournit « φ ou non φ » pour n'importe quelle formule φ : c'est le <i>tiers exclu</i>, que vous venez de démontrer au niveau « Défi : A ou non A ». Plus besoin de refaire cette preuve : la boîte en tient lieu.",
    en: 'For this level, a new box is available: <b>A or not A</b> (LEM). It has no input and provides “φ or not φ” for any formula φ: this is the <i>law of excluded middle</i>, which you just proved in the level “Challenge: A or not A”. No need to redo that proof: the box stands in for it.',
  },
  hint: {
    fr: [
      'Partez de A ∨ ¬A, fourni par la boîte TE, et raisonnez par cas.',
      'Si A, la prémisse donne B ; si ¬A, rien de plus à faire.',
    ],
    en: [
      'Start from A ∨ ¬A, provided by the LEM box, and reason by cases.',
      'If A, the premise gives B; if ¬A, nothing more is needed.',
    ],
  },
  more: {
    fr: "Ce sens repose sur le tiers exclu (ou, ce qui revient au même, sur le raisonnement par l'absurde) : il n'est pas valable en logique intuitionniste. En logique classique, `A → B` et `¬A ∨ B` sont équivalents ; c'est pourquoi on parle d'implication <i>matérielle</i>.",
    en: 'This direction relies on the law of excluded middle (or, equivalently, on proof by contradiction): it does not hold in intuitionistic logic. In classical logic, `A → B` and `¬A ∨ B` are equivalent; this is why one speaks of <i>material</i> implication.',
  },
});
