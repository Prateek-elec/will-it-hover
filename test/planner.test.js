const test = require('node:test'), assert = require('node:assert/strict');
const { A, load } = require('../scripts/lib.js'), P = require('../docs/planner.js'), { db, builds } = load();
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} is not near ${b}`), parts = builds.filter((b) => b.kind === 'parts');

test('air density matches the standard atmosphere', () => { near(A.airRatio(), 1, 1e-9); near(A.airRatio({ alt_m: 0, temp_c: 15 }), 1, 1e-9); near(A.airRatio({ alt_m: 1500, temp_c: 5.25 }), .8638, .001); near(A.airRatio({ alt_m: 3000, temp_c: -4.5 }), .7423, .001); });
test('thin air cuts thrust and flight time, and never makes a current check easier', () => {
  for (const b of parts) { const a = A.analyse(b, db), h = A.analyse(b, db, { air: { alt_m: 3000, temp_c: 30 } }); assert.ok(h.twr < a.twr, b.id); assert.ok(h.max_motor_a >= a.max_motor_a, b.id); if (h.hover_min) assert.ok(h.hover_min < a.hover_min, b.id); }
});
test('hover power in thin air is never better than rotor theory allows', () => {
  for (const b of parts) { const o = { alt_m: 3000, temp_c: 35 }, s = A.analyse(b, db), h = A.analyse(b, db, { air: o }); if (h.hover) assert.ok(h.hover.power >= s.hover.power / Math.sqrt(A.airRatio(o)) - 1e-9, b.id); }
});
test('standard air changes nothing', () => { for (const b of parts) assert.equal(A.analyse(b, db, { air: { alt_m: 0, temp_c: 15 } }).hover_min, A.analyse(b, db).hover_min); });
test('every found build meets the goal and fails no check', () => {
  for (const goal of [{ payload_g: 0, minutes: 10 }, { payload_g: 500, minutes: 15 }, { payload_g: 0, minutes: 8, max_g: 1000 }, { payload_g: 10000, minutes: 5 }]) {
    const f = P.find(A, builds, db, goal); assert.ok(f.hits.length, JSON.stringify(goal));
    for (const h of f.hits) { const r = A.analyse(h.build, db, { parts: h.parts, payload_g: goal.payload_g }); assert.ok(r.hover_min >= goal.minutes); assert.notEqual(r.verdict, 'fail'); if (goal.max_g) assert.ok(r.auw_g <= goal.max_g); }
  }
});
test('an impossible goal finds nothing and offers the nearest', () => { const f = P.find(A, builds, db, { payload_g: 2000, minutes: 300 }); assert.equal(f.hits.length, 0); assert.ok(f.near.r.hover_min < 300); });
test('shopping totals count missing prices and the CSV is safe', () => {
  const L = [{ label: 'Motor', qty: 4 }, { label: '=HACK("x")', qty: 1, link: 'https://a.b' }]; assert.deepEqual(P.total(L, { Motor: 10.5 }), { sum: 42, priced: 1, of: 2 });
  const c = P.csv(L, { Motor: 10.5 }, '$'); assert.match(c, /"Motor","4","10.5","42",""/); assert.match(c, /"'=HACK\(""x""\)"/);
});
