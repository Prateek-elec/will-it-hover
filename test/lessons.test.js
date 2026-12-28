const test = require('node:test'), assert = require('node:assert/strict');
const { A, load } = require('../scripts/lib.js'), T = require('../docs/lessons.js'), { db, builds } = load();
const parts = builds.filter((b) => b.kind === 'parts'), num = (s) => parseFloat(/-?[\d.]+/.exec(s)[0]);

test('lessons end at the same numbers the calculator shows', () => {
  for (const b of parts) for (const air of [undefined, { alt_m: 3000, temp_c: 30 }]) {
    const r = A.analyse(b, db, { air }), all = Object.values(T.lessons(A, r)).flat(), at = (id) => all.find((q) => q.id === id);
    assert.ok(Math.abs(num(at('weight').answer) - r.auw_g) <= 1, b.id); const sum = at('weight').work.reduce((s, w) => s + parseFloat(/([\d.]+) g(?: \(estimate\))?$/.exec(w)[1]), 0); assert.ok(Math.abs(sum - r.auw_g) < 1, `${b.id}: the printed weights add up to ${sum}`);
    assert.ok(Math.abs(num(at('twr').answer) - r.twr) < .06, b.id);
    if (r.hover) { assert.ok(Math.abs(num(at('power').answer) - r.hover_w) <= .5, b.id); assert.ok(Math.abs(parseFloat(at('time').answer.split(' ').slice(-2)[0]) - r.hover_min) < .06, b.id); }
  }
});
test('a visitor who types the printed working into a calculator gets the printed answer', () => {
  const js = (s) => Function('return ' + s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/\b(g|W|Wh|V|Ah|A|mm|inch|cells?|motors)\b/g, '').replace(/C\b/g, ''))();
  let n = 0;
  for (const b of parts) for (const m of db.motors) for (const air of [undefined, { alt_m: 2000, temp_c: 35 }]) {
    const r = A.analyse(b, db, { air, parts: { motor: m.id, prop: m.props[0].id } });
    for (const q of Object.values(T.lessons(A, r)).flat()) for (const w of q.work) {
      const s = w.replace(/^[^:=]*: (?=.*=)/, ''), i = s.lastIndexOf('='); if (i < 0) continue;
      const left = s.slice(0, i).trim().replace(/^.*?(?=[\d(])/, ''); let v; try { v = js(left); } catch (e) { continue; } if (!Number.isFinite(v)) continue;
      const said = num(s.slice(i + 1)); n++; assert.ok(Math.abs(v - said) <= Math.max(1, Math.abs(said) * .02), `${b.id} ${m.id}: ${w} gives ${v}`);
    }
  }
  assert.ok(n > 1000, n + ' lines checked');
});
test('lessons are complete for every part, even when the drone cannot hover', () => {
  for (const b of parts) for (const k of [['motor', db.motors], ['battery', db.batteries], ['esc', db.escs], ['frame', db.frames]]) for (const x of k[1]) for (const w of [0, 9000]) {
    const r = A.analyse(b, db, { payload_g: w, parts: { [k[0]]: x.id } }), t = T.lessons(A, r);
    for (const s of ['frame', 'motor', 'battery', 'esc', 'fc']) { assert.ok(t[s].length, s); for (const q of t[s]) { assert.ok(q.ask && q.rule && q.work.length && q.answer && q.means, `${b.id} ${x.id} ${q.id}`); assert.ok(!/undefined|NaN|Infinity|null/.test(JSON.stringify(q)), `${b.id} ${x.id} ${JSON.stringify(q)}`); } }
    assert.ok(T.chain(A, r).length >= 6);
  }
});
