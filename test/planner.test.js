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
  for (const goal of [{ payload_g: 0, minutes: 10 }, { payload_g: 500, minutes: 15 }, { payload_g: 0, minutes: 8, max_g: 1000 }, { payload_g: 8000, minutes: 5 }]) {
    const f = P.find(A, builds, db, goal); assert.ok(f.hits.length, JSON.stringify(goal));
    for (const h of f.hits) { const r = A.analyse(h.build, db, { parts: h.parts, payload_g: goal.payload_g }); assert.ok(r.hover_min >= goal.minutes); assert.notEqual(r.verdict, 'fail'); if (goal.max_g) assert.ok(r.auw_g <= goal.max_g); }
  }
});
test('an impossible goal finds nothing and offers the nearest', () => { const f = P.find(A, builds, db, { payload_g: 2000, minutes: 300 }); assert.equal(f.hits.length, 0); assert.ok(f.near.r.hover_min < 300); });
test('shopping totals count missing prices and the CSV is safe', () => {
  const L = [{ label: 'Motor', qty: 4 }, { label: '=HACK("x")', qty: 1, link: 'https://a.b' }]; assert.deepEqual(P.total(L, { Motor: 10.5 }), { sum: 42, priced: 1, of: 2 });
  const c = P.csv(L, { Motor: 10.5 }, '$'); assert.match(c, /"Motor","4","10.5","42",""/); assert.match(c, /"'=HACK\(""x""\)"/);
});

test('the builder always reaches a working aircraft by taking the top suggestion', () => {
  for (const j of P.JOBS) {
    const b = builds.find((x) => x.id === j.base), goal = { payload_g: j.payload || 0, minutes: j.minutes, want: j.want }; let picks = {};
    for (const s of P.STEPS) {
      if (s === 'fc' && !P.needsFc(b, db.escs.find((e) => e.id === picks.esc))) continue;
      const L = P.suggest(A, b, db, builds, picks, goal, s); assert.ok(L.length && !L[0].blocked, `${j.id} ${s}`); for (const q of L.filter((x) => x.blocked)) assert.ok(q.blocked.length > 10); picks = P.put(picks, s, L[0].id);
    }
    const prop = (id, m) => db.motors.find((x) => x.id === m).props.find((x) => x.id === id).diameter_in; assert.ok(prop(picks.prop, picks.motor) >= prop(b.parts.prop, b.parts.motor) * .8, `${j.id} propeller suits the size`);
    const r = A.analyse(b, db, { parts: { fc: null, ...picks }, payload_g: goal.payload_g }); assert.notEqual(r.verdict, 'fail', j.id); assert.ok(r.hover_min >= j.minutes * .8, `${j.id} hovers ${r.hover_min}`);
  }
});
test('what the visitor puts first changes the result the right way', () => {
  const b = builds.find((x) => x.id === 'longrange-7'), run = (want) => P.complete(A, b, db, builds, {}, { payload_g: 0, minutes: 5, want }).r, t = run('time'), p = run('thrust'), l = run('light');
  assert.ok(t.hover_min >= p.hover_min && t.hover_min >= l.hover_min); assert.ok(p.twr >= t.twr); assert.ok(l.auw_g <= t.auw_g);
});
test('another cell count scales thrust and current, and says so', () => {
  for (const b of parts) { const r = A.analyse(b, db); assert.equal(r.bench_cells, r.config.battery.cells, b.id); assert.ok(!r.checks.some((c) => c.id === 'bench'), b.id); }
  const b = builds.find((x) => x.id === 'longrange-7'), six = A.analyse(b, db), four = A.analyse(b, db, { parts: { battery: 'hrb-4s-5000' } }); near(four.max_motor_a / six.max_motor_a, 4 / 9, 1e-6); near(four.twr * four.auw_g / (six.twr * six.auw_g), 4 / 9, 1e-6);
  assert.equal(four.checks.find((c) => c.id === 'bench').status, 'warn'); assert.ok(Math.abs(four.hover.current * 4 / (four.hover.power / 3.9) - 1) < .1);
});
test('a 4-in-1 ESC without a controller on it needs one', () => {
  const b = builds.find((x) => x.id === 'cine-35'), id = db.escs.find((e) => e.type === '4in1' && !e.includes_fc).id; assert.equal(A.analyse(b, db, { parts: { esc: id } }).checks.find((c) => c.id === 'fc').status, 'fail'); assert.ok(!A.analyse(b, db).checks.some((c) => c.id === 'fc'));
});

