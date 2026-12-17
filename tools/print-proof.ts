// Affiche la preuve d'un niveau (rédigée en français et en anglais, puis l'arbre en LaTeX),
// construite à partir de sa solution de référence (tests/helpers/solutions.ts).
//   npm run proof -- <identifiant-du-niveau>
import { loadEngine } from '../tests/helpers/engine.ts';
import { solveLevel, exportProof } from '../tests/helpers/solve.ts';
import { SOLUTIONS } from '../tests/helpers/solutions.ts';

const id = process.argv[2] ?? '';
const ND = loadEngine();
const lv = ND.levels.byId[id];
if (!lv || !SOLUTIONS[id]) {
  console.error(`Niveau inconnu : « ${id} ». Identifiants : ${ND.levels.levels.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
const res = solveLevel(ND, lv, SOLUTIONS[id]);
if (!res.ok) {
  console.error(res.problems.join('\n'));
  process.exit(1);
}
const ex = exportProof(ND, res.graph);
console.log([ex.fr.plain, ex.en.plain, ex.tex].join('\n\n'));
