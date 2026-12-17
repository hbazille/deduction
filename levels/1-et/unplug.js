// Tutoriel : débrancher un fil
ND.addLevel({
  id: 'unplug',
  premises: ['A', 'B'],
  goal: 'A ∧ B',
  rules: [],
  requires: ['andI'],
  tuto: true,
  setup: {
    boxes: [{ rule: 'andI', x: 150, y: 290, pins: { in0: 'B', in1: 'A' } }],
    wires: [
      ['P2', 'out', 0, 'in0'],
      ['P1', 'out', 0, 'in1'],
    ],
  },
  title: {
    fr: 'Tutoriel : débrancher un fil',
    en: 'Tutorial: unplugging a wire',
  },
  text: {
    fr: "Les formules de la boîte <b>∧I</b> ont été écrites à l'envers et ses fils croisés : elle démontre `B ∧ A`. Tentez de relier sa sortie à « À montrer » : la connexion est refusée, et un message en indique la raison. Pour <b>débrancher</b> un fil, faites-le glisser depuis l'entrée où il aboutit et relâchez-le dans le vide (ou cliquez sur le fil, puis sur ×). Corrigez ensuite les formules des entrées (clic sur leur étiquette) et rebranchez. En cas d'erreur, <b>Ctrl + Z</b> annule la dernière action.",
    en: "The formulas of the <b>∧I</b> box were written the wrong way round and its wires crossed: it proves `B ∧ A`. Try connecting its output to “To prove”: the connection is refused, and a message explains why. To <b>unplug</b> a wire, drag it from the input where it ends and release it in empty space (or click the wire, then ×). Then correct the inputs' formulas (click their labels) and reconnect. In case of error, <b>Ctrl + Z</b> undoes the last action.",
  },
  hint: {
    fr: "Débranchez les deux fils, écrivez A sur l'entrée gauche et B sur l'entrée droite, puis reliez A, B et la sortie.",
    en: 'Unplug both wires, write A on the left input and B on the right input, then connect A, B and the output.',
  },
});
