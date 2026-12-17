// Tutoriel : placer une boîte dans un cadre
ND.addLevel({
  id: 'frameIn',
  premises: ['B'],
  goal: 'A → A ∧ B',
  rules: [],
  requires: ['impE'],
  tuto: true,
  setup: {
    boxes: [
      { rule: 'impI', x: 60, y: 140, w: 240, h: 230 },
      { rule: 'andI', x: 430, y: 250 },
    ],
    wires: [[0, 'out', 'G', 'in0']],
  },
  title: {
    fr: 'Tutoriel : placer une boîte dans un cadre',
    en: 'Tutorial: placing a box in a frame',
  },
  text: {
    fr: "La boîte ∧I se trouve <b>hors</b> du cadre →I : l'hypothèse `A` ne peut donc pas l'atteindre (essayez : le fil est refusé). Faites glisser ∧I <b>à l'intérieur</b> du cadre. Celui-ci s'agrandit de lui-même si nécessaire ; on peut également le redimensionner en tirant l'un de ses bords ou de ses coins.",
    en: 'The ∧I box lies <b>outside</b> the →I frame: hypothesis `A` therefore cannot reach it (try it: the wire is refused). Drag ∧I <b>inside</b> the frame. The frame grows by itself if necessary; it can also be resized by dragging one of its edges or corners.',
  },
  hint: {
    fr: "∧I dans le cadre ; l'hypothèse A vers l'entrée gauche, B vers l'entrée droite, la sortie vers l'entrée située en bas du cadre.",
    en: '∧I in the frame; hypothesis A to the left input, B to the right input, the output to the input at the bottom of the frame.',
  },
});
