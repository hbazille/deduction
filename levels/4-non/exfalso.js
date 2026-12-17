// De la contradiction, toute conclusion
ND.addLevel({
  id: 'exfalso',
  premises: ['A', '¬A'],
  goal: 'B',
  rules: ['botE'],
  requires: ['nonContra'],
  title: {
    fr: 'De la contradiction, toute conclusion',
    en: 'From a contradiction, any conclusion',
  },
  text: {
    fr: "Dès que l'on dispose d'une contradiction, on peut conclure n'importe quelle affirmation : c'est la boîte <b>⊥E</b>.",
    en: 'Once a contradiction is available, any statement may be concluded: this is the <b>⊥E</b> box.',
  },
  hint: {
    fr: ["A et ¬A se contredisent ; d'une contradiction, on peut conclure n'importe quoi."],
    en: ['A and ¬A contradict each other; from a contradiction, anything follows.'],
  },
  more: {
    fr: "Les logiciens médiévaux disaient <i>ex falso quodlibet</i> : « du faux découle ce que l'on veut ».",
    en: 'Medieval logicians said <i>ex falso quodlibet</i>: “from falsehood, anything follows”.',
  },
});
