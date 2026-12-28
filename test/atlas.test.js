const test = require('node:test'), assert = require('node:assert/strict');
const { execFile } = require('node:child_process'), { promisify } = require('node:util'), path = require('node:path');
const { A, ROOT, load, PROOF } = require('../scripts/lib.js');
const { db, builds, real } = load(), run = promisify(execFile);
const get = (id) => builds.find((b) => b.id === id);
const st = (r, id) => (r.checks.find((c) => c.id === id) || {}).status;

test('every part has an id, a weight and at least one https source', () => {
  for (const [k, list] of Object.entries(db)) {
    assert.equal(new Set(list.map((p) => p.id)).size, list.length, k + ' ids are unique');
    for (const p of list) {
      assert.ok(p.id && p.name, k); assert.ok(p.weight_g >= 0, p.id);
      assert.ok(p.sources.length && p.sources.every((s) => s.startsWith('https://')), p.id + ' sources');
    }
  }
});
test('thrust tables are physical', () => {
  for (const m of db.motors) for (const p of m.props) {
    for (let i = 1; i < p.table.length; i++) for (let c = 0; c < 4; c++) assert.ok(p.table[i][c] > p.table[i - 1][c], `${m.id}/${p.id} row ${i} col ${c} must rise`);
    for (const r of p.table) { const v = r[3] / r[2], cells = m.cells[0]; assert.ok(v > 3 * cells * 0.9 && v < 4.35 * m.cells[1], `${m.id}/${p.id} at ${r[0]}%: power/current implies ${v.toFixed(1)} V`); }
  }
});
test('builds are complete and reference real parts', () => {
  assert.equal(new Set(builds.map((b) => b.id)).size, builds.length);
  for (const b of builds) {
    for (const k of ['name', 'short', 'tagline', 'level', 'firmware']) assert.ok(b[k], `${b.id}.${k}`);
    for (const k of ['why', 'setup', 'mistakes', 'alternatives', 'use']) assert.ok(b[k].length, `${b.id}.${k}`);
    assert.ok(PROOF[b.proof], b.id);
    if (b.kind === 'parts') { const c = A.resolve(b, db); for (const k of ['frame', 'motor', 'prop', 'esc', 'battery']) assert.ok(c[k], `${b.id} ${k}`); assert.equal(c.prop.id, b.parts.prop); assert.ok(b.wiring.length); }
    else assert.ok(b.kit.sources.length);
  }
});
test('no published build has a failed check', () => {
  for (const b of builds.filter((x) => x.kind === 'parts')) assert.deepEqual(A.analyse(b, db).checks.filter((c) => c.status === 'fail'), [], b.id);
});
test('interpolation returns measured points exactly and blends between them', () => {
  const t = [[10, 100, 1, 10], [20, 200, 3, 30]];
  assert.equal(A.atThrust(t, 200).power, 30); assert.equal(A.atThrust(t, 150).power, 20); assert.equal(A.atThrust(t, 201), null);
});
test('low-throttle scaling predicts held-out bench points within 30 %', () => {
  let n = 0;
  for (const m of db.motors) for (const p of m.props) {
    if (m.id === 'tmotor-p2207v2-1950') continue; // table starts at 50 % and is not smooth
    const low = p.table.find((r) => r[0] >= 20), rest = p.table.filter((r) => r[1] > low[1]);
    const err = A.atThrust(rest, low[1]).power / low[3] - 1; n++;
    assert.ok(Math.abs(err) < 0.3, `${m.id}/${p.id}: ${(err * 100).toFixed(0)} %`);
  }
  assert.ok(n >= 8);
});
test('hover time is within 15 % of the figures Holybro publishes', () => {
  const L = builds.filter((b) => b.published_hover_min); assert.equal(L.length, 2);
  for (const b of L) { const m = A.published(b, db).hover_min; assert.ok(Math.abs(m / b.published_hover_min - 1) < 0.15, `${b.id} ${m.toFixed(1)}`); }
});
test('bad combinations are caught', () => {
  const lr = get('longrange-7');
  assert.equal(st(A.analyse(lr, db, { parts: { battery: 'hrb-4s-5000', motor: 'tmotor-p2207v2-1950' } }), 'motor-volts'), 'fail');
  assert.equal(st(A.analyse(lr, db, { parts: { battery: 'tattu-12s-16000' } }), 'esc-volts'), 'fail');
  assert.equal(st(A.analyse(lr, db, { parts: { esc: 'sb-f405mini-35' } }), 'esc-amps'), 'fail');
  assert.equal(st(A.analyse(lr, db, { parts: { motor: 'mn5008-340' } }), 'prop-fit'), 'fail');
  assert.equal(st(A.analyse(lr, db, { parts: { battery: 'gnb-6s-3000-liion' } }), 'battery-amps'), 'warn');
  assert.equal(st(A.analyse(lr, db, { payload_g: 50000 }), 'hover'), 'fail');
});
test('an unknown spec is never reported as a pass', () => {
  assert.equal(st(A.analyse(get('longrange-7'), db, { parts: { motor: 'mn5008-340' } }), 'motor-mount'), 'unknown');
  assert.equal(st(A.analyse(get('agri-10l'), db), 'mtow'), 'unknown');
  assert.notEqual(A.analyse(get('agri-10l'), db).verdict, 'pass');
});
test('more payload always means less hover time', () => {
  for (const b of builds.filter((x) => x.kind === 'parts')) { let last = Infinity; for (let g = 0; g <= 2000; g += 250) { const m = A.analyse(b, db, { payload_g: g }).hover_min; if (m === null) break; assert.ok(m < last, b.id); last = m; } }
});
test('motor spacing geometry', () => { assert.ok(Math.abs(A.neighbourSpacing(100, 4) - 70.71) < 0.01); assert.ok(Math.abs(A.neighbourSpacing(100, 6) - 50) < 1e-9); });
test('command line and generated files', async () => {
  const node = (...a) => run(process.execPath, a, { cwd: ROOT }), cli = path.join(ROOT, 'scripts/atlas.js');
  const [ok, bad, gen] = await Promise.all([node(cli, 'freestyle-5'), node(cli, 'freestyle-5', '--battery', 'nope').catch((e) => e), node(path.join(ROOT, 'scripts/generate.js'), '--check')]);
  assert.match(ok.stdout, /Hover time/); assert.equal(bad.code, 2); assert.match(gen.stdout, /up to date/);
  const readme = require('fs').readFileSync(path.join(ROOT, 'README.md'), 'utf8'); for (const b of builds) assert.ok(readme.includes(`[**${b.name}**](builds/${b.id}.md)`), `${b.id} is missing from the README table`);
});

