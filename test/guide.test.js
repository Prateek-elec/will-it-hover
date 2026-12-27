const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const G = require('../docs/guide.js'), { A, load } = require('../scripts/lib.js'), { db, builds } = load(), quads = builds.filter((b) => b.kind === 'parts');

test('the KV rule of thumb covers every multirotor in the atlas', () => {
  for (const b of quads) { const c = A.resolve(b, db), v = G.tipSpeed(c.motor.kv, c.battery.cells, c.prop.diameter_in); assert.ok(v >= 110 && v <= 235, `${b.id}: ${v.toFixed(0)} m/s`); }
});
test('the motor finder suggests the motor each build really uses', () => {
  for (const b of quads) { const r = A.analyse(b, db), c = r.config, q = G.pick(db, { grams: r.auw_g, motors: b.motors, cells: c.battery.cells, inch: c.prop.diameter_in, twr: 2 }); assert.ok(q.list.some((x) => x.m.id === c.motor.id && x.ok), b.id); assert.ok(Math.abs(q.need - r.auw_g * 2 / b.motors) < 1e-6); }
});
test('C rating sums', () => {
  const p = G.pack({ mah: 1300, c: 100, need: 141, cells: 6 }); assert.equal(p.amps, 130); assert.ok(p.use > 1 && Math.ceil(p.needC) === 109); assert.ok(Math.abs(p.charge - 1.3) < 1e-9);
});
test('guide page links and ids exist', () => {
  const h = fs.readFileSync(path.join(__dirname, '../docs/guide.html'), 'utf8'), js = fs.readFileSync(path.join(__dirname, '../docs/guide.js'), 'utf8');
  for (const m of h.matchAll(/href="#([\w-]+)"/g)) assert.ok(h.includes(`id="${m[1]}"`), m[1]); for (const m of js.matchAll(/\$\('#([\w-]+)'\)/g)) assert.ok(h.includes(`id="${m[1]}"`) || js.includes(`id="${m[1]}"`), m[1]);
});
test('every news item has a real date, a label and a source', () => {
  const h = fs.readFileSync(path.join(__dirname, '../docs/news.html'), 'utf8'), items = h.split('<ol class="feed">').slice(1).flatMap((s) => s.split('</ol>')[0].split('<li>').slice(1)); assert.ok(items.length >= 10);
  for (const i of items) { const d = i.match(/datetime="(\d{4}-\d\d-\d\d)"/); assert.ok(d && !Number.isNaN(Date.parse(d[1])) && Date.parse(d[1]) <= Date.now() + 864e5, i.slice(0, 80)); assert.match(i, /class="srcs"><b[^>]*>(Official|Reported|Company claim)<\/b><a href="https:/); }
  for (const m of h.matchAll(/href="#([\w-]+)"/g)) assert.ok(h.includes(`id="${m[1]}"`), m[1]);
});
