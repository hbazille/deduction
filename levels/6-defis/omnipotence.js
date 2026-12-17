// Le paradoxe de l'omnipotence
ND.addLevel({
  id: 'omnipotence',
  premises: ['∀x (P(x) → (C(x) ∧ S(x)))', '∃x (P(x) ∧ C(x) ∧ ¬S(x))'],
  goal: '⊥',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 2,
  intuitions: 0,
  title: {
    fr: "Le paradoxe de l'omnipotence",
    en: 'The omnipotence paradox',
  },
  text: {
    fr: 'Un être omnipotent, `P(x)`, peut tout faire : créer une pierre si lourde que personne ne peut la soulever, `C(x)`, et soulever n’importe quelle pierre, `S(x)`. Or il en existe un qui a créé une telle pierre… sans pouvoir la soulever. Montrez que ces deux affirmations sont contradictoires.',
    en: 'An omnipotent being, `P(x)`, can do anything: create a stone so heavy that nobody can lift it, `C(x)`, and lift any stone, `S(x)`. Now there is one who created such a stone… without being able to lift it. Show that these two claims are contradictory.',
  },
  hint: {
    fr: ['Que dit la première hypothèse de l’être dont parle la seconde ?'],
    en: ['What does the first hypothesis say about the being the second one speaks of?'],
  },
  more: {
    fr: "Ce paradoxe, connu depuis le Moyen Âge (« Dieu peut-il créer une pierre qu'il ne peut pas soulever ? »), montre que la notion naïve de toute-puissance est contradictoire. Ici, la logique ne dit pas quelle hypothèse abandonner : on peut nier qu'un tel être existe, ou, comme Thomas d'Aquin, restreindre l'omnipotence à ce qui n'est pas contradictoire. La démonstration utilise d'ailleurs la contradiction elle-même comme conclusion : le but `⊥` signifie « ces hypothèses ne peuvent pas être toutes vraies ».",
    en: 'This paradox, known since the Middle Ages (“Can God create a stone He cannot lift?”), shows that the naive notion of omnipotence is contradictory. Logic does not say which hypothesis to give up: one may deny that such a being exists, or, like Thomas Aquinas, restrict omnipotence to what is not contradictory. Note that the proof takes the contradiction itself as its conclusion: the goal `⊥` means “these hypotheses cannot all be true”.',
  },
});
