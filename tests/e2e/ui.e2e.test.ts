// Tests de bout en bout de l'interface, dans un vrai navigateur (Chromium, via Playwright).
//   npm run test:e2e
// Navigateur : celui de Playwright (`npx playwright install chromium`), ou celui indiqué par la
// variable d'environnement CHROMIUM_PATH.
import { test, before as beforeAll, after as afterAll, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { Server } from 'node:http';
import { chromium, type Browser, type Page, type Locator } from 'playwright';
import { start } from '../../tools/serve.ts';
import type { app } from '../../src/ui/main.ts';
import type { ui } from '../../src/ui/context.ts';
import type { LV } from '../../src/levels.ts';
import type * as Logic from '../../src/logic.ts';
import type { Graph } from '../../src/graph.ts';

// window.ND, tel que src/app.ts l'expose dans la page (code passé à page.evaluate)
declare global {
  var ND: { app: typeof app; ui: typeof ui; levels: typeof LV; logic: typeof Logic; Graph: typeof Graph };
}

let server: Server, url: string, browser: Browser, page: Page, errors: string[];

beforeAll(async () => {
  ({ server, url } = await start());
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

/** Un navigateur vierge, prêt pour les tests. */
async function newContext() {
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, locale: 'fr-FR' });
  // pas de polices externes : le test ne dépend pas du réseau
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  // tsx (qui exécute ce fichier) garde le nom des fonctions avec un appel à __name, que l'on
  // retrouve dans le code envoyé à la page par page.evaluate : la page doit le connaître
  await context.addInitScript('window.__name = (f) => f;');
  // tous les niveaux ouverts, quel que soit le réglage de src/config.ts
  await context.addInitScript('window.ND = { config: { unlockAll: true } };');
  return context;
}

beforeEach(async () => {
  const context = await newContext();
  page = await context.newPage();
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.ND && ND.app && ND.app.graph);
  await page.keyboard.press('Escape'); // fermer une éventuelle annonce
});

