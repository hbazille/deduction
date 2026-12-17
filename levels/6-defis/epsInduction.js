// Aucun ensemble ne s'appartient (récurrence sur ∈)
ND.addLevel({
  id: 'epsInduction',
  premises: ['(∀x (∀y (F(y,x) → ¬F(y,y)) → ¬F(x,x))) → ∀x ¬F(x,x)'],
  goal: '∀x ¬F(x,x)',
  rules: [],
  // difficulté : voir levels/README.md (boîtes de la solution, formules à trouver)
  stars: 2,
  intuitions: 0,
  title: {
    fr: "Aucun ensemble ne s'appartient",
    en: 'No set belongs to itself',
  },
  text: {
    fr: "Lisez `F(x,y)` comme « x appartient à y ». L'hypothèse est le principe de récurrence sur l'appartenance, appliqué à la propriété « ne pas s'appartenir » : si un ensemble possède la propriété dès que tous ses éléments la possèdent, alors tous les ensembles la possèdent. Montrez qu'aucun ensemble ne s'appartient.",
    en: 'Read `F(x,y)` as “x belongs to y”. The hypothesis is the principle of induction on membership, applied to the property “not belonging to oneself”: if a set has the property as soon as all its elements have it, then every set has it. Show that no set belongs to itself.',
  },
  hint: {
    fr: ["Que faut-il démontrer pour pouvoir utiliser l'hypothèse ?"],
    en: ['What must be proved in order to use the hypothesis?'],
  },
  more: {
    fr: "La récurrence sur l'appartenance découle de l'<i>axiome de fondation</i> de Zermelo-Fraenkel : il n'existe pas de suite infinie descendante `… ∈ x₂ ∈ x₁ ∈ x₀`. Elle généralise la récurrence sur les entiers à tous les ensembles. On en déduit de même qu'il n'y a pas de cycle `a ∈ b ∈ a`. Sans l'axiome de fondation, rien n'interdit un ensemble `x = {x}` : la théorie des ensembles <i>non bien fondés</i> de Peter Aczel (1988) en admet, et s'en sert pour modéliser des structures circulaires.",
    en: 'Induction on membership follows from the <i>axiom of foundation</i> of Zermelo–Fraenkel: there is no infinite descending sequence `… ∈ x₂ ∈ x₁ ∈ x₀`. It generalises induction on the integers to all sets. One deduces in the same way that there is no cycle `a ∈ b ∈ a`. Without the axiom of foundation, nothing forbids a set `x = {x}`: Peter Aczel’s theory of <i>non-well-founded</i> sets (1988) allows them, and uses them to model circular structures.',
  },
});
