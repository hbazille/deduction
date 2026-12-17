import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEngine } from '../helpers/engine.ts';
import { solveLevel, exportProof } from '../helpers/solve.ts';
import { SOLUTIONS } from '../helpers/solutions.ts';

const ND = loadEngine();
const { logic: L } = ND;
const LV = ND.levels;
const check = (name: string, cond: unknown) => assert.ok(cond, name);

test('tous les niveaux du sommaire sont présents', () => {
  assert.deepEqual(ND.missingFiles, [], 'fichiers de niveaux introuvables');
  assert.deepEqual(LV.missing, [], 'niveaux inscrits au sommaire mais jamais déclarés');
});

test('graphe de déblocage, carte des niveaux et défis', () => {
  for (const lv of LV.levels) {
    for (const r of lv.req) {
      if (LV.byId[r].optional)
        check(`« ${lv.id} » dépend du niveau facultatif « ${r} » : un élève pourrait rester bloqué`, false);
    }
    if (lv.ancestors.has(lv.id)) check('cycle de prérequis passant par ' + lv.id, false);
    if (Array.isArray(lv.requires) && lv.requires.length !== lv.req.length)
      check('prérequis inconnu dans ' + lv.id, false);
  }
  // en ne faisant que les niveaux obligatoires, on doit pouvoir tout ouvrir
  const done = new Set<string>();
  for (let changed = true; changed;) {
    changed = false;
    for (const lv of LV.levels)
      if (!lv.optional && !done.has(lv.id) && LV.isUnlocked(lv.id, done)) {
        done.add(lv.id);
        changed = true;
      }
  }
  // (les défis, eux, demandent un nombre de niveaux réussis qui peut inclure des facultatifs)
  LV.levels
    .filter((lv) => !lv.bonus)
    .forEach((lv) =>
      check(`niveau « ${lv.id} » inaccessible sans les niveaux facultatifs`, LV.isUnlocked(lv.id, done)),
    );
  // carte des niveaux : chaque flèche descend d'au moins une couche, chaque niveau apparaît une fois
  const lay = LV.layout();
  LV.levels.forEach((lv) =>
    lv.req.forEach((r) => check(`flèche ${r} → ${lv.id} montante dans la carte`, lay.layer[r] < lay.layer[lv.id])),
  );
  const nBase = LV.levels.filter((l) => !l.bonus).length;
  check(
    'carte : chaque niveau placé une fois',
    lay.layers.flat().length === nBase && new Set(lay.layers.flat()).size === nBase,
  );
  // croisements de flèches (une flèche qui passe derrière une case compte comme un croisement) :
  // 5 avec les lignes actuelles, tous parmi les quantificateurs, dont les deux premières lignes
  // restent centrées ; si ce nombre monte, revoir LV.layout ou les prérequis
  check(`carte : ${lay.crossings} croisements de flèches (5 au plus attendus)`, lay.crossings <= 5);
  // chaque chapitre commence sous les précédents
  for (const lv of LV.levels.filter((l) => !l.bonus))
    for (const o of LV.levels.filter(
      (l) => !l.bonus && LV.chapters.findIndex((c) => c.id === l.ch) < LV.chapters.findIndex((c) => c.id === lv.ch),
    ))
      check(`carte : « ${lv.id} » pas sous « ${o.id} », d'un chapitre précédent`, lay.layer[o.id] < lay.layer[lv.id]);
  // sur un petit graphe en X, le réordonnancement supprime le croisement sans changer de ligne
  const toy = [
    { id: 'a', req: [] },
    { id: 'b', req: [] },
    { id: 'c', req: ['b'] },
    { id: 'd', req: ['a'] },
  ];
  const toyLayers = [
    ['a', 'b'],
    ['c', 'd'],
  ];
  const left = LV.reduceCrossings(toyLayers, { a: 0, b: 0, c: 1, d: 1 }, toy, () => false, {
    slot: 100,
    row: 84,
    nodeH: 56,
  });
  check('carte : croisement en X défait', left === 0 && toyLayers.every((r) => r.length === 2));
  check(
    'carte : défis rangés à part',
    lay.bonus.length === LV.levels.length - nBase && lay.bonus.every((id) => LV.byId[id].bonus),
  );
  // défis : fermés tant que le seuil de niveaux réussis du parcours principal n'est pas atteint
  const bonus = LV.levels.filter((l) => l.bonus);
  check('au moins un défi', bonus.length > 0);
  const base = LV.levels.filter((l) => !l.bonus).map((l) => l.id);
  const threshold = LV.bonusThreshold();
  check(`seuil des défis (${threshold}) atteignable`, threshold > 0 && threshold <= base.length);
  const below = new Set(base.slice(0, threshold - 1));
  const at = new Set(base.slice(0, threshold));
  bonus.forEach((b) => {
    check(`défi « ${b.id} » : sans prérequis propre`, b.req.length === 0);
    check(`défi « ${b.id} » : fermé sous le seuil`, !LV.isUnlocked(b.id, below));
    check(`défi « ${b.id} » : ouvert au seuil`, LV.isUnlocked(b.id, at));
    ['lem', 'notAllE', 'notExE', 'contrap', 'exE', 'notNotE'].forEach((r) =>
      check(`défi « ${b.id} » : règle ${r} disponible`, LV.rulesFor(b.id).has(r)),
    );
  });
  // hors des défis, une technique avancée n'est que prêtée à un niveau précis, sans passer à ses successeurs
  for (const l of LV.levels.filter((x) => !x.bonus)) {
    if (LV.rulesFor(l.id).has('lem'))
      check(`« ${l.id} » hérite du tiers exclu, réservé aux défis ou prêté à un seul niveau`, l.rules?.includes('lem'));
  }
  // les règles introduites par un niveau facultatif ne doivent servir qu'aux niveaux qui en dépendent
  LV.levels
    .filter((l) => l.optional && l.rules?.length)
    .forEach((l) => check(`le niveau facultatif « ${l.id} » introduit une règle`, false));
});