const goTo = async (id: string) => {
  await page.evaluate((lvId) => ND.app.startLevel(ND.levels.levels.findIndex((l) => l.id === lvId)), id);
  await page.keyboard.press('Escape');
};
const center = async (locator: Locator) => {
  const b = (await locator.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const dragBetween = async (from: Locator, to: Locator) => {
  const a = await center(from);
  const b = await center(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
};
const counts = () => page.evaluate(() => ({ boxes: ND.app.graph.order.length, wires: ND.app.graph.wires.length }));

test('la page se charge sans erreur, avec palette, canevas et niveaux', async () => {
  assert.equal((await page.locator('#boxes .box').count()) >= 2, true);
  assert.equal(await page.evaluate(() => ND.levels.levels.length > 40), true);
  assert.deepEqual(errors, []);
});

test('premier niveau : tirer un fil de l’hypothèse au but donne la victoire', async () => {
  await goTo('hyp');
  const out = page.locator('#boxes .c-prem .p-out .dot');
  const goal = page.locator('#boxes .c-goal .p-in .dot');
  await dragBetween(out, goal);
  await page.locator('.win').waitFor();
  assert.match(await page.locator('.win h2').innerText(), /Preuve|Proof/);
  await page.click('#wLevels');
  assert.equal(await page.locator('.dag-node').count(), await page.evaluate(() => ND.levels.levels.length));
  assert.deepEqual(errors, []);
});

test('poser une règle depuis la palette, puis annuler', async () => {
  await goTo('impE');
  const before = await counts();
  await page.click('.pal-block[data-rule="impE"]');
  assert.equal((await counts()).boxes, before.boxes + 1);
  await page.keyboard.press('Control+z');
  assert.equal((await counts()).boxes, before.boxes);
});

test('copier-coller un cadre duplique son contenu et ses fils internes', async () => {
  await goTo('syll');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const f = g.addBox('impI', 320, 140);
    const e = g.addBox('impE', 360, 200);
    e.parent = f.id + ':0';
    g.connect({ box: f.id, port: 'r0h' }, { box: e.id, port: 'in1' });
    ND.app.refresh();
  });
  const before = await counts();
  const frame = page.locator('#boxes .box.frame').first();
  const fb = (await frame.boundingBox())!;
  await page.mouse.click(fb.x + 60, fb.y + 12);
  await page.keyboard.press('Control+c');
  await page.keyboard.press('Control+v');
  const after = await counts();
  assert.equal(after.boxes, before.boxes + 2);
  assert.equal(after.wires, before.wires + 1);
});

test("cadre à deux zones : le contenu de chaque zone reste dans sa zone quand le cadre s'élargit", async () => {
  await goTo('orE');
  // cadre ∨E ; une boîte dans sa zone de droite ; un ∨E imbriqué dans sa zone de gauche
  const ids = await page.evaluate(() => {
    const g = ND.app.graph;
    const f = g.addBox('orE', 40, 120);
    ND.app.refresh();
    const right = document.querySelector(`.region[data-region="${f.id}:1"]`)!.getBoundingClientRect();
    const left = document.querySelector(`.region[data-region="${f.id}:0"]`)!.getBoundingClientRect();
    const z = ND.app.graph.boxes[f.id];
    const scale = right.width / (z.w! / 2);
    const b = g.addBox('orI1', Math.round(z.x + (right.left - left.left) / scale + 30), z.y + 70);
    b.parent = f.id + ':1';
    const inner = g.addBox('orE', z.x + 20, z.y + 70);
    inner.parent = f.id + ':0';
    ND.app.refresh();
    return { f: f.id, b: b.id, inner: inner.id };
  });
  const inZone = () =>
    page.evaluate(({ f, b, inner }) => {
      const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const within = (a: DOMRect, r: DOMRect) => a.left >= r.left - 1 && a.right <= r.right + 1;
      return {
        right: within(rect(`.box[data-box="${b}"]`), rect(`.region[data-region="${f}:1"]`)),
        left: within(rect(`.box[data-box="${inner}"]`), rect(`.region[data-region="${f}:0"]`)),
      };
    }, ids);
  assert.deepEqual(await inZone(), { right: true, left: true });
  // le ∨E imbriqué s'élargit (une boîte posée loin à droite dans sa zone) : le grand cadre aussi
  await page.evaluate(({ inner }) => {
    const g = ND.app.graph;
    const c = g.addBox('andI', g.boxes[inner].x + 500, g.boxes[inner].y + 60);
    c.parent = inner + ':0';
    ND.app.refresh();
  }, ids);
  assert.deepEqual(await inZone(), { right: true, left: true });
  // à la main : élargir puis rétrécir le grand cadre par son bord droit
  const grip = page.locator(`#boxes .box[data-box="${ids.f}"] > .rz-e`);
  const g0 = await center(grip);
  await page.mouse.move(g0.x, g0.y);
  await page.mouse.down();
  await page.mouse.move(g0.x + 150, g0.y, { steps: 5 });
  await page.mouse.up();
  assert.deepEqual(await inZone(), { right: true, left: true });
  const g1 = await center(grip);
  await page.mouse.move(g1.x, g1.y);
  await page.mouse.down();
  await page.mouse.move(g1.x - 600, g1.y, { steps: 5 });
  await page.mouse.up();
  assert.deepEqual(await inZone(), { right: true, left: true });
  assert.deepEqual(errors, []);
});

test("une fenêtre longue s'ouvre en haut, pas défilée jusqu'à son bouton", async () => {
  await page.setViewportSize({ width: 900, height: 420 });
  await page.evaluate(() => ND.ui.dialogs.showBonus(true));
  const card = page.locator('#modalCard');
  assert.ok(await card.evaluate((el) => el.scrollHeight > el.clientHeight + 50), 'la fenêtre doit défiler');
  await page.waitForTimeout(100);
  assert.equal(await card.evaluate((el) => el.scrollTop), 0);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1400, height: 900 });
});

