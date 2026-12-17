// Réfuter
ND.addLevel({
  id: 'notI',
  premises: ['A'],
  goal: '¬¬A',
  rules: ['notI', 'notE'],
  requires: ['orDist', 'orAssoc'],
  title: {
    fr: 'Réfuter',
    en: 'Refuting',
  },
  text: {
    fr: "<b>Réfuter</b> `φ`, c'est démontrer `¬φ` (« non φ ») : on suppose `φ` et l'on aboutit à une contradiction, notée `⊥`. C'est la boîte <b>¬I</b>. Pour obtenir une contradiction, il suffit de disposer à la fois de `φ` et de `¬φ` : c'est la boîte <b>¬E</b>.",
    en: 'To <b>refute</b> `φ` is to prove `¬φ` (“not φ”): one assumes `φ` and reaches a contradiction, written `⊥`. This is the <b>¬I</b> box. To obtain a contradiction, it suffices to have both `φ` and `¬φ`: this is the <b>¬E</b> box.',
  },
  hint: {
    fr: ['Pour réfuter ¬A, supposez ¬A et trouvez une contradiction.'],
    en: ['To refute ¬A, assume ¬A and find a contradiction.'],
  },
  notation: {
    fr: "`¬A` se lit « non `A` » : `A` est fausse. Le symbole `⊥` représente une <b>contradiction</b>, c'est-à-dire une affirmation qui ne peut jamais être vraie.",
    en: '`¬A` reads “not `A`”: `A` is false. The symbol `⊥` stands for a <b>contradiction</b>, that is, a statement that can never be true.',
  },
  more: {
    fr: "¬I et ¬E sont l'introduction et l'élimination de la négation ; `⊥` se lit aussi « absurde » ou « faux ». On peut considérer `¬A` comme une abréviation de `A → ⊥`.",
    en: '¬I and ¬E are negation introduction and elimination; `⊥` also reads “absurdity” or “false”. `¬A` may be regarded as shorthand for `A → ⊥`.',
  },
});
