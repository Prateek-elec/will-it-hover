const fs = require('fs'), path = require('path');
const A = require('../docs/core.js');
const ROOT = path.join(__dirname, '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
function load() {
  const db = {};
  for (const k of ['frames', 'motors', 'escs', 'fcs', 'batteries']) db[k] = read(`data/parts/${k}.json`);
  const builds = fs.readdirSync(path.join(ROOT, 'data/builds')).filter((f) => f.endsWith('.json'))
    .map((f) => read('data/builds/' + f)).sort((a, b) => a.order - b.order);
  for (const b of builds) if (b.kind === 'parts') b.weight_label = kg(A.analyse(b, db).auw_g);
  return { db, builds, real: read('data/real-builds.json') };
}
const kg = (g) => g < 1000 ? `${Math.round(g / 10) * 10} g` : `${(g / 1000).toFixed(1)} kg`;
const PROOF = {
  flown: ['Flown', 'We flew this aircraft, and the log is public.'],
  maker: ['Sold as a kit', 'The maker sells these parts together. We have not flown it ourselves.'],
  calculated: ['Calculated only', 'Nobody has reported flying this exact combination to us yet.'],
};
module.exports = { A, ROOT, load, kg, PROOF };
