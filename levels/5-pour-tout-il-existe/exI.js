// Démontrer un « il existe »
ND.addLevel({
  id: 'exI',
  premises: ['P(a)'],
  goal: '∃x P(x)',
  rules: ['exI'],
  requires: ['absurd'],
  title: {
    fr: 'Démontrer un « il existe »',
    en: 'Proving a “there exists”',
  },
  text: {
    fr: "Pour démontrer `∃x φ(x)`, on fournit un <b>exemple</b> : un objet `t` pour lequel on sait démontrer `φ(t)`. C'est la boîte <b>∃I</b>. Reliez d'abord sa sortie à « À montrer » ; faute de quoi la boîte ne peut deviner l'énoncé visé (on peut aussi cliquer sur l'une de ses étiquettes pour l'écrire soi-même).",
    en: 'To prove `∃x φ(x)`, one provides an <b>example</b>: an object `t` for which `φ(t)` can be proved. This is the <b>∃I</b> box. First connect its output to “To prove”; otherwise the box cannot guess the intended statement (one may also click one of its labels to write it oneself).',
  },
  hint: {
    fr: ['Une seule boîte suffit : laquelle démontre un « il existe » ?'],
    en: ['A single box is enough: which one proves a “there exists”?'],
  },
  notation: {
    fr: '`∃x P(x)` se lit « il existe un `x` tel que `P(x)` » : au moins un objet possède la propriété `P`.',
    en: '`∃x P(x)` reads “there exists an `x` such that `P(x)`”: at least one object has property `P`.',
  },
  more: {
    fr: "`∃` est le <i>quantificateur existentiel</i> ; l'exemple `t` porte le nom de <i>témoin</i>.",
    en: '`∃` is the <i>existential quantifier</i>; the example `t` is called a <i>witness</i>.',
  },
});