test("indices : un ou deux par niveau, autant en français qu'en anglais", () => {
  ND.levels.levels.forEach((lv) => {
    const n = (x: string | string[] | undefined) => ([] as string[]).concat(x ?? []).filter(Boolean).length;
    check(`indices de « ${lv.id} » : 1 ou 2`, n(lv.hint?.fr) >= 1 && n(lv.hint?.fr) <= 2);
    check(`indices de « ${lv.id} » : autant en anglais`, n(lv.hint?.fr) === n(lv.hint?.en));
  });
});

// Chaque niveau : sa solution aboutit, n'utilise que des règles disponibles, et s'exporte proprement.
test('conseils « Comment faire » : rattachés à un niveau existant, un texte par langue', () => {
  const ids = ND.tips.map((tip) => tip.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants de conseils en double');
  for (const tip of ND.tips) {
    if (tip.from) assert.ok(LV.byId[tip.from], `conseil « ${tip.id} » rattaché au niveau inconnu « ${tip.from} »`);
  }
  for (const [lang, data] of Object.entries(ND.langs)) {
    assert.deepEqual(Object.keys(data.tips), ids, `${lang} : un texte par conseil, dans l'ordre de tips.ts`);
    for (const id of ids) assert.ok(data.tips[id].trim(), `${lang} : conseil « ${id} » vide`);
  }
});

test('défis : thèmes, et difficulté conforme à la règle (boîtes, formules à trouver)', () => {
  const bonus = LV.levels.filter((l) => l.bonus);
  const chapter = LV.chapters.find((c) => c.bonus)!;
  assert.ok(chapter.themes.length > 1, 'les défis sont rangés par thème');
  for (const lv of bonus) {
    assert.ok(Number.isInteger(lv.theme), `${lv.id} : sans thème`);
    const intuitions = lv.intuitions ?? -1;
    assert.ok(Number.isInteger(intuitions) && intuitions >= 0, `${lv.id} : intuitions manquant`);
    const g = solveLevel(ND, lv, SOLUTIONS[lv.id]).graph;
    const boxes = g.order.filter((id) => !['prem', 'goal'].includes(g.boxes[id].rule)).length;
    assert.equal(
      lv.stars,
      LV.starsFor(boxes, intuitions),
      `${lv.id} : ${boxes} boîtes et ${intuitions} formule(s) à trouver donnent ${LV.starsFor(boxes, intuitions)} étoile(s)`,
    );
  }
  // dans chaque thème, du plus facile au plus difficile
  chapter.themes.forEach((_, k) => {
    const stars = bonus.filter((l) => l.theme === k).map((l) => l.stars);
    assert.deepEqual(
      stars,
      [...stars].sort((a, b) => (a ?? 0) - (b ?? 0)),
      `thème ${k} : ordre de difficulté`,
    );
  });
});

for (const lv of LV.levels) {
  test(`niveau « ${lv.id} » : solution, règles disponibles, exports`, () => {
    const build = SOLUTIONS[lv.id];
    assert.ok(build, `solution manquante dans tests/helpers/solutions.ts`);
    const res = solveLevel(ND, lv, build);
    assert.ok(res.ok, res.problems.join('\n'));
    const avail = LV.rulesFor(lv.id); // règles du niveau et de ses ancêtres dans le graphe
    const unavailable = [...res.usedRules].filter((r) => !avail.has(r));
    assert.deepEqual(unavailable, [], 'règles pas encore disponibles à ce niveau');

    const ex = exportProof(ND, res.graph);
    const goal = L.show(res.graph.boxes[res.graph.goalId].f!);
    assert.ok(ex.tree, 'arbre de preuve');
    assert.equal(L.show(ex.tree.f), goal, "racine de l'arbre = objectif");
    const braces = (re: RegExp) => (ex.tex.match(re) || []).length;
    assert.equal(braces(/\{/g), braces(/\}/g), 'LaTeX équilibré');
    assert.ok(!/[φψχ₀-₉]/.test(ex.tex.replace(/\\varphi|\\psi|\\chi/g, '')), 'LaTeX sans symbole Unicode');
    const lines = ex.fr.plain.split('\n');
    assert.ok(lines[lines.length - 2].includes(goal), "la preuve rédigée se termine par l'objectif");
    assert.ok(!/[φψχ][₀-₉]|t[₀-₉]/.test(ex.fr.plain + ex.html), 'pas de métavariable dans la preuve');
    for (const lang of ['fr', 'en'] as const)
      assert.ok(!/\{\w+\}/.test(ex[lang].plain), `preuve rédigée (${lang}) : aucune phrase à trou non remplie`);

    // enregistrement : la preuve se relit à l'identique (texte JSON, comme dans le navigateur)
    const saved = JSON.parse(JSON.stringify(res.graph.serialize()));
    const back = ND.Graph.restore(ND.Graph.fromLevel(lv), saved);
    assert.ok(back, 'preuve enregistrée relue');
    assert.ok(back.status().complete, 'preuve relue complète');
    assert.deepEqual(back.serialize(), saved, 'relecture fidèle');
  });
}
