// Utiliser une hypothèse
ND.addLevel({
  id: 'hyp',
  premises: ['A'],
  goal: 'A',
  rules: [],
  requires: [],
  title: {
    fr: 'Utiliser une hypothèse',
    en: 'Using a hypothesis',
  },
  text: {
    fr: "Une démonstration se présente ici comme un assemblage de <b>boîtes</b> reliées par des <b>fils</b>. En haut figurent les <b>hypothèses</b> : ce que l'on sait, ou ce que l'on suppose. En bas figure ce qu'il faut <b>démontrer</b>. Reliez la sortie de l'hypothèse `A` (le point ● situé sous la boîte) à l'entrée de la boîte « À montrer » (le point ● situé au-dessus).<br><br><b>Règle fondamentale :</b> un fil relie toujours une <b>sortie</b> et une <b>entrée</b> qui portent <b>exactement la même formule</b>. Ici, la sortie porte `A` et l'entrée attend `A` : le fil est donc permis. Il signifie « ce que l'on a obtenu ici est précisément ce dont on a besoin là ».",
    en: 'A proof is presented here as an assembly of <b>boxes</b> connected by <b>wires</b>. At the top are the <b>hypotheses</b>: what is known, or assumed. At the bottom is what must be <b>proved</b>. Connect the output of hypothesis `A` (the dot ● below the box) to the input of the “To prove” box (the dot ● above it).<br><br><b>Fundamental rule:</b> a wire always connects an <b>output</b> to an <b>input</b> carrying <b>exactly the same formula</b>. Here the output carries `A` and the input expects `A`: the wire is therefore allowed. It means “what has been obtained here is precisely what is needed there”.',
  },
  hint: {
    fr: "Appuyez sur le point situé sous « A », maintenez le bouton enfoncé et faites glisser jusqu'au point situé au-dessus de « À montrer ».",
    en: 'Press the dot below “A”, hold the button down and drag to the dot above “To prove”.',
  },
  notation: {
    fr: "`A` désigne une affirmation quelconque, par exemple « il pleut ». On ignore si elle est vraie : on la <b>suppose</b> vraie, et l'on cherche à en déduire… `A` elle-même.",
    en: '`A` stands for an arbitrary statement, for instance “it is raining”. Whether it is true is unknown: it is <b>assumed</b> true, and the aim is to deduce… `A` itself.',
  },
  more: {
    fr: "Les logiciens notent cet exercice `A ⊢ A`, ce qui se lit « sous l'hypothèse `A`, on peut démontrer `A` ». À gauche du symbole `⊢` figurent les hypothèses (on parle aussi de <i>prémisses</i>), séparées par des virgules ; à droite, ce qu'il faut démontrer. Une telle écriture s'appelle un <i>séquent</i>.",
    en: 'Logicians write this exercise `A ⊢ A`, read “under the hypothesis `A`, one can prove `A`”. To the left of the `⊢` symbol are the hypotheses (also called <i>premises</i>), separated by commas; to the right, what must be proved. Such an expression is called a <i>sequent</i>.',
  },
});
