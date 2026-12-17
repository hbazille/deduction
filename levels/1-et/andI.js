// Démontrer un « et »
ND.addLevel({
  id: 'andI',
  premises: ['A', 'B'],
  goal: 'A ∧ B',
  rules: ['andI'],
  requires: ['hyp'],
  title: {
    fr: 'Démontrer un « et »',
    en: 'Proving an “and”',
  },
  text: {
    fr: "Pour démontrer `φ ∧ ψ` (« φ et ψ »), il suffit de démontrer `φ`, puis de démontrer `ψ`. Les lettres grecques `φ` (phi) et `ψ` (psi) désignent des affirmations quelconques. Faites glisser la boîte <b>∧I</b> de la palette vers la zone de travail : elle comporte deux entrées et une sortie. Dans ce premier chapitre, il faut <b>écrire les formules</b> avant de relier : cliquez sur l'étiquette de l'entrée gauche et saisissez `A`, puis sur celle de l'entrée droite et saisissez `B`. La sortie devient `A ∧ B` : c'est la règle de la boîte. Reliez enfin les fils.",
    en: "To prove `φ ∧ ψ` (“φ and ψ”), it suffices to prove `φ`, then to prove `ψ`. The Greek letters `φ` (phi) and `ψ` (psi) stand for arbitrary statements. Drag the <b>∧I</b> box from the palette to the work area: it has two inputs and one output. In this first chapter, the <b>formulas must be written</b> before connecting: click the label of the left input and type `A`, then the label of the right input and type `B`. The output becomes `A ∧ B`: that is the box's rule. Finally, connect the wires.",
  },
  hint: {
    fr: "Écrivez A sur l'entrée gauche de ∧I et B sur l'entrée droite ; reliez ensuite A et B à ces entrées, puis la sortie de ∧I à « À montrer ».",
    en: "Write A on the left input of ∧I and B on the right input; then connect A and B to these inputs, and ∧I's output to “To prove”.",
  },
  notation: {
    fr: '`A ∧ B` se lit « `A` et `B` » : cette affirmation est vraie lorsque `A` et `B` le sont toutes deux.',
    en: '`A ∧ B` reads “`A` and `B`”: this statement is true when `A` and `B` are both true.',
  },
  more: {
    fr: 'La boîte se nomme ∧I, pour « introduction de la conjonction » : <i>conjonction</i> est le terme formel désignant le « et ». Avec deux hypothèses, on note `A, B ⊢ A ∧ B`.',
    en: 'The box is called ∧I, for “conjunction introduction”: <i>conjunction</i> is the formal term for “and”. With two hypotheses, one writes `A, B ⊢ A ∧ B`.',
  },
});
