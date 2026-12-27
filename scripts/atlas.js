#!/usr/bin/env node
// Usage: node scripts/atlas.js                          list all builds
//        node scripts/atlas.js longrange-7 --payload 500 --battery gnb-6s-3000-liion
const { A, load, kg, PROOF } = require('./lib.js');
const { db, builds } = load();
const args = process.argv.slice(2), id = args[0];
const die = (m) => { console.error(m); process.exit(2); };
if (!id) { builds.forEach((b) => console.log(b.id.padEnd(14), b.name.padEnd(30), (b.weight_label || '-').padEnd(10), PROOF[b.proof][0])); process.exit(0); }
const b = builds.find((x) => x.id === id) || die(`Unknown build "${id}". Run without arguments to list them.`);
if (b.kind !== 'parts') { console.log(`${b.name}: ${b.kit.name}`); b.kit.facts.forEach((f) => console.log(`  ${f[0]}: ${f[1]}`)); process.exit(0); }
const over = { parts: {} }, lists = { battery: 'batteries', motor: 'motors', esc: 'escs', frame: 'frames', fc: 'fcs' };
for (let i = 1; i < args.length; i += 2) {
  const k = args[i].replace(/^--/, ''), v = args[i + 1];
  if (v === undefined) die(`Missing value for ${args[i]}`);
  if (k === 'payload') { over.payload_g = Number(v); if (!(over.payload_g >= 0)) die('Payload must be a number of grams, 0 or more'); }
  else if (k === 'prop') over.parts.prop = v;
  else if (lists[k]) { if (!db[lists[k]].some((p) => p.id === v)) die(`Unknown ${k} "${v}". Options: ${db[lists[k]].map((p) => p.id).join(', ')}`); over.parts[k] = v; }
  else die(`Unknown option ${args[i]}`);
}
const r = A.analyse(b, db, over);
if (over.parts.prop && r.config.prop.id !== over.parts.prop) die(`No thrust data for prop "${over.parts.prop}" on ${r.config.motor.name}. Options: ${r.config.motor.props.map((p) => p.id).join(', ')}`);
console.log(`${b.name} (${PROOF[b.proof][0]})\n`);
r.lines.forEach((l) => console.log(`  ${String(l.qty).padStart(2)} x ${l.label.padEnd(46)} ${l.total.toFixed(0).padStart(6)} g${l.estimate ? '  (estimate)' : ''}`));
console.log(`\n  Takeoff weight ${kg(r.auw_g)}   Thrust-to-weight ${r.twr.toFixed(1)}:1   Hover time ${!r.hover_min ? 'cannot hover' : Math.round(r.hover_min) > Math.round(r.hover_min_low) ? `${r.hover_min_low.toFixed(0)}-${r.hover_min.toFixed(0)} min` : '~' + r.hover_min.toFixed(0) + ' min'}\n`);
r.checks.forEach((c) => console.log(`  ${c.status.toUpperCase().padEnd(8)} ${c.title}: ${c.detail}`));
process.exit(r.verdict === 'fail' ? 1 : 0);
