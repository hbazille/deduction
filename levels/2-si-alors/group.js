// Tutoriel : déplacer un groupe
ND.addLevel({
  id: 'group',
  premises: ['B', 'C'],
  goal: 'A → (A ∧ B) ∧ C',
  rules: [],
  requires: ['frameIn'],
  tuto: true,
  setup: {
    boxes: [
      { rule: 'impI', x: 40, y: 150, w: 250, h: 250 },
      { rule: 'andI', x: 470, y: 230 },
      { rule: 'andI', x: 520, y: 370 },
    ],
    wires: [
      [0, 'out', 'G', 'in0'],
      ['P1', 'out', 1, 'in1'],
      [1, 'out', 2, 'in0'],
      ['P2', 'out', 2, 'in1'],
    ],
  },
  title: {
    fr: 'Tutoriel : déplacer un groupe',
    en: 'Tutorial: moving a group',
  },
  text: {
    fr: "Deux boîtes, déjà reliées entre elles, se trouvent hors du cadre. Tracez un <b>rectangle</b> sur le fond de la zone de travail autour de ces deux boîtes afin de les sélectionner, puis faites glisser l'une d'elles : le groupe se déplace d'un seul tenant. Déposez-le dans le cadre. (Maj + clic permet également d'ajouter une boîte à la sélection.) Si seule la boîte du haut est déplacée, le fil qui la relie à l'autre devient rouge : un résultat obtenu dans un cadre ne peut pas en sortir.",
    en: 'Two boxes, already connected, lie outside the frame. Draw a <b>rectangle</b> on the work area background around both boxes to select them, then drag one of them: the group moves as a whole. Drop it in the frame. (Shift + click also adds a box to the selection.) If only the upper box is moved, the wire linking it to the other turns red: a result obtained inside a frame cannot leave it.',
  },
  hint: {
    fr: "Une fois le groupe dans le cadre : l'hypothèse A vers l'entrée gauche du premier ∧I, la sortie du second ∧I vers l'entrée située en bas du cadre.",
    en: 'Once the group is in the frame: hypothesis A to the left input of the first ∧I, the output of the second ∧I to the input at the bottom of the frame.',
  },
});