test('la fenêtre de saisie reprend la formule actuelle', async () => {
  await goTo('impE');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const b = g.addBox('impE', 300, 300);
    g.connect({ box: g.order[0], port: 'out' }, { box: b.id, port: 'in0' });
    ND.app.refresh();
  });
  await page.locator('#boxes .c-imp .p-in .pf').first().click();
  assert.equal(await page.inputValue('#pIn'), 'A → B');
});

test('entrée à justifier : parcourt les entrées non reliées', async () => {
  await goTo('syll');
  await page.evaluate(() => {
    ND.app.graph.addBox('impE', 300, 300);
    ND.app.refresh();
  });
  // « À montrer » et les deux entrées de →E : trois entrées libres, parcourues dans l'ordre
  const seen = [];
  for (let k = 0; k < 4; k++) {
    await page.click('#btnSeek');
    seen.push(
      await page.evaluate(
        () =>
          [...document.querySelectorAll<HTMLElement>('.port.seek')].map((e) => e.dataset.box + '/' + e.dataset.port)[0],
      ),
    );
  }
  assert.equal(new Set(seen.slice(0, 3)).size, 3, 'trois entrées différentes');
  assert.equal(seen[3], seen[0], 'puis on recommence');
  assert.match(String(await page.textContent('.toast')), /sur 3/);
  assert.equal(await page.evaluate(() => ND.ui.selBoxes().size), 1, 'la boîte est sélectionnée');
});

test('fils en retrait : un fil passe sous les boîtes qui ne le concernent pas', async () => {
  await goTo('syll');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const prem = g.order.find((id) => g.boxes[id].rule === 'prem')!;
    Object.assign(g.boxes[prem], { x: 60, y: 40 });
    const e = g.addBox('impE', 520, 470);
    g.addBox('orI1', 300, 250); // sur le trajet du fil, sans rapport avec lui
    g.connect({ box: prem, port: 'out' }, { box: e.id, port: 'in0' });
    ND.app.refresh();
  });
  assert.equal(await page.getAttribute('#btnWires', 'aria-pressed'), 'false');
  assert.equal(await page.locator('#wires mask').count(), 0);
  await page.click('#btnWires');
  assert.equal(await page.getAttribute('#btnWires', 'aria-pressed'), 'true');
  assert.equal(await page.locator('#wires mask').count(), 1, 'le fil est masqué sous la boîte ∨I');
  // l'option est mémorisée
  await page.reload();
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#btnWires', 'aria-pressed'), 'true');
  await page.click('#btnWires');
});

test('la fenêtre de saisie reprend une formule en partie inconnue, à compléter', async () => {
  await goTo('socrates');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const prem = g.order.find((id) => /∀/.test(ND.logic.show(g.boxes[id].f || ND.logic.Bot)))!;
    const b = g.addBox('allE', 300, 300);
    g.connect({ box: prem, port: 'out' }, { box: b.id, port: 'in0' });
    ND.app.refresh();
    ND.ui.editing.openPin(b.id, 'out');
  });
  // la formule est là, le terme inconnu sélectionné
  const value = await page.inputValue('#pIn');
  assert.match(value, /^H\(t[₀-₉]+\) → M\(t[₀-₉]+\)$/);
  const hole = value.match(/t[₀-₉]+/)![0];
  const selected = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('#pIn')!;
    return input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
  });
  assert.equal(selected, hole, 'le terme inconnu est sélectionné');
  // tant qu'il reste une partie inconnue, on ne peut pas valider
  await page.keyboard.type('s');
  await page.click('#pOk');
  assert.match(String(await page.textContent('#pPrev')), new RegExp('Remplacez ' + hole));
  await page.fill('#pIn', 'H(s) → M(s)');
  await page.click('#pOk');
  assert.equal(await page.locator('#modalCard #pIn').count(), 0, 'fenêtre fermée');
});

test('indices dévoilés un par un', async () => {
  await goTo('tnd');
  await page.click('#hintBox summary');
  assert.equal(await page.locator('#hintBox p').count(), 1);
  await page.click('#hintMore');
  assert.equal(await page.locator('#hintBox p').count(), 2);
});

