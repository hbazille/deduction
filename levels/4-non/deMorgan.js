// Ni l'un, ni l'autre
ND.addLevel({
  id: 'deMorgan',
  premises: ['¬(A ∨ B)'],
  goal: '¬A ∧ ¬B',
  rules: [],
  requires: ['nonContra'],
  title: {
    fr: "Ni l'un, ni l'autre",
    en: 'Neither one nor the other',
  },
  text: {
    fr: 'Si « A ou B » est faux, alors A est faux et B est faux.',
    en: 'If “A or B” is false, then A is false and B is false.',
  },
  hint: {
    fr: [
      'Démontrez ¬A et ¬B séparément, en réfutant A, puis B.',
      "Si A était vrai, A ∨ B le serait aussi, ce qui contredit l'hypothèse.",
    ],
    en: [
      'Prove ¬A and ¬B separately, by refuting A, then B.',
      'If A were true, A ∨ B would be too, which contradicts the hypothesis.',
    ],
  },
  more: {
    fr: "Il s'agit de l'une des <i>lois de De Morgan</i>. Sa démonstration ne recourt pas au raisonnement par l'absurde : elle demeure valable en logique <i>intuitionniste</i>, qui refuse ce mode de raisonnement.",
    en: "This is one of <i>De Morgan's laws</i>. Its proof does not use proof by contradiction: it remains valid in <i>intuitionistic</i> logic, which rejects that mode of reasoning.",
  },
});
