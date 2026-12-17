// Tout le monde aime un amoureux
ND.addLevel({
  id: 'lovers',
  premises: ['∀x ∀y (∃z L(y,z) → L(x,y))', 'L(a,b)'],
  goal: '∀x ∀y L(x,y)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 3,
  intuitions: 1, // à trouver : la conclusion intermédiaire L(y,a) : tout le monde aime a
  title: {
    fr: 'Tout le monde aime un amoureux',
    en: 'Everybody loves a lover',
  },
  text: {
    fr: 'Lisez `L(x,y)` comme « x aime y ». Tout le monde aime quiconque aime quelqu’un, et `a` aime `b`. Montrez que tout le monde aime tout le monde.',
    en: 'Read `L(x,y)` as “x loves y”. Everybody loves anyone who loves someone, and `a` loves `b`. Show that everybody loves everybody.',
  },
  hint: {
    fr: ['Qui aime `a` ?', 'La première hypothèse peut servir plusieurs fois.'],
    en: ['Who loves `a`?', 'The first hypothesis may be used several times.'],
  },
  more: {
    fr: 'Un seul couple suffit : puisque `a` aime quelqu’un, tout le monde aime `a` ; chacun aime donc quelqu’un, et tout le monde aime chacun. Cet exercice, classique des manuels de logique, montre comment une hypothèse universelle appliquée en chaîne propage une information d’un objet à tous les autres.',
    en: 'A single couple is enough: since `a` loves someone, everybody loves `a`; so everyone loves someone, and everybody loves everyone. This exercise, a classic of logic textbooks, shows how a universal hypothesis applied in a chain spreads information from one object to all others.',
  },
});
