// Charge le moteur de l'atelier dans Node, avec les niveaux (une seule fois).
// Le moteur est importé depuis src/ ; les fichiers de niveaux (levels/*.js, scripts classiques
// du navigateur) sont exécutés tels quels, comme dans la page.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as L from '../../src/logic.ts';
import * as RU from '../../src/rules.ts';
import { Graph } from '../../src/graph.ts';
import { LV } from '../../src/levels.ts';
import * as EX from '../../src/export.ts';
import { fr } from '../../src/i18n/fr.ts';
import { en } from '../../src/i18n/en.ts';
import { tips } from '../../src/i18n/tips.ts';
import type { LangData } from '../../src/i18n/types.ts';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const run = (file: string) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), { filename: file });

/** Le moteur, rangé comme window.ND dans la page (plus les textes des langues). */
export const ND = {
  logic: L,
  rules: RU,
  Graph,
  levels: LV,
  exporter: EX,
  /** textes de chaque langue */
  langs: { fr, en } as Record<string, LangData>,
  /** conseils « Comment faire » */
  tips,
  /** fichiers de niveaux annoncés par levels/index.js mais introuvables */
  missingFiles: [] as string[],
};
export type Engine = typeof ND;

let loaded = false;
/** Renvoie le moteur, niveaux compris (chargés et assemblés). */
export function loadEngine(): Engine {
  if (loaded) return ND;
  loaded = true;
  const g = globalThis as unknown as { window?: unknown; ND?: Record<string, unknown> };
  g.window = globalThis;
  run('levels/index.js');
  g.ND!.addLevel = LV.addLevel;
  for (const f of LV.files()) {
    if (fs.existsSync(path.join(ROOT, f.src))) run(f.src);
    else ND.missingFiles.push(f.src);
  }
  LV.assemble();
  return ND;
}
