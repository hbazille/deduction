// Exploiter un « si… alors »
ND.addLevel({
  id: 'impE',
  premises: ['A → B', 'A'],
  goal: 'B',
  rules: ['impE'],
  requires: ['impI'],
  title: {
    fr: 'Exploiter un « si… alors »',
    en: 'Using an “if… then”',
  },
  text: {
    fr: "Lorsque l'on sait `φ → ψ` et `φ`, on en déduit `ψ` : c'est la boîte <b>→E</b>. Par exemple, de « s'il pleut, le sol est mouillé » et de « il pleut », on déduit « le sol est mouillé ».",
    en: 'When `φ → ψ` and `φ` are known, `ψ` follows: this is the <b>→E</b> box. For instance, from “if it rains, the ground is wet” and “it rains”, one deduces “the ground is wet”.',
  },
  hint: {
    fr: ['Une seule boîte suffit : laquelle exploite un « si… alors » ?'],
    en: ['A single box is enough: which one makes use of an “if… then”?'],
  },
  more: {
    fr: "Ce raisonnement porte le nom de <i>modus ponens</i>, ou « élimination de l'implication » (→E).",
    en: 'This reasoning is called <i>modus ponens</i>, or “implication elimination” (→E).',
  },
});