test('bac à sable : un exercice démontré est validé et mémorisé', async () => {
  await page.click('#btnLevels');
  await page.fill('#sbP', 'A');
  await page.fill('#sbG', 'A');
  await page.click('#sbGo');
  await page.evaluate(() => {
    const g = ND.app.graph;
    g.connect({ box: g.order[0], port: 'out' }, { box: g.goalId, port: 'in0' });
    ND.app.refresh();
  });
  await page.locator('.win').waitFor();
  await page.click('#wLevels');
  assert.equal((await page.locator('.mine li').count()) >= 1, true);
});

test('changer de langue traduit l’interface', async () => {
  await page.click('[data-lang="en"]');
  assert.equal(await page.locator('#appTitle').innerText(), 'Natural Deduction Workshop');
  await page.click('[data-lang="fr"]');
  assert.deepEqual(errors, []);
});

test('déplacer une boîte, sélection au rectangle, suppression, annulation', async () => {
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  await page.click('.pal-block[data-rule="andI"]');
  await page.keyboard.press('Escape');
  // les deux règles sont posées au même endroit : on saisit celle du dessus (∧I, la dernière)
  const box = page.locator('#boxes .box.c-and').first();
  const x0 = await page.evaluate(() => ND.app.graph.boxes[ND.app.graph.order.at(-1)!].x);
  const b = (await box.boundingBox())!;
  await page.mouse.move(b.x + 12, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 112, b.y + b.height / 2 + 40, { steps: 6 });
  await page.mouse.up();
  const x1 = await page.evaluate(() => ND.app.graph.boxes[ND.app.graph.order.at(-1)!].x);
  assert.ok(x1 > x0 + 50, `la boîte s'est déplacée (${x0} → ${x1})`);
  // rectangle autour de tout : toutes les boîtes sélectionnées, puis Suppr
  const c = (await page.locator('#canvas').boundingBox())!;
  await page.mouse.move(c.x + 3, c.y + 3);
  await page.mouse.down();
  await page.mouse.move(c.x + c.width - 30, c.y + c.height - 30, { steps: 8 });
  await page.mouse.up();
  assert.ok((await page.locator('#boxes .box.sel').count()) >= 4);
  const before = await counts();
  await page.keyboard.press('Delete');
  assert.equal((await counts()).boxes, before.boxes - 2, 'seules les deux boîtes de règles sont supprimées');
  await page.keyboard.press('Control+z');
  assert.equal((await counts()).boxes, before.boxes);
  assert.deepEqual(errors, []);
});

test('redimensionner un cadre par son coin', async () => {
  await goTo('impI');
  await page.click('.pal-block[data-rule="impI"]');
  const grip = page.locator('#boxes .box.frame .rz-se').first();
  const w0 = await page.evaluate(() => ND.app.graph.boxes[ND.app.graph.order.at(-1)!].w);
  await dragBetween(grip, page.locator('#canvas'));
  const w1 = await page.evaluate(() => ND.app.graph.boxes[ND.app.graph.order.at(-1)!].w);
  assert.notEqual(w1, w0);
});

test('poser une règle dans un cadre la range dans ce cadre', async () => {
  await goTo('syll');
  await page.click('.pal-block[data-rule="impI"]');
  const region = page.locator('#boxes .region').first();
  await dragBetween(page.locator('.pal-block[data-rule="impE"]'), region);
  const parent = await page.evaluate(() => ND.app.graph.boxes[ND.app.graph.order.at(-1)!].parent);
  assert.match(parent || '', /^b\d+:0$/);
});

test('débrancher un fil en le tirant depuis son entrée', async () => {
  await goTo('hyp');
  await dragBetween(page.locator('#boxes .c-prem .p-out .dot'), page.locator('#boxes .c-goal .p-in .dot'));
  await page.keyboard.press('Escape');
  assert.equal((await counts()).wires, 1);
  await dragBetween(page.locator('#boxes .c-goal .p-in .dot'), page.locator('#canvas'));
  assert.equal((await counts()).wires, 0);
});

