/* =====================================================================
 * app.ts — Point d'entrée de l'atelier dans le navigateur
 * ---------------------------------------------------------------------
 * Rattache les modules de l'interface à ui, expose window.ND (fichiers de
 * niveaux, débogage, tests de bout en bout), charge les niveaux, puis
 * démarre l'interface. esbuild en fait dist/app.js (npm run build).
 * ===================================================================== */
import { config } from './config.ts';
import * as L from './logic.ts';
import * as RU from './rules.ts';
import { Graph } from './graph.ts';
import { LV } from './levels.ts';
import * as EX from './export.ts';
import * as Store from './storage.ts';
import { I } from './i18n/index.ts';
import { ui } from './ui/context.ts';
import * as canvas from './ui/canvas.ts';
import * as dialogs from './ui/dialogs.ts';
import * as editing from './ui/editing.ts';
import * as geometry from './ui/geometry.ts';
import * as input from './ui/input.ts';
import * as levelMap from './ui/levelmap.ts';
import * as main from './ui/main.ts';
import * as overlays from './ui/overlays.ts';
import * as panels from './ui/panels.ts';

Object.assign(ui, { canvas, dialogs, editing, geometry, input, levelMap, main, overlays, panels });

// window.ND : levels/index.js y a déjà déposé le sommaire (levelIndex) ; les fichiers de niveaux
// y trouvent addLevel ; le reste sert au débogage et aux tests de bout en bout.
const g = globalThis as unknown as { ND?: Record<string, unknown> };
// réglages fournis par la page avant l'application (window.ND.config), utilisés par les tests de
// bout en bout pour ouvrir tous les niveaux sans changer src/config.ts
const given = g.ND?.config;
if (given && typeof given === 'object') Object.assign(config, given);
Object.assign((g.ND ??= {}), {
  config,
  logic: L,
  rules: RU,
  Graph,
  levels: LV,
  exporter: EX,
  storage: Store,
  i18n: I,
  ui,
  app: main.app,
});

// L'interface démarre une fois tous les fichiers de niveaux chargés.
LV.load().then(main.boot);
