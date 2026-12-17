// Démontrer un « si… alors »
ND.addLevel({
  id: 'impI',
  premises: [],
  goal: 'A → A',
  rules: ['impI'],
  requires: ['andComm', 'andAssoc'],
  title: {
    fr: 'Démontrer un « si… alors »',
    en: 'Proving an “if… then”',
  },
  text: {
    fr: "Pour démontrer `φ → ψ` (« si φ, alors ψ »), on <b>suppose</b> `φ`, puis on démontre `ψ`. La boîte <b>→I</b> est un <b>cadre</b> : en haut, à l'intérieur, une sortie fournit l'hypothèse `φ` ; en bas, à l'intérieur, une entrée attend `ψ`. Cette hypothèse n'est valable qu'à l'intérieur du cadre. Ici, aucune hypothèse n'est donnée au départ.",
    en: 'To prove `φ → ψ` (“if φ, then ψ”), one <b>assumes</b> `φ`, then proves `ψ`. The <b>→I</b> box is a <b>frame</b>: at the top, inside, an output provides the hypothesis `φ`; at the bottom, inside, an input expects `ψ`. This hypothesis is valid only inside the frame. Here, no hypothesis is given at the start.',
  },
  hint: {
    fr: ['Pour démontrer A → A, supposez A : que reste-t-il alors à montrer ?'],
    en: ['To prove A → A, assume A: what is then left to prove?'],
  },
  announce: {
    fr: "À partir de ce chapitre, vous n'avez plus à écrire les formules : en reliant les boîtes, celles-ci se complètent <b>d'elles-mêmes</b>, chaque fil transmettant ce que l'on sait d'un bout à l'autre. La règle fondamentale ne change pas : les deux extrémités d'un fil portent <b>toujours la même formule</b> ; simplement, l'application la complète pour vous, et refuse le fil si c'est impossible. Les lettres grecques `φ`, `ψ` désignent des formules encore inconnues, qui se précisent au fil des connexions. Il reste possible d'écrire une formule à la main, par un clic sur son étiquette, lorsque rien d'autre ne la détermine.",
    en: 'From this chapter on, you no longer have to write the formulas: as boxes are connected, formulas fill in <b>by themselves</b>, each wire carrying what is known from one end to the other. The fundamental rule does not change: both ends of a wire <b>always carry the same formula</b>; the application simply fills it in for you, and refuses the wire when that is impossible. The Greek letters `φ`, `ψ` stand for formulas not yet known, which become precise as connections are made. A formula can still be written by hand, by clicking its label, when nothing else determines it.',
  },
  notation: {
    fr: '`A → B` se lit « si `A`, alors `B` », ou encore « `A` implique `B` ».',
    en: '`A → B` reads “if `A`, then `B`”, or “`A` implies `B`”.',
  },
  more: {
    fr: "→I signifie « introduction de l'implication ». Sans hypothèse, on écrit `⊢ A → A`, rien ne figurant à gauche du symbole `⊢`.",
    en: '→I means “implication introduction”. With no hypothesis, one writes `⊢ A → A`, with nothing to the left of `⊢`.',
  },
});