test('menu contextuel, aide, zoom et recentrage', async () => {
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  await page
    .locator('#boxes .box.c-imp')
    .first()
    .click({ button: 'right', position: { x: 10, y: 20 } });
  assert.equal(await page.locator('#ctxMenu button').count(), 3);
  await page.click('#ctxMenu [data-act="front"]');
  assert.equal(await page.locator('#ctxMenu').isHidden(), true);
  await page.keyboard.press('Escape');
  await page.keyboard.press('?');
  assert.ok((await page.locator('table.help tr').count()) > 10);
  await page.keyboard.press('Escape');
  // bouton « ? » : un menu, aide, licence ou cookies
  await page.click('#btnHelp');
  assert.equal(await page.locator('#helpMenu').isVisible(), true);
  await page.click('#helpLicenseItem');
  assert.match(String(await page.textContent('#modalCard')), /CC BY-NC-SA 4\.0/);
  await page.keyboard.press('Escape');
  await page.click('#btnHelp');
  await page.click('#helpCookiesItem');
  assert.match(String(await page.textContent('#modalCard')), /stockage local/);
  assert.equal(await page.locator('#modalCard .warn-note').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.click('#btnHelp');
  await page.click('#helpKeysItem');
  assert.ok((await page.locator('table.help tr').count()) > 10);
  await page.keyboard.press('Escape');
  await page.click('#zOut');
  assert.equal(await page.locator('#zLbl').innerText(), '90%');
  await page.keyboard.press('c');
  assert.deepEqual(errors, []);
});

test('victoire : arbre de preuve et preuve rédigée', async () => {
  await goTo('impE');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const e = g.addBox('impE', 300, 300);
    g.connect({ box: g.order[0], port: 'out' }, { box: e.id, port: 'in0' });
    g.connect({ box: g.order[1], port: 'out' }, { box: e.id, port: 'in1' });
    g.connect({ box: e.id, port: 'out' }, { box: g.goalId, port: 'in0' });
    ND.app.refresh();
  });
  await page.locator('.win').waitFor();
  await page.click('#wTree');
  assert.ok((await page.locator('.pt .pt-rule, .pt [class^="pt-"]').count()) > 0);
  await page.keyboard.press('Escape');
  await page.click('#btnText');
  assert.match(await page.locator('#modalCard').innerText(), /\(1\)/);
});

test('recommencer, puis annuler, rend la preuve effacée', async () => {
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  const before = await counts();
  await page.click('#btnReset');
  assert.equal((await counts()).boxes, before.boxes - 1);
  await page.click('#btnUndo');
  assert.equal((await counts()).boxes, before.boxes);
});

test('bulles d’aide : règle de la palette, niveau de la carte', async () => {
  await goTo('impE');
  await page.hover('.pal-block[data-rule="impE"]');
  await page.locator('#tip:not([hidden])').waitFor();
  assert.match(await page.locator('#tip').innerText(), /→E/);
  await page.click('#btnLevels');
  await page.hover('.dag-node >> nth=3');
  assert.match(await page.locator('#tip').innerText(), /À montrer|To prove/);
});

const reload = async () => {
  await page.reload();
  await page.waitForFunction(() => window.ND && ND.app && ND.app.graph);
};

test('enregistrement : la preuve en cours est reprise après rechargement de la page', async () => {
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  await page.evaluate(() => {
    const g = ND.app.graph;
    const e = g.order.at(-1)!;
    g.connect({ box: g.order[0], port: 'out' }, { box: e, port: 'in0' });
    ND.app.refresh();
  });
  const before = await counts();
  await reload();
  assert.deepEqual(await counts(), before, 'mêmes boîtes et mêmes fils');
  assert.match(await page.locator('#toast').innerText(), /reprise|resumed/);
  // la carte signale le niveau en cours
  await page.click('#btnLevels');
  assert.equal(await page.locator('.dag-node.wip').count(), 1);
  await page.keyboard.press('Escape');
  // « Recommencer » efface la preuve en cours : au rechargement, on repart de zéro
  await page.click('#btnReset');
  await reload();
  assert.equal((await counts()).boxes, before.boxes - 1);
  assert.deepEqual(errors, []);
});

