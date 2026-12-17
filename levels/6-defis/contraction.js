// Le principe de contraction
ND.addLevel({
  id: 'contraction',
  premises: [],
  goal: '(A → (A → B)) → (A → B)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 1,
  intuitions: 0,
  title: {
    fr: 'Le principe de contraction',
    en: 'The contraction principle',
  },
  text: {
    fr: "Si, sous l'hypothèse `A`, il suffit d'admettre `A` une seconde fois pour obtenir `B`, alors `A` seul suffit à obtenir `B`. Une évidence ? Prouvez-le !",
    en: 'If, under the hypothesis `A`, it suffices to grant `A` a second time to obtain `B`, then `A` alone suffices to obtain `B`. Obvious? Prove it!',
  },
  hint: {
    fr: ["Une même hypothèse peut servir autant de fois qu'il le faut."],
    en: ['The same hypothesis may be used as many times as needed.'],
  },
  more: {
    fr: "En déduction naturelle, une hypothèse peut être utilisée plusieurs fois avant d'être déchargée : c'est la <i>règle structurelle de contraction</i>, si naturelle qu'on l'applique sans y penser. Certaines logiques s'en passent volontairement, comme la <i>logique linéaire</i> de Jean-Yves Girard, où chaque hypothèse est une ressource consommée exactement une fois ; le principe de contraction n'y est alors plus démontrable. Ce principe joue aussi un rôle dans le <i>paradoxe de Curry</i> : dans une théorie naïve des ensembles, c'est lui qui permet de démontrer n'importe quel énoncé.",
    en: 'In natural deduction, a hypothesis may be used several times before being discharged: this is the <i>structural rule of contraction</i>, so natural that one applies it without noticing. Some logics deliberately do without it, such as Jean-Yves Girard’s <i>linear logic</i>, where each hypothesis is a resource consumed exactly once; the contraction principle is then no longer provable. This principle also plays a role in <i>Curry’s paradox</i>: in a naive set theory, it is what allows one to prove any statement.',
  },
});
