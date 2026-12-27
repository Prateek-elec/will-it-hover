const test = require('node:test'), assert = require('node:assert/strict'), path = require('path'), { pathToFileURL } = require('url');
const { A, load } = require('../scripts/lib.js'), { db, builds } = load();

// A simple automatic pilot: turn towards the next gate, slow down when it is off to the side.
async function lap(o, hz) {
  const { createPilot, gateAt } = await import(pathToFileURL(path.join(__dirname, '../docs/world.js'))); const { P, stick, step, reset } = createPilot(); reset(o); let t = 0;
  while (P.best == null && t < 90) {
    const g = gateAt(P.next), near = Math.hypot(g.x - P.x, g.z - P.z), back = Math.min(4, near * .4), x = g.x + Math.sin(g.yaw) * back, z = g.z + Math.cos(g.yaw) * back, want = near < 2.5 ? g.yaw : Math.atan2(-(x - P.x), -(z - P.z)), d = Math.atan2(Math.sin(want - P.yaw), Math.cos(want - P.yaw));
    stick.y = Math.max(-1, Math.min(1, -d * 2.5)); stick.p = o.plane ? -1 : Math.max(.25, .75 - Math.abs(d)); stick.t = Math.max(-1, Math.min(1, (g.y - P.y) * .8)); step(1 / hz); t += 1 / hz;
    for (const k of ['x', 'y', 'z', 'yaw', 'roll', 'pitch', 'speed']) assert.ok(Number.isFinite(P[k]), k); assert.ok(Math.hypot(P.x + 10, P.z) < 45 && P.y >= .7 && P.y <= 12, 'stays inside the valley');
  }
  return P.best;
}
test('every aircraft can fly a full lap, at any screen refresh rate', async () => {
  for (const b of builds) {
    const t = b.kind === 'parts' ? A.analyse(b, db).twr : b.vtol ? 2.5 : 3, o = { max: Math.min(17, 9.5 + t * .7), grip: Math.min(3.2, 1.3 + t * .17), plane: !!b.plane && !b.vtol }, T = [];
    for (const hz of [30, 60, 144]) { const s = await lap(o, hz); assert.ok(s != null, `${b.id} did not finish at ${hz} Hz`); T.push(s); }
    assert.ok(Math.max(...T) / Math.min(...T) < 1.25, `${b.id} flies differently at different frame rates: ${T.map((q) => q.toFixed(1))}`);
  }
});
