// Packs src/ into app.js and stage.js. Run from the site folder after changing anything in src:  node tools/build.mjs   (needs: npm i three esbuild)
import { build } from 'esbuild'; import { fileURLToPath } from 'url'; import fs from 'fs';
const at = p => fileURLToPath(new URL('../' + p, import.meta.url)), site = process.env.SITE || at(''), common = { bundle: true, minify: true, target: ['es2020', 'safari14.1'], legalComments: 'none', logLevel: 'warning', nodePaths: process.env.LIB ? [process.env.LIB] : [] };
await build({ ...common, entryPoints: [site + '/src/page.js'], outfile: site + '/app.js', format: 'iife' }); await build({ ...common, entryPoints: [site + '/src/stage.js'], outfile: site + '/stage.js', format: 'esm' });
for (const f of ['app.js', 'stage.js']) console.log(f, Math.round(fs.statSync(site + '/' + f).size / 1024) + ' KB');
