// Génère widget-plan.json : la carte « Au programme » de Vesper pour chaque scène g,
// pour le widget Android. À relancer après chaque changement du programme :
//   node scripts/plan-widget.mjs
import fs from 'fs'; import vm from 'vm';
const html = fs.readFileSync('index.html', 'utf8');
const js = html.slice(html.indexOf("'use strict';"), html.indexOf('// ───────────────────────── ÉTAT'));
const ctx = { window: {}, console }; vm.createContext(ctx);
for (let i = 0; i <= 6; i++) vm.runInContext(fs.readFileSync(`story/chapitre${i}.js`, 'utf8'), ctx);
let G = 1;
vm.runInContext(js.replace("'use strict';", '') + `
;globalThis.__api = { TOTAL, planSemaine, descActuelle, setG: g => { prochaineScene = () => g; } };`, ctx);
const A = ctx.__api, semaines = [], index = {}, parG = [];
for (let g = 1; g <= A.TOTAL; g++) {
  A.setG(g);
  const D = A.descActuelle(), P = A.planSemaine();
  const sem = P.map(jour => jour.map(e => e.libre ? { m: e.m, libre: e.libre } : { m: e.m, t: D[e.p] }));
  const k = JSON.stringify(sem);
  if (!(k in index)) { index[k] = semaines.length; semaines.push(sem); }
  parG.push(index[k]);
}
fs.writeFileSync('widget-plan.json', JSON.stringify({ debut: '2026-11-09', total: A.TOTAL, semaines, parG }));
console.log(A.TOTAL, 'scènes,', semaines.length, 'semaines,', fs.statSync('widget-plan.json').size, 'octets');
