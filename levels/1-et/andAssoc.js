// Un autre groupement
ND.addLevel({
  id: 'andAssoc',
  premises: ['(A ∧ B) ∧ C'],
  goal: 'A ∧ (B ∧ C)',
  rules: [],
  requires: ['andE'],
  title: {
    fr: 'Un autre groupement',
    en: 'Another grouping',
  },
  text: {
    fr: "L'hypothèse s'affiche `A ∧ B ∧ C`, sans parenthèses. Par convention, en l'absence de parenthèses, le « et » se regroupe <b>par la gauche</b> : `A ∧ B ∧ C` signifie `(A ∧ B) ∧ C`. Il s'agit de démontrer `A ∧ (B ∧ C)`, où le regroupement se fait à droite ; les parenthèses sont alors indispensables. La même convention vaut pour les formules que vous saisissez. Aucune boîte nouvelle : ∧I, ∧E₁ et ∧E₂ suffisent, et une même sortie peut alimenter plusieurs entrées.",
    en: 'The hypothesis is displayed `A ∧ B ∧ C`, without parentheses. By convention, when there are no parentheses, “and” groups <b>to the left</b>: `A ∧ B ∧ C` means `(A ∧ B) ∧ C`. The goal is `A ∧ (B ∧ C)`, grouped to the right; there the parentheses are essential. The same convention applies to the formulas you type. No new box: ∧I, ∧E₁ and ∧E₂ suffice, and one output may feed several inputs.',
  },
  hint: {
    fr: ["Commencez par extraire A, B et C de l'hypothèse.", 'Il faut ensuite former B ∧ C, puis le tout.'],
    en: ['Start by extracting A, B and C from the hypothesis.', 'Then form B ∧ C, and then the whole formula.'],
  },
  more: {
    fr: "Le « et » est <i>associatif</i> : la place des parenthèses n'en modifie pas le sens.",
    en: '“And” is <i>associative</i>: the position of the parentheses does not change the meaning.',
  },
});
