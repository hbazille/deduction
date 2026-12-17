// Regrouper des « ou »
ND.addLevel({
  id: 'orAssoc',
  premises: ['(A ∨ B) ∨ C'],
  goal: 'A ∨ (B ∨ C)',
  rules: [],
  requires: ['cases'],
  title: {
    fr: 'Regrouper des « ou »',
    en: 'Regrouping “or”s',
  },
  text: {
    fr: "Comme pour le « et », en l'absence de parenthèses le « ou » se regroupe <b>par la gauche</b> : l'hypothèse `A ∨ B ∨ C` signifie `(A ∨ B) ∨ C`. Il s'agit de démontrer `A ∨ (B ∨ C)`. Deux raisonnements par cas imbriqués sont nécessaires ; pensez à agrandir les cadres.",
    en: 'As with “and”, when there are no parentheses “or” groups <b>to the left</b>: the hypothesis `A ∨ B ∨ C` means `(A ∨ B) ∨ C`. The goal is `A ∨ (B ∨ C)`. Two nested proofs by cases are needed; remember to enlarge the frames.',
  },
  hint: {
    fr: ['Raisonnez par cas sur (A ∨ B) ∨ C.', 'Le cas A ∨ B demande lui-même un raisonnement par cas.'],
    en: ['Reason by cases on (A ∨ B) ∨ C.', 'The case A ∨ B itself requires reasoning by cases.'],
  },
});
