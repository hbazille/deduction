// Exploiter un « pour tout »
ND.addLevel({
  id: 'allE',
  premises: ['∀x P(x)'],
  goal: 'P(a)',
  rules: ['allE'],
  requires: ['absurd'],
  title: {
    fr: 'Exploiter un « pour tout »',
    en: 'Using a “for all”',
  },
  text: {
    fr: "Il est désormais question d'<b>objets</b>. Ce qui est vrai pour tout `x` est vrai en particulier pour l'objet `a` : c'est la boîte <b>∀E</b>. Une fois l'entrée reliée, la sortie devient `P(t)`, où `t` est un objet encore indéterminé, qui se précise lorsque l'on relie la sortie.",
    en: 'From now on, <b>objects</b> come into play. What is true for every `x` is true in particular for the object `a`: this is the <b>∀E</b> box. Once the input is connected, the output becomes `P(t)`, where `t` is an object not yet determined, which becomes precise when the output is connected.',
  },
  hint: {
    fr: ['Une seule boîte suffit : laquelle exploite un « pour tout » ?'],
    en: ['A single box is enough: which one makes use of a “for all”?'],
  },
  notation: {
    fr: 'Les minuscules `a`, `s`, `x`… désignent des objets. `P(x)` se lit « `x` possède la propriété `P` », et `R(x,y)` « `x` est en relation `R` avec `y` ». `∀x P(x)` se lit « pour tout `x`, `P(x)` » : tous les objets possèdent la propriété `P`.',
    en: 'Lower-case `a`, `s`, `x`… denote objects. `P(x)` reads “`x` has property `P`”, and `R(x,y)` “`x` is in relation `R` with `y`”. `∀x P(x)` reads “for all `x`, `P(x)`”: every object has property `P`.',
  },
  more: {
    fr: 'On aborde ici la <i>logique du premier ordre</i>. `∀` est le <i>quantificateur universel</i> ; ∀E signifie « élimination de ∀ ».',
    en: 'This is where <i>first-order logic</i> begins. `∀` is the <i>universal quantifier</i>; ∀E means “∀ elimination”.',
  },
});
