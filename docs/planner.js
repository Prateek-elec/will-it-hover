// Planning tools: goal finder, shopping list and build progress. Everything the visitor types stays in this browser.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.AtlasPlanner = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const maxPayload = (b) => b.payload_max_g || (b.order < 5 ? 500 : 2000);

  // For every parts build, keep its frame and controller, and try each motor, propeller, ESC and battery.
  // Returns one version per build: no failed check, goal met, fewest changes and cautions. Then the nearest miss if nothing fits.
  function find(A, builds, db, goal) {
    const hits = []; let near = null, tried = 0;
    for (const b of builds) {
      if (b.kind !== 'parts' || goal.payload_g > maxPayload(b)) continue; let best = null;
      for (const m of db.motors) for (const p of m.props) for (const e of db.escs) for (const k of db.batteries) {
        const parts = {}; if (m.id !== b.parts.motor) parts.motor = m.id; if (parts.motor || p.id !== b.parts.prop) parts.prop = p.id; if (e.id !== b.parts.esc) parts.esc = e.id; if (k.id !== b.parts.battery) parts.battery = k.id;
        const r = A.analyse(b, db, { parts, payload_g: goal.payload_g, air: goal.air }); tried++; if (r.verdict === 'fail' || !r.hover_min || goal.max_g && r.auw_g > goal.max_g) continue;
        const changes = ['motor', 'esc', 'battery'].filter((q) => parts[q]).length + (parts.prop && !parts.motor ? 1 : 0), score = changes + r.checks.reduce((s, c) => s + (c.status === 'warn' ? 1.5 : c.status === 'unknown' ? .5 : 0), 0), hit = { build: b, parts, r, changes, score };
        if (r.hover_min < goal.minutes) { if (!near || r.hover_min > near.r.hover_min) near = hit; continue; }
        if (!best || score < best.score || score === best.score && r.auw_g < best.r.auw_g) best = hit;
      }
      if (best) hits.push(best);
    }
    return { hits: hits.sort((a, b) => a.r.auw_g - b.r.auw_g), near, tried };
  }

  // ---- step-by-step builder ----
  // Each job starts from one proven layout: its extras, motor count and thrust target.
  const JOBS = [
    { id: 'freestyle', base: 'freestyle-5', name: 'Freestyle and racing', text: 'Fast, tough and fun', minutes: 6, want: 'thrust' },
    { id: 'video', base: 'cine-35', name: 'Smooth video up close', text: 'Guarded propellers, works indoors', minutes: 7, want: 'balanced' },
    { id: 'range', base: 'longrange-7', name: 'Fly far', text: 'Mountains and long cruises', minutes: 15, want: 'time' },
    { id: 'carry', base: 'heavy-10', name: 'Carry a camera or payload', text: 'Lifts a kilo or more', payload: 1000, minutes: 10, want: 'balanced' },
    { id: 'learn', base: 'dev-500', name: 'Learn autopilot and coding', text: 'GPS missions, student projects', minutes: 12, want: 'balanced' },
    { id: 'map', base: 'endurance-17', name: 'Map and inspect', text: 'Stay up as long as possible', payload: 300, minutes: 30, want: 'time' },
    { id: 'spray', base: 'agri-10l', name: 'Spray a field', text: 'Ten litres on six motors', payload: 10000, minutes: 5, want: 'balanced' }];
  const STEPS = ['frame', 'motor', 'battery', 'esc', 'fc'];
  const by = (l, id) => l.find((x) => x.id === id), inside = (n, r) => n >= r[0] && n <= r[1];
  // A frame belongs to the layout nearest in size, with the same kind of propeller guard.
  function layout(f, builds, db) { let best = null, d = Infinity; for (const b of builds) { if (b.kind !== 'parts') continue; const g = by(db.frames, b.parts.frame), q = Math.abs(Math.log(f.wheelbase_mm / g.wheelbase_mm)) + (!!f.ducted !== !!g.ducted ? 1 : 0); if (q < d) { d = q; best = b; } } return best; }
  // Propellers much smaller than the layout was drawn for would fly, but badly, so they are not offered.
  const propOf = (b, db) => by(by(db.motors, b.parts.motor).props, b.parts.prop).diameter_in;
  const pool = {
    frame: (b, db, builds) => db.frames.filter((f) => layout(f, builds, db) === b && !(f.max_prop_in && f.max_prop_in < propOf(b, db) * .8)),
    motor: (b, db) => { const own = by(db.escs, b.parts.esc).type === 'integrated'; return db.motors.filter((m) => own ? m.id === b.parts.motor : !db.escs.some((e) => e.type === 'integrated' && e.cells[0] >= m.cells[1] - 2 && m.cells[0] > 8)).flatMap((m) => m.props.filter((p) => p.diameter_in >= propOf(b, db) * .8).map((p) => ({ id: m.id + '|' + p.id, motor: m, prop: p }))); },
    battery: (b, db) => db.batteries,
    esc: (b, db) => { const t = by(db.escs, b.parts.esc).type; return db.escs.filter((e) => e.type === t); },
    // Autopilot jobs need a controller that runs ArduPilot or PX4.
    fc: (b, db) => { const own = by(db.fcs, b.parts.fc), auto = own && !own.firmware.includes('Betaflight'); return db.fcs.filter((f) => !auto || f.firmware.some((w) => w === 'ArduPilot' || w === 'PX4')); },
  };
  const needsFc = (b, e) => e.type === '4in1' ? !e.includes_fc : !!b.parts.fc;
  const put = (parts, k, id) => k === 'motor' ? { ...parts, motor: id.split('|')[0], prop: id.split('|')[1] } : { ...parts, [k]: id };
  function cost(b, r, goal) {
    let c = 0; for (const k of r.checks) c += k.status === 'fail' ? 100 : k.status === 'warn' ? k.id === 'connector' ? .6 : 1.5 : k.status === 'unknown' ? .5 : 0;
    const t = r.hover_min || .1, w = r.twr / (b.min_twr || 2); if (t < goal.minutes) c += 1 + 8 * (goal.minutes - t) / goal.minutes;
    // Thrust past 1.8 times the target only counts for people who asked for power.
    const lt = Math.log(t), lw = Math.log(goal.want === 'thrust' ? w : Math.min(w, 1.8)), lm = Math.log(r.auw_g / 1000);
    return c + ({ time: -4 * lt - .3 * lw, thrust: -4 * lw - .4 * lt, light: 4 * lm - .4 * lt - .2 * lw }[goal.want] || -1.6 * lt - 1.2 * lw);
  }
  const judge = (A, b, db, parts, goal) => { const r = A.analyse(b, db, { parts, payload_g: goal.payload_g, air: goal.air }); return { parts, r, cost: cost(b, r, goal) }; };
  // The best full aircraft that keeps every part already picked. Free parts that clash on voltage are skipped early.
  function complete(A, b, db, builds, picks, goal) {
    let best = null; const F = picks.frame ? [by(db.frames, picks.frame)] : pool.frame(b, db, builds), M = picks.motor ? [{ motor: by(db.motors, picks.motor), prop: { id: picks.prop } }] : pool.motor(b, db), K = picks.battery ? [by(db.batteries, picks.battery)] : db.batteries, E = picks.esc ? [by(db.escs, picks.esc)] : pool.esc(b, db);
    for (const m of M) for (const k of K) { if (!inside(k.cells, m.motor.cells)) continue; for (const e of E) { if (!inside(k.cells, e.cells)) continue;
      const parts = { motor: m.motor.id, prop: m.prop.id, battery: k.id, esc: e.id }; parts.fc = !needsFc(b, e) ? null : picks.fc || (b.parts.fc && (!e.mount || by(db.fcs, b.parts.fc).mount === e.mount) ? b.parts.fc : (db.fcs.find((f) => !e.mount || f.mount === e.mount) || db.fcs[0]).id);
      for (const f of F) { const h = judge(A, b, db, { ...parts, frame: f.id }, goal); if (!best || h.cost < best.cost) best = h; } } }
    return best;
  }
  // Every option for one step, best first, each judged by the best aircraft it can still become.
  function suggest(A, b, db, builds, picks, goal, step) {
    const free = { ...picks }; delete free[step]; if (step === 'motor') delete free.prop; const ref = complete(A, b, db, builds, free, goal);
    const all = pool[step](b, db, builds).map((o) => {
      const name = step === 'motor' ? o.motor.name : o.name, h = complete(A, b, db, builds, put(free, step, o.id), goal), bad = !h || h.r.verdict === 'fail', j = bad ? h || judge(A, b, db, put({ ...(ref ? ref.parts : b.parts), ...free }, step, o.id), goal) : h, no = bad && j.r.checks.find((c) => c.status === 'fail');
      return { id: o.id, item: step === 'motor' ? o.motor : o, prop: o.prop, name, ...j, blocked: bad ? no ? `${no.title}: ${no.detail}` : 'Does not work with the parts you picked' : null };
    }).sort((x, y) => !!x.blocked - !!y.blocked || x.cost - y.cost);
    const ok = all.filter((o) => !o.blocked), tag = (label, f) => { if (ok.length < 2) return; const s = [...ok].sort((x, y) => f(y) - f(x)); if (f(s[0]) > f(s[1]) * 1.02 || f(s[1]) < 0 && f(s[0]) > f(s[1]) * .98) (s[0].tags = s[0].tags || []).push(label); };
    tag('Longest flight', (o) => Math.round(o.r.hover_min)); tag('Most thrust for its weight', (o) => o.r.twr); tag('Lightest', (o) => -o.r.auw_g); return all;
  }

  // "Will it hover?": the same drone on days that are harder than the bench test.
  const DAYS = [
    { id: 'normal', name: 'Normal day', text: 'Your settings' },
    { id: 'hot', name: 'Hot afternoon', text: '45 °C', air: (a) => ({ alt_m: a.alt_m, temp_c: 45 }) },
    { id: 'high', name: 'High mountain', text: '3500 m, 5 °C', air: () => ({ alt_m: 3500, temp_c: 5 }) },
    { id: 'old', name: 'Old battery', text: '80% of its capacity left', cap: .8 },
    { id: 'heavy', name: 'Heavier than planned', text: '20% more weight', load: .2 },
    { id: 'worst', name: 'All of it at once', text: '3500 m, 25 °C, old battery, 20% more weight', air: () => ({ alt_m: 3500, temp_c: 25 }), cap: .8, load: .2 },
    { id: 'everest', name: 'Top of Mount Everest', text: '8849 m, -42 °C, just for fun', air: () => ({ alt_m: 8849, temp_c: -42 }) }];
  function days(A, b, db, parts, goal) {
    const air = goal.air || { alt_m: 0, temp_c: 15 }, load = goal.payload_g || 0, run = (d, extra) => A.analyse(b, db, { parts, payload_g: load + extra, air: d.air ? d.air(air) : air }), base = run({}, 0);
    return DAYS.map((d) => { const r = run(d, d.load ? base.auw_g * d.load : 0), min = r.hover_min ? r.hover_min * (d.cap || 1) : 0, twr = r.twr; return { ...d, min, twr, status: !min || twr < 1.3 ? 'fail' : twr < Math.min(2, b.min_twr || 2) || min < 3 ? 'warn' : 'pass' }; });
  }
  // The one part to change for the most extra hover time, without adding a new problem.
  function swap(A, b, db, builds, parts, goal) {
    const go = (p) => A.analyse(b, db, { parts: p, payload_g: goal.payload_g, air: goal.air }), bad = (r) => r.checks.reduce((n, k) => n + ({ fail: 100, warn: 1, unknown: .01 }[k.status] || 0), 0), now = go(parts), limit = Math.min(now.twr, (b.min_twr || 2) * 1.1); let best = null;
    for (const k of ['motor', 'battery', 'esc', 'frame']) for (const o of pool[k](b, db, builds)) {
      const p = put(parts, k, o.id); if (k === 'esc' && needsFc(b, o) !== !!parts.fc) continue; if (p[k] === parts[k] && (k !== 'motor' || p.prop === parts.prop)) continue; const r = go(p), gain = (r.hover_min || 0) - (now.hover_min || 0);
      if (gain >= 1 && r.twr >= limit && bad(r) <= bad(now) + .02 && (!best || gain > best.gain)) best = { kind: k, id: o.id, name: k === 'motor' ? `${o.motor.name} with ${o.prop.name}` : o.name, gain, from: now, to: r };
    }
    return best;
  }

  // Unit prices are the visitor's own. Lines without a price are counted, never guessed.
  function total(lines, price) { let sum = 0, priced = 0; for (const l of lines) { const p = price[l.label]; if (p > 0) { sum += p * l.qty; priced++; } } return { sum, priced, of: lines.length }; }
  const shop = (r) => r.lines.filter((l) => l.label !== 'Payload');
  function csv(lines, price, cur) {
    const q = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return [['Part', 'Quantity', `Unit price (${cur})`, 'Line total', 'Link'], ...lines.map((l) => { const p = price[l.label]; return [l.label, l.qty, p || '', p ? +(p * l.qty).toFixed(2) : '', l.link || '']; })].map((r) => r.map(q).join(',')).join('\r\n');
  }
  // Storage can be blocked or full. The page must still work then.
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('atlas:' + k)) || d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('atlas:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  return { days, swap, JOBS, STEPS, layout, needsFc, put, complete, suggest, find, total, shop, csv, store, maxPayload };
});