test('no thrust table is better than physics allows', () => {
  for (const m of db.motors) for (const p of m.props) for (const [, g, , w] of p.table) { const T = g * .00981, area = Math.PI * (p.diameter_in * .0254) ** 2 / 4, ideal = Math.sqrt(T ** 3 / (2 * 1.225 * area)); assert.ok(ideal / w < (p.diameter_in < 8 ? .62 : .85), `${m.id} ${p.id} at ${g} g: ${(ideal / w).toFixed(2)}`); }
});

test("the maker's pack limit is used instead of the C rating", () => {
  const b = builds.find((x) => x.id === 'endurance-16'), r = A.analyse(b, db), k = r.checks.find((c) => c.id === 'battery-amps'); assert.equal(r.battery_a, 70); const h = A.analyse(b, db, { parts: { motor: 'mn5008-340' } }), q = h.checks.find((c) => c.id === 'battery-amps'); assert.equal(q.status, 'warn'); assert.match(q.detail, /200 A in short bursts/);
});
test('autopilot jobs only offer controllers that run an autopilot', () => {
  const j = P.JOBS.find((x) => x.id === 'learn'), b = builds.find((x) => x.id === j.base), L = P.suggest(A, b, db, builds, {}, { payload_g: 0, minutes: 12, want: 'balanced' }, 'fc'); assert.ok(L.length > 1); assert.ok(L.every((q) => q.item.firmware.some((w) => w === 'ArduPilot' || w === 'PX4')));
});

test('will it hover: hard days are never easier than a normal one, and a hopeless load says no', () => {
  for (const b of parts) { const D = P.days(A, b, db, {}, { payload_g: b.payload_g || 0 }), n = D[0]; for (const d of D) { assert.ok(d.min <= n.min + 1e-9 && d.twr <= n.twr + 1e-9, `${b.id} ${d.id}`); } const W = D.find((d) => d.id === 'worst'); assert.ok(W.min <= Math.min(...D.map((d) => d.min)) + 1e-9, b.id); }
  const b = builds.find((x) => x.id === 'cine-35'); assert.equal(P.days(A, b, db, {}, { payload_g: 6000 })[0].status, 'fail');
  // The mapping drone hovers longest at home, but has the least thrust to spare when everything goes wrong at once.
  const G = (id) => { const j = P.JOBS.find((x) => x.id === id), q = builds.find((x) => x.id === j.base), g = { payload_g: j.payload, minutes: j.minutes, want: j.want }; return P.days(A, q, db, P.complete(A, q, db, builds, {}, g).parts, g); };
  const map = G('map'), carry = G('carry'); assert.ok(map[0].min > carry[0].min && map.at(-1).twr < 1 && map.at(-1).min === 0); assert.ok(carry.at(-1).twr > 1.3);
});
test('the suggested swap really adds time and no new problem', () => {
  let n = 0; for (const b of parts) { const base = A.analyse(b, db), s = P.swap(A, b, db, builds, { ...b.parts }, { payload_g: b.payload_g || 0 }); if (!s) continue; n++; assert.ok(s.to.hover_min >= base.hover_min + 1 || b.payload_g); assert.ok(s.to.checks.filter((k) => k.status === 'fail').length <= s.from.checks.filter((k) => k.status === 'fail').length); } assert.ok(n > 0);
});
