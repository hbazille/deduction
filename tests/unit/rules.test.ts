// Complétude des règles : chaque règle définie dans src/rules.ts a tout ce qu'il lui faut
// (aperçu, schéma d'aide, textes dans chaque langue, phrase de la preuve rédigée).
// Ajouter une règle sans l'un de ces éléments fait échouer ce fichier, avec le manque en clair.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEngine } from '../helpers/engine.ts';

const ND = loadEngine();
const { R, ORDER, ports } = ND.rules;
const LANGS = Object.keys(ND.langs);
const CATEGORIES = ['and', 'imp', 'or', 'not', 'quant', 'adv'];
// phrases attendues pour les règles à cadre (voir src/export.ts)
const FRAME_PHRASES: Record<string, string[]> = {
  impI: ['start', 'end'],
  notI: ['start', 'absurd', 'end'],
  orE: ['cases', 'case1', 'case2', 'end'],
  allI: ['start', 'end'],
  exE: ['start', 'end'],
};
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

test('les deux langues sont chargées', () => {
  assert.deepEqual(LANGS.sort(), ['en', 'fr']);
});

test("chaque règle a un sigle, une catégorie, un aperçu et un schéma d'aide", () => {
  assert.deepEqual(ORDER, Object.keys(R), "l'ordre de la palette suit les définitions");
  for (const id of ORDER) {
    const r = R[id];
    assert.ok(r.label, `${id} : sigle manquant`);
    assert.ok(CATEGORIES.includes(r.cat), `${id} : catégorie inconnue « ${r.cat} »`);
    assert.ok(r.mini, `${id} : aperçu (mini) manquant`);
    assert.ok(r.help && Array.isArray(r.help.prem) && r.help.concl, `${id} : schéma d'aide (help) incomplet`);
    assert.equal(
      r.help.prem.length,
      r.ins + r.regions.length,
      `${id} : le schéma d'aide n'a pas une prémisse par entrée`,
    );
  }
});

for (const lang of LANGS) {
  test(`textes des règles en ${lang}`, () => {
    const texts = ND.langs[lang].rules;
    assert.deepEqual(Object.keys(texts), ORDER, `${lang} : une fiche par règle, dans l'ordre de src/rules.ts`);
    for (const id of ORDER) {
      const e = texts[id];
      for (const field of ['name', 'desc', 'formal'] as const)
        assert.ok(typeof e[field] === 'string' && e[field], `${lang}/${id} : ${field} manquant`);
      const r = R[id];
      if (!r.regions.length) {
        // inférence simple : une phrase qui cite chaque entrée et la conclusion
        assert.ok(typeof e.proof === 'string', `${lang}/${id} : phrase de preuve (proof) manquante`);
        const used = placeholders(e.proof);
        assert.ok(used.includes('f'), `${lang}/${id} : la phrase de preuve doit citer la conclusion {f}`);
        ports(r).ins.forEach((_, k) =>
          assert.ok(used.includes(String(k)), `${lang}/${id} : la phrase de preuve doit citer l'entrée {${k}}`),
        );
      } else {
        const keys = FRAME_PHRASES[id];
        assert.ok(keys, `${id} : règle à cadre inconnue de la preuve rédigée (src/export.ts)`);
        const said = e.proof;
        for (const k of keys)
          assert.ok(typeof said === 'object' && said[k], `${lang}/${id} : phrase proof.${k} manquante`);
      }
    }
    for (const k of ['intro', 'none', 'hyp', 'direct', 'end'])
      assert.ok(
        ND.langs[lang].proof[k as keyof (typeof ND.langs)[string]['proof']],
        `${lang} : phrase générale proof.${k} manquante`,
      );
  });
}

test('la preuve rédigée utilise la phrase de la règle', () => {
  const g = ND.Graph.fromStrings(['A → B'], '¬B → ¬A');
  const box = g.addBox('contrap', 0, 0).id;
  g.connect({ box: g.order[0], port: 'out' }, { box, port: 'in0' });
  g.connect({ box, port: 'out' }, { box: g.goalId, port: 'in0' });
  const sol = g.solve();
  const tree = ND.exporter.tree(g, sol);
  const premises = [{ label: 'P1', f: ND.logic.parse('A → B') }];
  assert.match(ND.exporter.text(tree, 'fr', premises).plain, /De \(1\), par contraposition, on déduit ¬B → ¬A\./);
  assert.match(ND.exporter.text(tree, 'en', premises).plain, /From \(1\), by contraposition, we deduce ¬B → ¬A\./);
});
