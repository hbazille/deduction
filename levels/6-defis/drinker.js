// Le paradoxe du buveur
ND.addLevel({
  id: 'drinker',
  premises: [],
  goal: '∃x (D(x) → ∀y D(y))',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : la formule du tiers exclu : ∀y D(y) ∨ ¬∀y D(y)
  title: {
    fr: 'Le paradoxe du buveur',
    en: 'The drinker paradox',
  },
  text: {
    fr: "« Dans tout bar où se trouve au moins une personne, il y a quelqu'un tel que, s'il boit, alors tout le monde boit. » Ici, `D(x)` se lit « x boit ». Surprenant ? Et pourtant, prouvez-le !",
    en: '“In every bar with at least one person in it, there is someone such that, if they drink, then everyone drinks.” Here, `D(x)` reads “x drinks”. Surprising? And yet, prove it!',
  },
  hint: {
    fr: [
      'Distinguez deux cas : tout le monde boit, ou non.',
      "Dans le second cas, cherchez quelqu'un qui ne boit pas : c'est lui qui convient.",
    ],
    en: [
      'Distinguish two cases: everyone drinks, or not.',
      'In the second case, look for someone who does not drink: that person will do.',
    ],
  },
  more: {
    fr: "Raymond Smullyan a rendu ce principe célèbre dans <i>Quel est le titre de ce livre ?</i> (1978). La démonstration repose sur le tiers exclu : elle n'indique pas <i>qui</i> est la personne cherchée, et la logique intuitionniste ne l'admet pas. Elle suppose aussi qu'il existe au moins un objet, comme toute la déduction naturelle usuelle.",
    en: 'Raymond Smullyan made this principle famous in <i>What Is the Name of This Book?</i> (1978). The proof relies on the law of excluded middle: it does not say <i>who</i> the person is, and intuitionistic logic does not accept it. It also assumes that at least one object exists, as does all usual natural deduction.',
  },
});
