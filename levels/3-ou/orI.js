// Démontrer un « ou »
ND.addLevel({
  id: 'orI',
  premises: ['A'],
  goal: 'B ∨ A',
  rules: ['orI1', 'orI2'],
  requires: ['impAnd', 'curry'],
  title: {
    fr: 'Démontrer un « ou »',
    en: 'Proving an “or”',
  },
  text: {
    fr: "Pour démontrer `φ ∨ ψ` (« φ ou ψ »), il suffit de démontrer l'une des deux affirmations : `φ` au moyen de la boîte <b>∨I₁</b> (côté gauche), ou `ψ` au moyen de <b>∨I₂</b> (côté droit). Encore faut-il choisir la bonne.",
    en: 'To prove `φ ∨ ψ` (“φ or ψ”), it suffices to prove one of the two statements: `φ` with the <b>∨I₁</b> box (left side), or `ψ` with <b>∨I₂</b> (right side). The right one must still be chosen.',
  },
  hint: {
    fr: ['Une seule boîte suffit : laquelle ajoute un « ou » ? Attention au côté.'],
    en: ['A single box is enough: which one adds an “or”? Mind the side.'],
  },
  notation: {
    fr: "`A ∨ B` se lit « `A` ou `B` » : l'une au moins des deux affirmations est vraie, éventuellement les deux.",
    en: '`A ∨ B` reads “`A` or `B`”: at least one of the two statements is true, possibly both.',
  },
  more: {
    fr: '∨I signifie « introduction de la disjonction » : <i>disjonction</i> est le terme formel désignant le « ou ».',
    en: '∨I means “disjunction introduction”: <i>disjunction</i> is the formal term for “or”.',
  },
});
