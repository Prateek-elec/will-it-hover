// Mistakes found by engineers in December 2026. Each test stops one of them from coming back.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { A, load } = require('../scripts/lib.js'), G = require('../docs/guide.js'), P = require('../docs/planner.js'), X = require('../docs/explain.js'), { db, builds } = load(), parts = builds.filter((b) => b.kind === 'parts');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} is not near ${b}`);

const say = (b, over) => A.guide(b, b.kind === 'parts' ? A.analyse(b, db, over) : null); // the text a visitor sees
test('the motor finder scales bench thrust to the chosen battery', () => {
  const q = G.pick(db, { grams: 900, inch: 7, cells: 4, twr: 7, motors: 4 }), m = q.list.find((x) => x.m.id === 'hw-2807-1300'); assert.ok(m); near(m.max, 1072, 5); assert.equal(m.ok, false); assert.equal(m.scaled, true);
  for (const grams of [500, 900, 1500, 2500, 4000]) for (const inch of [5, 7, 10, 13, 15, 17]) for (const cells of [4, 6, 12]) for (const twr of [2.5, 4, 7]) for (const x of G.pick(db, { grams, inch, cells, twr, motors: 4 }).list) if (x.ok) assert.ok(Math.max(...x.p.table.map((r) => r[1])) * (cells / A.benchCells(x.p.table)) ** 2 >= grams * twr / 4 - 1e-6);
});
test('an old battery makes the drone weaker, not only shorter-lived', () => {
  const D = (id) => { const b = builds.find((x) => x.id === id); return P.days(A, b, db, {}, { payload_g: b.payload_g || 0 }); }, by = (l, id) => l.find((d) => d.id === id);
  const d = D('dev-500'); near(by(d, 'normal').twr, 2.73, .02); near(by(d, 'old').twr, 2.44, .03);
  assert.equal(by(D('agri-10l'), 'worst').status, 'fail');
  for (const b of parts) for (const q of P.days(A, b, db, {}, { payload_g: b.payload_g || 0 })) assert.ok(q.twr >= 1 || q.min === 0, `${b.id} ${q.id} cannot lift itself, so it has no hover time`);
});
test('a short-time ESC rating or a thin margin is never a plain pass', () => {
  for (const b of parts) { const r = A.analyse(b, db), e = r.config.esc, k = r.checks.find((c) => c.id === 'esc-amps'); if (k.status === 'pass') { assert.ok(!e.rating_kind, b.id); assert.ok(r.max_motor_a * 1.2 <= e.cont_a + 1e-9, b.id); } }
  assert.equal(A.analyse(builds.find((b) => b.id === 'agri-10l'), db).checks.find((c) => c.id === 'esc-amps').status, 'warn');
});
test('charts follow the pack and the air, so the hover point sits on the curve', () => {
  const src = read('docs/graphics.js'), body = src.match(/function curve\(r, A\) \{[\s\S]*?\n  \}/)[0], curve = new Function('return ' + body)();
  for (const b of parts) for (const k of db.batteries) for (const air of [undefined, { alt_m: 3500, temp_c: 5 }]) {
    const r = A.analyse(b, db, { parts: { battery: k.id }, air }); if (!r.hover) continue; const c = curve(r, A), g = r.auw_g / r.config.n, top = r.twr * g;
    for (const q of c) { assert.ok(q.every(Number.isFinite), `${b.id} ${k.id}`); assert.ok(q[0] <= top * 1.002, `${b.id} ${k.id} shows thrust it cannot reach`); }
    const i = c.findIndex((q) => q[0] >= g - 1e-6), lo = c[Math.max(0, i - 1)], hi = c[i], at = hi[0] === lo[0] ? hi[1] : lo[1] + (hi[1] - lo[1]) * (g - lo[0]) / (hi[0] - lo[0]); if (!air) near(at / r.hover.current, 1, .06);
  }
});
test('no build leaves a GPS drone set to drop, or skips the short-circuit check', () => {
  for (const b of parts) { const s = say(b).setup.join(' '); assert.match(s, /check for a short|short between/i, `${b.id} needs a short-circuit check`); const off = say(b).setup.findIndex((x) => /remove the propellers/i.test(x)), spin = say(b).setup.findIndex((x) => /motor test|motor order|motors tab/i.test(x)); assert.ok(off >= 0 && off < spin, `${b.id}: propellers come off before any motor spins`); if (/GPS/.test(JSON.stringify(b.wiring)) && /failsafe to Drop/i.test(s)) assert.match(s, /set the radio failsafe to use it/i, b.id); }
  assert.ok(!/PX4/.test(say(builds.find((b) => b.id === 'heavy-10')).setup.join(' ')));
});
test('firmware named in a build is supported by its controller', () => {
  for (const b of parts) { const f = A.resolve(b, db).fc; if (!f) continue; for (const w of ['Betaflight', 'INAV', 'ArduPilot', 'PX4']) if (new RegExp(w === 'ArduPilot' ? 'ArduPilot|ArduCopter' : w).test(b.firmware + ' ' + say(b).setup.join(' '))) assert.ok(f.firmware.includes(w), `${b.id}: ${f.name} does not list ${w}`); }
});
test('frames, plugs and controllers are checked against what the makers say', () => {
  const st = (b, parts, id) => (A.analyse(builds.find((x) => x.id === b), db, { parts }).checks.find((c) => c.id === id) || {}).status;
  assert.equal(st('endurance-16', { motor: 'mn5008-340', prop: 'p17x58' }, 'prop-size'), 'fail'); assert.equal(st('heavy-10', { frame: 'cx10-eco' }, 'prop-size'), 'warn'); assert.equal(st('agri-10l', {}, 'prop-size'), 'unknown');
  assert.equal(st('dev-500', { battery: 'tattu-6s-10000' }, 'connector'), 'warn'); assert.equal(st('dev-500', {}, 'connector'), 'pass'); assert.equal(st('freestyle-5', { esc: 'tekko32-f4-50' }, 'connector'), 'unknown'); assert.equal(st('cine-35', {}, 'connector'), 'warn');
  assert.equal(st('dev-500', { fc: null }, 'fc'), 'fail'); assert.equal(st('agri-10l', {}, 'fc'), 'unknown'); assert.equal(st('cine-35', { esc: 'sb-bls-60', fc: 'sb-f405-v4' }, 'stack'), 'warn');
  const w = A.analyse(builds.find((b) => b.id === 'freestyle-5'), db); assert.ok(Math.abs(w.spacing_mm - 145.3) < .1, 'the 5 inch frame is wider than it is long'); const a = builds.find((b) => b.id === 'agri-10l'); assert.equal(A.analyse(a, db, { payload_g: 10000 }).checks.find((c) => c.id === 'mtow').status, 'fail');
});
test('worked examples in the text are right', () => {
  const t = JSON.stringify(X), g = read('docs/guide.html');
  near(60 / (2 * Math.PI * 1950), .0049, 5e-5); near(60 / (2 * Math.PI * 340), .028, 5e-4); near(1.1 ** 2, 1.21, 1e-9); near(1.1 ** 3, 1.33, .002); near(1.2 ** 2, 1.44, 1e-9); near(6 * .004 * 100, 2.4, 1e-9); near(100 ** 2 * .024, 240, 1e-9); near(24000 / 60, 400, 0); near(130 / Math.SQRT1_2, 183, 1.5);
  const loss = 20 * Math.log10(10) + 20 * Math.log10(2440) + 32.45; near(loss, 120, .3); near(24 - loss, -96, .3); assert.match(t, /−96 dBm/);
  const ohm = { 16: 13.17, 14: 8.286, 12: 5.211, 10: 3.277, 8: 2.061 }; for (const [awg, m] of Object.entries(ohm)) { const row = g.match(new RegExp(`<b>${awg} AWG</b></td>(.*?)</tr>`))[1], w = [...row.matchAll(/([\d.]+) W/g)].map((x) => +x[1]); [30, 60, 100].forEach((a, i) => near(w[i], a * a * m * .2 / 1000, w[i] > 9 ? .5 : .06)); }
});
test('drawn propeller blades push air down, whichever way they turn', () => {
  const m = read('docs/scene.js').match(/function prop\(R[\s\S]*?pos\.push\((.*?)\); \}/)[1], at = new Function('u', 'dir', 'r', 'ch', 'ang', 'cam', `return [${m}]`);
  // A positive turn moves a blade on the +x side towards -z. The edge that goes first must be the higher one.
  for (const dir of [1, -1]) { const e = [at(-.42, dir, 1, .3, .4, 0), at(.58, dir, 1, .3, .4, 0)].sort((a, b) => dir * (a[2] - b[2])); assert.ok(e[0][1] > e[1][1], `direction ${dir}`); }
  assert.match(read('docs/scene.js'), /rotation\.y \+= da/);
});
test('every explained part of a multirotor names its sources', () => { for (const k of ['motor', 'prop', 'battery', 'esc', 'fc', 'frame', 'camera', 'antenna', 'receiver', 'gps']) { assert.ok(X[k].more && X[k].more.length, k); for (const q of X[k].more) assert.match(q[1], /^https:\/\//); } });

// ---- found by the ten professional testers ----
const at = (id) => builds.find((b) => b.id === id), chk = (r, id) => r.checks.find((k) => k.id === id);
test('full thrust is counted at 3.7 V per cell or less, whatever the maker tested at', () => {
  for (const m of db.motors) for (const p of m.props) { const q = p.table.reduce((x, y) => y[1] > x[1] ? y : x), v = q[3] / q[2] / A.benchCells(p.table), f = A.fair(p.table); assert.ok(f <= 1 && f > .7, `${m.id} ${p.id}`); if (v > 3.7) near(f, (3.7 / v) ** 2, 1e-9); }
});
test('thrust-to-weight never promises more than the battery can supply', () => {
  for (const b of parts) for (const k of db.batteries) { const r = A.analyse(b, db, { parts: { battery: k.id } }); assert.ok(r.twr <= r.pack_twr + 1e-9 && r.twr <= r.motor_twr + 1e-9); const s = chk(r, 'battery-amps').status; if (r.max_total_a > r.battery_a) assert.notEqual(s, 'pass', `${b.id} ${k.id}`); if (s === 'warn' && r.max_total_a > r.battery_a) assert.ok(r.pack_twr >= 1.6 && r.hover.current * r.config.n * 1.2 <= r.battery_a, `${b.id} ${k.id}`); }
  assert.equal(chk(A.analyse(at('agri-10l'), db, { parts: { battery: 'tattu-12s-16000' } }), 'battery-amps').status, 'fail', 'hover alone overloads the older sprayer pack');
  assert.equal(A.analyse(at('heavy-10'), db, { parts: { battery: 'tattu-6s-16000' } }).verdict, 'fail', 'a 90 A pack cannot safely lift this one');
});
test('light-load flight time is a range, and hidden test points fall inside it', () => {
  // Hide the low rows of each table, predict them from a point 2 to 6 times higher, and compare.
  let n = 0, over = 0; for (const m of db.motors) for (const p of m.props) { const t = p.table.slice().sort((a, b) => a[1] - b[1]); t.forEach((q, j) => { for (const h of t.slice(j + 1)) { const k = h[1] / q[1]; if (k < 2 || k > 6 || q[0] > 30) continue; n++; if (q[3] > h[3] * k ** -1.1 * 1.02) over++; } }); }
  assert.ok(n > 60); assert.equal(over, 0, 'a real motor needed more power than the careful end of our range');
  for (const b of parts) { const r = A.analyse(b, db); assert.ok(r.hover_min_low <= r.hover_min + 1e-9); assert.equal(r.hover_min_low < r.hover_min - 1e-9, !!r.hover.extrapolated, b.id); }
});
test('the builder never offers a pack that is absurd for the size', () => {
  for (const j of P.JOBS) for (const want of ['balanced', 'time', 'thrust', 'light']) { const b = at(j.base), h = P.complete(A, b, db, builds, {}, { payload_g: j.payload || 0, minutes: j.minutes, want }), k = h.r.config.battery; assert.notEqual(h.r.verdict, 'fail', j.id); assert.ok(!b.max_pack_g || k.weight_g <= b.max_pack_g, `${j.id} ${want}: ${k.name}`); assert.ok(h.r.config.prop.diameter_in >= db.motors.find((m) => m.id === b.parts.motor).props.find((p) => p.id === b.parts.prop).diameter_in * .9, j.id); }
});
test('jobs that need an autopilot never get a controller that cannot run one', () => {
  for (const id of ['range', 'carry', 'learn', 'map']) { const j = P.JOBS.find((x) => x.id === id), b = at(j.base); for (const q of P.suggest(A, b, db, builds, {}, { payload_g: j.payload || 0, minutes: j.minutes, want: j.want }, 'fc')) assert.ok(q.item.firmware.some((w) => w === 'ArduPilot' || w === 'PX4'), `${id} ${q.name}`); }
});
test('an overweight day is never green, and one 4-in-1 ESC never drives six motors', () => {
  const b = at('agri-10l'), D = P.days(A, b, db, {}, { payload_g: 7000 }); assert.equal(D.find((d) => d.id === 'heavy').over, 'Over the weight limit'); assert.equal(D.find((d) => d.id === 'heavy').status, 'fail');
  assert.equal(chk(A.analyse(b, db, { payload_g: 0, parts: { motor: 'mn5008-340', esc: 'sb-bls-60', battery: 'gnb-6s-3000', fc: 'pixhawk-6c' } }), 'esc-count').status, 'fail');
  assert.ok(A.analyse(b, db).auw_g < 24900, 'the sprayer stays under the US limit of 55 lb');
});
test('a matching plug is still checked for current', () => {
  assert.equal(chk(A.analyse(at('heavy-10'), db, { parts: { battery: 'gnb-6s-3000' } }), 'plug-amps').status, 'warn');
  assert.equal(chk(A.analyse(at('freestyle-5'), db), 'plug-amps').status, 'pass');
});
test('the motor finder keeps to the propeller size asked for and accepts our own endurance motor', () => {
  for (const inch of [3, 5, 7, 10, 16]) for (const q of G.pick(db, { grams: 1500, inch, cells: 6, twr: 2, motors: 4 }).list) assert.ok(q.p.diameter_in <= inch * 1.05 + 1e-9);
  assert.ok(G.pick(db, { grams: 3883, inch: 16, cells: 6, twr: G.STYLE.calm.twr, motors: 4 }).list.find((q) => q.m.id === 'tmotor-mn4014-330' && q.p.id === 'p16x54').ok);
});
test('setup steps come in a safe order', () => {
  const find = (b, re) => say(b).setup.findIndex((s) => re.test(s)), all = (b, ...res) => { let last = -1; for (const re of res) { const i = find(b, re); assert.ok(i > last, `${b.id}: ${re} is missing or too early`); last = i; } };
  for (const id of ['freestyle-5', 'cine-35', 'longrange-7']) all(at(id), /one to Angle/, /Test before you fly/, /^Hover for 30 seconds/);
  for (const id of ['heavy-10', 'dev-500', 'endurance-16']) all(at(id), /remove the propellers/i, /ESC protocol/, /Motor Test/, /current scale/, /battery failsafes/i, /Test before you fly/, /^First flight/, /notch filter/);
  all(at('agri-10l'), /UC_ESC_BM to 63/, /Initial Parameter Setup/, /Motor Test/, /battery failsafe/, /Test before you fly/, /^First flights/);
  all(at('vtol-1200'), /Remove the propellers/, /Test before you fly/, /^Hover first/, /Q_TRANS_FAIL/, /^Make the first transition/); assert.equal(find(at('foam-plane'), /Remove the propeller/), 0);
  assert.match(say(at('heavy-10')).setup.join(' '), /FRAME_TYPE 12/);
});
test('the sprayer is drawn as Hexa X, the layout its setup steps ask for', () => {
  assert.match(say(at('agri-10l')).setup.join(' '), /Hexa X/);
  assert.match(read('docs/scene.js'), /i \* 2 \* Math\.PI \/ n\)/); assert.match(read('docs/graphics.js'), /off = n === 4 \? 45 : 0/); assert.match(read('docs/parts3d.js'), /n === 4 \? TAU \/ 8 : 0/);
});
test('propeller pitch and blade count are read correctly from the name', () => {
  const src = read('docs/scene.js'), i = src.indexOf('function propInfo('); assert.ok(i > 0); let d = 0, j = src.indexOf('{', i); const s = j; do { if (src[j] === '{') d++; if (src[j] === '}') d--; j++; } while (d); const info = new Function('c', src.slice(s + 1, j - 1));
  const want = { 'hq7x35x3': [3.5, 3], 't5146-3': [4.6, 3], t1045: [4.5, 2], t9545: [4.5, 2], c105x5x3: [5, 3], p16x54: [5.4, 2], 'hq-dt90-4': [null, 4], 'gf-7042-2': [4.2, 2], mfp24x8: [8, 2] };
  for (const m of db.motors) for (const p of m.props) if (want[p.id]) { const q = info({ prop: p, motor: m }), w = want[p.id]; if (w[0]) assert.ok(Math.abs(q.pitch - w[0]) < 1e-9, `${p.name}: pitch ${q.pitch}`); assert.equal(q.blades, w[1], p.name); }
});
test('part explanations stay true after a visitor swaps a part', () => {
  const says = (kind, r, b) => [].concat(X.PARTS ? X.PARTS[kind].because(r, b) : X[kind].because(r, b)).join(' ');
  for (const b of parts) for (const [k, L] of [['motor', db.motors], ['frame', db.frames], ['fc', db.fcs], ['esc', db.escs]]) for (const o of L) {
    const r = A.analyse(b, db, { parts: { [k]: o.id } }); if (!r.config.esc) continue;
    for (const kind of ['prop', 'frame', ...(r.config.fc ? ['fc'] : [])]) { const s = says(kind, r, b); assert.doesNotMatch(s, /-\d+ mm|NaN|undefined/, `${b.id} ${o.id} ${kind}: ${s}`); if (/same four screws/.test(s)) assert.equal(r.config.fc.mount, r.config.esc.mount, `${b.id} ${o.id}`); }
  }
});
test('a controller that cannot run the firmware of the build is a problem', () => {
  assert.equal(chk(A.analyse(at('dev-500'), db, { parts: { fc: db.fcs.find((f) => f.firmware.join() === 'Betaflight').id } }), 'fc-firmware').status, 'fail');
  for (const b of parts) assert.ok(!chk(A.analyse(b, db), 'fc-firmware'), b.id);
});
test('hard days are never easier than the visitor\'s own weather', () => {
  for (const b of parts) for (const air of [{ alt_m: 4500, temp_c: 15 }, { alt_m: 0, temp_c: 50 }, { alt_m: 6000, temp_c: -10 }, { alt_m: 3500, temp_c: 35 }]) { const D = P.days(A, b, db, {}, { payload_g: b.payload_g || 0, air }), n = D[0]; for (const d of D) assert.ok(d.twr <= n.twr + 1e-9 && d.min <= n.min * 1.05 + 1e-9, `${b.id} ${d.id} at ${air.alt_m} m`); }
});
test('the payload diagram and sliders follow the chosen altitude, and a slider is not redrawn while it moves', () => {
  assert.match(read('docs/graphics.js'), /payload_g: g, air: over\.air/); const s = read('docs/app.js'); assert.match(s, /pay\.onchange = \(\) => \{ save\(\); render/); assert.doesNotMatch(s, /pay\.oninput = [^;]*;[^}]*render/);
});
test('build text follows the parts the visitor chose', () => {
  const free = at('freestyle-5'), fox = say(free, { parts: { esc: 'foxeer-reaper-mini-45', fc: 'kakute-h7-mini' } }), all = JSON.stringify(fox);
  assert.match(all, /Foxeer[^.]*runs BLHeli_32/); assert.doesNotMatch(all, /comes with BLHeli_S|400 for|60 A ESC|SpeedyBee/); assert.match(all, /different brands, so compare both pin diagrams/); assert.doesNotMatch(JSON.stringify(say(free)), /different brands/);
  assert.match(JSON.stringify(say(at('heavy-10'), { parts: { fc: 'kakute-h7' } })), /made for your exact board.*look it up on its ArduPilot page/); assert.match(say(at('heavy-10')).setup.join(' '), /speedybeef4v4 firmware/);
  for (const b of parts) for (const [k, L] of [['motor', db.motors], ['frame', db.frames], ['fc', db.fcs], ['esc', db.escs], ['battery', db.batteries]]) for (const o of L) { const r = A.analyse(b, db, { parts: { [k]: o.id } }), g = A.guide(b, r), s = JSON.stringify(g); assert.doesNotMatch(s, /\{\w+\}|undefined|NaN|\[object/, `${b.id} ${o.id}`); assert.ok(g.setup.length && g.why.length); if (k === 'esc' && o.firmware !== 'BLHeli_S') assert.doesNotMatch(s, /comes with BLHeli_S/, `${b.id} ${o.id}`); }
});
test('build steps start with the building, and the sprayer has return-home set before its first flight', () => {
  for (const id of ['cine-35', 'freestyle-5', 'longrange-7', 'heavy-10']) { const s = say(at(id)).setup, i = (re) => s.findIndex((x) => re.test(x)); assert.ok(i(/^Build the arms/) === 0 && i(/^Screw on the motors/) > 0 && i(/^Solder the battery lead/) > i(/^Fix the ESC/) && i(/check for a short/i) > i(/^Close the frame/), id); }
  const s = say(at('agri-10l')).setup, i = (re) => s.findIndex((x) => re.test(x)); assert.ok(i(/return-to-home/) >= 0 && i(/return-to-home/) < i(/^First flights/));
});
test('old firmware, a hidden pin warning and an unboxed autopilot are not passed silently', () => {
  const r = A.analyse(at('freestyle-5'), db, { parts: { esc: 'foxeer-reaper-mini-45', fc: 'kakute-h7-mini' } }); assert.equal(chk(r, 'esc-firmware').status, 'warn'); assert.equal(chk(r, 'stack').note, true); assert.ok(!chk(A.analyse(at('freestyle-5'), db), 'esc-firmware'));
  for (const j of P.JOBS) { const b = at(j.base), goal = { payload_g: j.payload || 0, minutes: j.minutes, want: j.want }; let picks = {}; for (const k of P.STEPS) { const L = P.suggest(A, b, db, builds, picks, goal, k); if (!L.length || k === 'fc' && !picks.esc) continue; const o = L.find((x) => !x.blocked); if (!o) continue; if (k === 'motor') { picks.motor = o.item.id; picks.prop = o.prop.id; } else picks[k] = o.id; }
    const best = P.complete(A, b, db, builds, {}, goal); assert.ok(best.r.verdict !== 'fail', j.id); if (db.fcs.find((f) => f.id === b.parts.fc && f.mount === 'case')) for (const id of [picks.fc, best.parts.fc]) assert.equal(db.fcs.find((f) => f.id === id).mount, 'case', j.id); if (j.id === 'freestyle') assert.notEqual(db.escs.find((e) => e.id === picks.esc).firmware, 'BLHeli_32'); }
});
test('thin air lowers the current a propeller needs, and all current of an X650 passes its XT60', () => {
  const e = at('endurance-16'), high = A.analyse(e, db, { parts: { battery: 'gnb-6s-3000-liion' }, air: { alt_m: 8849, temp_c: -42 } }); assert.ok(high.pack_twr >= 1, `needs less current up there: ${high.pack_twr}`);
  for (const b of parts) { const a = A.analyse(b, db), h = A.analyse(b, db, { air: { alt_m: 3500, temp_c: 5 } }); assert.ok(h.pack_twr / a.pack_twr >= h.air - 1e-9 && h.pack_twr <= a.pack_twr + 1e-9, b.id); }
  const m = chk(A.analyse(e, db, { parts: { motor: 'tmotor-mn5006-450' } }), 'plug-amps'); if (m) assert.match(m.detail, /power module, and its XT60/);
  assert.match(chk(A.analyse(e, db), 'plug-amps').detail, /its XT60 is rated 30 A/);
});
test('the build steps mount and level the board, bind the radio and fit the propellers last', () => {
  const order = (b, ...res) => { const s = say(b).setup; let last = -1; for (const re of res) { const i = s.findIndex((x) => re.test(x)); assert.ok(i > last, `${b.id}: ${re} is missing or too early`); last = i; } };
  for (const id of ['freestyle-5', 'cine-35', 'longrange-7']) order(at(id), /^Fix the ESC/, /^Put the flight controller above/, /^Plug in the cable/, /^Close the frame/, /calibrate the accelerometer/, /Motors tab/, /Bind the receiver/, /one switch to Arm/, /failsafe to Drop.*(arm|Arm), raise the throttle/, /Test before you fly/, /^Unplug the battery\. Fit each propeller/, /^Hover for 30 seconds/);
  order(at('heavy-10'), /^Put the flight controller above/, /^Plug in the cable/, /Leave the payload off/, /bind the receiver/, /Test before you fly/, /Fit each propeller/, /^First flight.*no payload/, /^Now add the payload/);
  order(at('endurance-16'), /bind the receiver/, /Test before you fly/, /Fit the propellers/, /^First flight.*no payload/, /^Now add the payload/);
  for (const id of ['dev-500', 'agri-10l', 'vtol-1200', 'foam-plane']) order(at(id), /Test before you fly/, /^Unplug the battery\. Fit the propeller/, /^First flight|^Hover first/);
});
test('the sprayer current and voltage limits follow the chosen battery', () => {
  for (const [id, v, burst, hold] of [['tattu-12s-16000-hv', '52.2', 150, 100], ['tattu-12s-16000', '50.4', 90, 60]]) {
    const s = say(at('agri-10l'), { parts: { battery: id } }).setup.find((x) => /MOT_BAT_CURR_MAX/.test(x));
    assert.ok(s.includes(`MOT_BAT_CURR_MAX to ${burst}.`) && s.includes(`above ${hold} A`) && s.includes(`MOT_BAT_VOLT_MAX is ${v},`), s);
  }
  assert.ok(!say(at('endurance-16'), { parts: { motor: db.motors.find((m) => /MN5006/.test(m.name)).id } }).mistakes.some((x) => /59 A/.test(x)));
});
test('bare ESC wires on a kit frame and hard-to-find parts are never hidden', () => {
  const x = A.analyse(at('dev-500'), db, { parts: { esc: 'tekko32-45' } }), c = x.checks.find((q) => q.id === 'solder'); assert.ok(c && c.note, 'solder note'); assert.match(JSON.stringify(A.guide(at('dev-500'), x).wiring), /solder the plugs on/);
  assert.ok(!A.analyse(at('dev-500'), db).checks.some((q) => q.id === 'solder')); assert.ok(db.escs.find((e) => e.id === 'hummingbird-305-80').stock);
  for (const o of [...db.escs, ...db.fcs]) if (/out of stock|sold out|backorder|not selling it/i.test(o.notes || '')) assert.ok(o.stock, `${o.id} needs a stock note the builder can show`);
});
test('a Betaflight-only board gets Betaflight steps, an ArduPilot board gets ArduPilot steps', () => {
  for (const f of db.fcs) for (const b of parts) {
    const r = A.analyse(b, db, { parts: { fc: f.id } }); if (!r.config.fc || r.checks.some((c) => ['fc-firmware', 'stack'].includes(c.id) && c.status === 'fail')) continue; // the page already refuses these
    const s = A.guide(b, r).setup.join('\n');
    if (!f.firmware.includes('ArduPilot')) assert.ok(!/ArduCopter|Mission Planner|FRAME_TYPE|SERIALx|AltHold/.test(s), `${b.id} + ${f.id} gives ArduPilot steps`);
    if (!f.firmware.includes('Betaflight')) assert.ok(!/Ports tab|Modes tab|DSHOT300/.test(s), `${b.id} + ${f.id} gives Betaflight steps`);
    if (!f.firmware.includes('PX4')) assert.ok(!/Load ArduCopter or PX4/.test(s), `${b.id} + ${f.id} offers PX4`);
    if (f.mount !== 'case') assert.ok(!/POWER1|TELEM1/.test(JSON.stringify(A.guide(b, r).wiring)) || b.id === 'agri-10l', `${b.id} + ${f.id} names Pixhawk ports`);
    assert.ok(!/\{\w+\}|undefined|NaN/.test(JSON.stringify(A.guide(b, r))), `${b.id} + ${f.id}`);
  }
  const s = say(at('heavy-10'), { parts: { fc: 'blitz-f7' } }).setup, i = (re) => s.findIndex((x) => re.test(x)); assert.ok(i(/runs Betaflight, not ArduPilot/) > 0 && i(/Motors tab/) < i(/failsafe to Drop/) && i(/failsafe to Drop/) < i(/Fit each propeller/) && i(/Fit each propeller/) < i(/^First flight in Angle/) && i(/^First flight/) < i(/^Now add the payload/), s.join('\n'));
});
test('warnings about current and load use the numbers of the chosen parts', () => {
  for (const id of ['endurance-16', 'agri-10l', 'heavy-10']) for (const m of db.motors.filter((x) => x.poles || true).slice(0, 60)) for (const w of [0, 1000, 7000]) {
    const r = A.analyse(at(id), db, { parts: { motor: m.id, prop: m.props && m.props[0] && m.props[0].id }, payload_g: w }), t = A.guide(at(id), r).mistakes.join(' '), q = /(?:pull about|ask for about) (\d+) A/.exec(t); if (q) assert.equal(+q[1], +r.max_total_a.toFixed(0), `${id} ${m.id}`);
  }
  const over = say(at('agri-10l'), { parts: { battery: 'tattu-12s-16000' }, payload_g: 7000 }).setup.join(' '); assert.match(over, /check above fails with 7 kg/); assert.match(over, /Do not add water yet/);
  for (const w of [0, 2000]) { const s = say(at('agri-10l'), { parts: { battery: 'tattu-12s-16000' }, payload_g: w }).setup.join('\n'); assert.ok(!/7 kg|7 litres/.test(s) && s.includes(w ? `all of the ${w / 1000} kg` : 'keep the tank empty'), s); }
});
test('a frame with the wrong number of arms is refused', () => {
  const arms = (b, f) => A.analyse(at(b), db, { parts: { frame: f } }).checks.find((c) => c.id === 'arms'); assert.equal(arms('dev-500', 'eft-g610').status, 'fail'); assert.equal(arms('agri-10l', 'holybro-x650').status, 'fail'); assert.ok(!arms('agri-10l', 'eft-g610') && !arms('dev-500', 'x500-v2'));
});
test('the sprayer is levelled, bound and tuned before water goes in', () => {
  const s = say(at('agri-10l')).setup; let last = -1; for (const re of [/^Fix the autopilot flat.*arrow.*bind the receiver.*horizon/, /Initial Parameter Setup/, /Motor Test/, /Test before you fly/, /Fit the propellers/, /^First flights with an empty tank.*AutoTune/, /^Now add plain water/]) { const i = s.findIndex((x) => re.test(x)); assert.ok(i > last, `${re}`); last = i; }
});
test('Betaflight steps never carry an ArduPilot help link', () => {
  const g = say(at('heavy-10'), { parts: { fc: 'blitz-f7' } }); assert.equal(g.flies, 'Betaflight'); assert.equal(g.setup.flatMap((x) => A.docs(at('heavy-10'), x, g.flies)).length, 0);
  for (const id of ['freestyle-5', 'cine-35', 'longrange-7']) for (const x of say(at(id)).setup) if (/(Setup|Motors|Ports|Modes) tab/.test(x)) assert.equal(A.docs(at(id), x).length, 0, x);
});
test('every ArduPilot drone sets up its mode switches, and PX4 is never promised ELRS', () => {
  for (const id of ['heavy-10', 'dev-500', 'endurance-16', 'agri-10l']) { const s = say(at(id)).setup, i = s.findIndex((x) => /AltHold and Loiter on one, RTL or Land on another, and Motor Emergency Stop/.test(x)); assert.ok(i > 0 && i < s.findIndex((x) => /Test before you fly/.test(x)), id); }
  assert.ok(!say(at('heavy-10'), { parts: { fc: 'blitz-f7' } }).setup.some((x) => /AltHold and Loiter/.test(x)));
  assert.ok(!/RC_CRSF_PRT_CFG/.test(JSON.stringify(builds))); for (const id of ['dev-500', 'endurance-16']) assert.match(JSON.stringify(say(at(id))), /ELRS and Crossfire need a custom PX4 firmware/);
});
test('steps and wiring follow the kind of ESC, the board and the motor that are chosen', () => {
  const all = (id, p, o) => { const g = say(at(id), { ...o, parts: p }); return { s: g.setup.join('\n'), w: JSON.stringify(g.wiring), g }; };
  for (const [id, esc] of [['freestyle-5', 'tekko32-45'], ['longrange-7', 'xrotor-pro-40']]) { const q = all(id, { esc }); assert.ok(!/4-in-1|three pads|Plug in the cable|above the ESC/.test(q.s + q.w) && /Fix one ESC to each arm/.test(q.s) && /power distribution board/.test(q.s) && /4 ESCs/.test(q.w), id); }
  for (const id of ['dev-500', 'endurance-16']) {
    const q = all(id, { esc: 'sb-bls-60', fc: 'sb-f405-v4' }); assert.ok(/FRAME_TYPE 12/.test(q.s) && !/Quad X/.test(q.s) && /4-in-1 ESC/.test(q.w) && !/4 ESCs|XT30/.test(q.w), id);
    const k = all(id, { esc: 'sb-f405mini-35' }); assert.ok(!/PX4 and bind|or PX4 and/.test(k.s) && !/POWER1|TELEM1/.test(k.w) && /SpeedyBeeF405Mini firmware|Load ArduCopter /.test(k.s), id);
  }
  const p = all('longrange-7', { frame: 'holybro-x650', fc: 'pixhawk-6c' }); assert.ok(/Load ArduCopter/.test(p.s) && !/Motors tab|Modes tab|GPS Rescue/.test(p.s), p.s);
  assert.match(all('freestyle-5', { frame: 'holybro-x650', motor: 'tmotor-mn5006-450' }).s, /motor pole count to 28/); assert.match(all('freestyle-5', {}).s, /motor pole count to 14/);
  assert.ok(!/add the payload/.test(all('heavy-10', {}, { payload_g: 0 }).s)); assert.match(all('heavy-10', {}, { payload_g: 9000 }).s, /Do not add the payload/); assert.ok(!/Ducts/.test(JSON.stringify(all('cine-35', { frame: 'source-one-v5' }).g)));
  for (const b of parts) for (const e of db.escs) for (const f of db.fcs) for (const w of [0, 1000, 9000]) { const t = JSON.stringify(say(b, { payload_g: w, parts: { esc: e.id, fc: f.id } })); assert.ok(!/\{\w+\}|undefined|NaN|null/.test(t), `${b.id} ${e.id} ${f.id} ${w}: ${(/.{30}(\{\w+\}|undefined|NaN|null).{30}/.exec(t) || [])[0]}`); }
});
test('no check is listed twice, and the power board text knows the frame', () => {
  for (const b of parts) for (const e of db.escs) for (const f of db.frames) { const ids = A.analyse(b, db, { parts: { esc: e.id, frame: f.id } }).checks.map((c) => c.id); assert.equal(new Set(ids).size, ids.length, `${b.id} ${e.id} ${f.id}: ${ids.filter((x, i) => ids.indexOf(x) !== i)}`); }
  const s = say(at('longrange-7'), { parts: { frame: 'holybro-x650', esc: 'xrotor-pro-40' } }); assert.ok(!/not in this parts list/.test(JSON.stringify(s)) && /power distribution board of the frame/.test(JSON.stringify(s)));
});