test('every recommended part has a product link, and ArduPilot links only appear where ArduPilot runs', () => {
  const url = (u) => typeof u === 'string' && u.startsWith('https://');
  for (const p of [...db.frames, ...db.motors, ...db.escs, ...db.fcs, ...db.batteries, ...db.motors.flatMap((m) => m.props)]) assert.ok(url(p.link), p.id);
  let n = 0;
  for (const b of builds) {
    for (const a of b.alternatives) assert.ok(url(a[2]), `${b.id}: ${a[0]}`);
    const d = b.setup.flatMap((x) => A.docs(b, x.text || x)); n += d.length;
    if (!/ardupilot/i.test(b.firmware)) assert.equal(d.length, 0, b.id); else assert.ok(d.length > 0, b.id);
    for (const q of d) assert.ok(q.url.startsWith(`https://ardupilot.org/${b.plane ? 'plane' : 'copter'}/docs/`), q.url);
  }
  assert.ok(n > 20);
});
test('real builds: every row has a source, a sane result, and bad results stay in', () => {
  const R = real.map((x) => A.real(x, db, builds)); assert.ok(real.length >= 8);
  real.forEach((x, i) => {
    assert.ok(x.link.startsWith('https://') && ['maker', 'reviewer', 'pilot'].includes(x.who) && x.says[0] <= x.says[1], x.name);
    assert.ok(R[i].low > 0 && R[i].high >= R[i].low && Number.isFinite(R[i].gap), x.name);
  });
  const s = A.realSum(R); assert.equal(s.hit + s.near + s.off, s.n); assert.equal(s.off, R.filter((q) => Math.abs(q.gap) > 0.15).length);
  assert.equal(s.off, 1, 'the text says "1 is far off", so change it if this number changes');
  const nz = A.real(real.find((x) => /1400 mAh/.test(x.name)), db, builds); assert.ok(nz.own_g > 600 && nz.own_g < 800);
  assert.ok(s.heavy.every((v) => v > 0), 'the text says the estimate was too high on all of them');
});