test('enregistrement : la preuve réussie reste consultable', async () => {
  await goTo('hyp');
  await dragBetween(page.locator('#boxes .c-prem .p-out .dot'), page.locator('#boxes .c-goal .p-in .dot'));
  await page.locator('.win').waitFor();
  await page.keyboard.press('Escape');
  await page.click('#btnReset'); // on efface la preuve affichée…
  assert.equal((await counts()).wires, 0);
  await reload();
  await goTo('hyp');
  await page.click('#showSolution'); // … mais la preuve réussie est gardée
  assert.equal((await counts()).wires, 1);
  assert.equal(await page.locator('#status').innerText(), '✓ Preuve complète');
  await page.waitForTimeout(600);
  assert.equal(await page.locator('#modal').isHidden(), true, 'pas de nouvelle fenêtre de victoire');
  await page.keyboard.press('Control+z');
  assert.equal((await counts()).wires, 0, 'annulable');
});

test('effacer la progression efface aussi les preuves enregistrées', async () => {
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  await page.click('#btnLevels');
  await page.click('#btnWipe');
  await page.click('#btnWipe');
  assert.equal(await page.evaluate(() => localStorage.getItem('nd_proofs')), null);
});

test('exporter puis importer la progression (autre navigateur)', async () => {
  // une progression : un niveau réussi, une preuve commencée
  await goTo('hyp');
  await dragBetween(page.locator('#boxes .c-prem .p-out .dot'), page.locator('#boxes .c-goal .p-in .dot'));
  await page.locator('.win').waitFor();
  await page.keyboard.press('Escape');
  await goTo('impE');
  await page.click('.pal-block[data-rule="impE"]');
  await page.click('#btnLevels');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#btnExport')]);
  assert.match(download.suggestedFilename(), /^atelier-deduction-\d{12}\.json$/);
  // le fichier téléchargé disparaît avec le navigateur : on garde son contenu
  const content = fs.readFileSync(await download.path());
  const backup = JSON.parse(content.toString('utf8'));
  assert.deepEqual(backup.progress.done, ['hyp']);
  assert.ok(backup.proofs.hyp.solution && backup.proofs.impE.draft);

  // un autre navigateur, vierge : on importe le fichier
  await page.context().close();
  const context = await newContext();
  page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.ND && ND.app && ND.app.graph);
  await page.keyboard.press('Escape');
  await page.click('#btnLevels');
  // un fichier qui n'est pas une sauvegarde est refusé
  await page.setInputFiles('#importFile', {
    name: 'x.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"a":1}'),
  });
  await page.locator('#ioMsg.bad').waitFor();
  await page.setInputFiles('#importFile', {
    name: download.suggestedFilename(),
    mimeType: 'application/json',
    buffer: content,
  });
  await page.click('#ioYes');
  assert.match(await page.locator('#toast').innerText(), /réussis\s?:\s?1\./);
  assert.equal(await page.evaluate(() => ND.app.graph.order.length), 4, 'preuve en cours reprise (impE)');
  assert.deepEqual(errors, []);
});

test('au début d’un niveau, la formule à montrer est centrée sous les hypothèses (même longue)', async () => {
  for (const id of ['unicorns', 'syll', 'hyp']) {
    await page.evaluate(
      (lvId) =>
        ND.app.startLevel(
          ND.levels.levels.findIndex((l) => l.id === lvId),
          { fresh: true },
        ),
      id,
    );
    await page.keyboard.press('Escape');
    const centers = await page.evaluate(() => {
      const g = ND.app.graph;
      const rect = (bid: string) => document.querySelector(`.box[data-box="${bid}"]`)!.getBoundingClientRect();
      const prem = g.order.filter((bid) => g.boxes[bid].rule === 'prem').map(rect);
      const goal = rect(g.goalId);
      const left = Math.min(...prem.map((r) => r.left));
      const right = Math.max(...prem.map((r) => r.right));
      return { premises: (left + right) / 2, goal: (goal.left + goal.right) / 2 };
    });
    assert.ok(Math.abs(centers.premises - centers.goal) <= 2, `${id} : ${JSON.stringify(centers)}`);
  }
});
