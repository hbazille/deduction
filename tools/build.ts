// Assemble l'application (src/, TypeScript) en un seul script classique : dist/app.js.
//   npm run build            une fois
//   npm run build -- --watch  à chaque modification de src/
// Un script classique (et non un module) : index.html s'ouvre aussi directement (file://).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const options: esbuild.BuildOptions = {
  entryPoints: [path.join(ROOT, 'src/app.ts')],
  outfile: path.join(ROOT, 'dist/app.js'),
  bundle: true,
  format: 'iife',
  target: 'es2020',
  charset: 'utf8',
  legalComments: 'none',
  banner: {
    js: '/* Atelier de déduction naturelle — © 2026 Hugo Bazille — CC BY-NC-SA 4.0.\n * Fichier produit par « npm run build » à partir de src/ : ne pas le modifier à la main. */',
  },
  logLevel: 'info',
};

if (process.argv.includes('--watch')) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
} else {
  await esbuild.build(options);
}
