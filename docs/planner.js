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
      for (const m of db.motors) for (const p of m.props) for (const e of db.escs) for (const k of pool.battery(b, db)) { if (p.diameter_in < propOf(b, db) * .9) continue;
        const parts = {}; if (m.id !== b.parts.motor) parts.motor = m.id; if (parts.motor || p.id !== b.parts.prop) parts.prop = p.id; if (e.id !== b.parts.esc) parts.esc = e.id; if (k.id !== b.parts.battery) parts.battery = k.id;
        const r = A.analyse(b, db, { parts, payload_g: goal.payload_g, air: goal.air }); tried++; if (r.verdict === 'fail' || !r.hover_min || goal.max_g && r.auw_g > goal.max_g) continue;
        const changes = ['motor', 'esc', 'battery'].filter((q) => parts[q]).length + (parts.prop && !parts.motor ? 1 : 0), score = changes + r.checks.reduce((s, c) => s + (c.status === 'warn' ? 1.5 : c.status === 'unknown' ? .5 : 0), 0), hit = { build: b, parts, r, changes, score };
        if (r.hover_min_low < goal.minutes) { if (!near || r.hover_min > near.r.hover_min) near = hit; continue; }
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
    { id: 'map', base: 'endurance-16', name: 'Map and inspect', text: 'Stay up as long as possible', payload: 300, minutes: 30, want: 'time' },
    { id: 'spray', base: 'agri-10l', name: 'Spray a field', text: 'Seven litres on six motors', payload: 7000, minutes: 5, want: 'balanced' }];
  const STEPS = ['frame', 'motor', 'battery', 'esc', 'fc'];
  const by = (l, id) => l.find((x) => x.id === id), inside = (n, r) => n >= r[0] && n <= r[1];
  // A frame belongs to the layout nearest in size, with the same kind of propeller guard.
  function layout(f, builds, db) { let best = null, d = Infinity; for (const b of builds) { if (b.kind !== 'parts') continue; const g = by(db.frames, b.parts.frame), q = Math.abs(Math.log(f.wheelbase_mm / g.wheelbase_mm)) + (!!f.ducted !== !!g.ducted ? 1 : 0); if (q < d) { d = q; best = b; } } return best; }
  // Propellers much smaller than the layout was drawn for would fly, but badly, so they are not offered.
  const propOf = (b, db) => by(by(db.motors, b.parts.motor).props, b.parts.prop).diameter_in;
  const pool = {
    frame: (b, db, builds) => db.frames.filter((f) => layout(f, builds, db) === b && !(f.max_prop_in && f.max_prop_in < propOf(b, db) * .9)),
    motor: (b, db) => { const own = by(db.escs, b.parts.esc).type === 'integrated'; return db.motors.filter((m) => own ? m.id === b.parts.motor : !db.escs.some((e) => e.type === 'integrated' && e.cells[0] >= m.cells[1] - 2 && m.cells[0] > 8)).flatMap((m) => m.props.filter((p) => p.diameter_in >= propOf(b, db) * .9).map((p) => ({ id: m.id + '|' + p.id, motor: m, prop: p }))); },
    // A pack that is far too heavy for the size would lift off, but nobody should build it.
    battery: (b, db) => db.batteries.filter((k) => !(k.weight_g > b.max_pack_g)),
    esc: (b, db) => { const t = by(db.escs, b.parts.esc).type; return db.escs.filter((e) => e.type === t); },
    // Autopilot jobs need a controller that runs ArduPilot or PX4.
    // A layout drawn for a boxed autopilot keeps one: a bare FPV board has no place, plugs or power there.
    fc: (b, db) => { const auto = /ArduPilot|PX4/.test(b.firmware), box = (by(db.fcs, b.parts.fc) || {}).mount === 'case'; return db.fcs.filter((f) => (!box || f.mount === 'case') && (!auto || f.firmware.some((w) => w === 'ArduPilot' || w === 'PX4'))); },
  };
  const needsFc = (b, e) => e.type === '4in1' ? !e.includes_fc : !!b.parts.fc;
  const put = (parts, k, id) => k === 'motor' ? { ...parts, motor: id.split('|')[0], prop: id.split('|')[1] } : { ...parts, [k]: id };
  function cost(b, r, goal) {
    let c = 0; for (const k of r.checks) c += k.status === 'fail' ? 100 : k.status === 'warn' ? k.id === 'connector' ? .6 : 1.5 : k.status === 'unknown' ? .5 : 0;
    const t = r.hover_min || .1, w = r.twr / (b.min_twr || 2); const low = r.hover_min_low || .1; if (low < goal.minutes) c += 1 + 8 * (goal.minutes - low) / goal.minutes; // the careful end of the range has to reach the goal
    // On a kit frame, the kit's own motors and ESCs plug in without soldering, so another brand has to be clearly better.
    if (b.kit_fit && r.config.frame.id === b.parts.frame) for (const k of ['motor', 'esc']) if (r.config[k].id !== b.parts[k]) c += .4;
    // Thrust past 1.8 times the target only counts for people who asked for power.
    const lt = Math.log(t), lw = Math.log(goal.want === 'thrust' ? w : Math.min(w, 1.8)), lm = Math.log(r.auw_g / 1000);
    return c + ({ time: -4 * lt - .3 * lw, thrust: -4 * lw - .4 * lt, light: 4 * lm - .4 * lt - .2 * lw }[goal.want] || -1.6 * lt - 1.2 * lw);
  }
  const judge = (A, b, db, parts, goal) => { const r = A.analyse(b, db, { parts, payload_g: goal.payload_g, air: goal.air }); return { parts, r, cost: cost(b, r, goal) }; };
  // The best full aircraft that keeps every part already picked. Free parts that clash on voltage are skipped early.
  function complete(A, b, db, builds, picks, goal) {
    let best = null; const F = picks.frame ? [by(db.frames, picks.frame)] : pool.frame(b, db, builds), M = picks.motor ? [{ motor: by(db.motors, picks.motor), prop: { id: picks.prop } }] : pool.motor(b, db), K = picks.battery ? [by(db.batteries, picks.battery)] : pool.battery(b, db), E = picks.esc ? [by(db.escs, picks.esc)] : pool.esc(b, db);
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
    tag('Longest flight', (o) => Math.round(o.r.hover_min) * (o.item.weight_doubt ? .5 : 1)); tag('Most thrust for its weight', (o) => o.r.twr); tag('Lightest', (o) => -o.r.auw_g); return all;
  }

  // "Will it hover?": the same drone on days that are harder than the bench test.
  const DAYS = [
    { id: 'normal', name: 'Normal day', text: 'Your settings' },
    { id: 'hot', name: 'Hot afternoon', text: '45 °C. Counts thin air only: motors, ESCs and the battery also run hotter', air: (a) => ({ alt_m: a.alt_m, temp_c: Math.max(45, a.temp_c) }) },
    { id: 'high', name: 'High mountain', text: '3500 m, 5 °C', air: (a, A) => { const h = { alt_m: 3500, temp_c: 5 }; return A.airRatio(a) < A.airRatio(h) ? a : h; } },
    { id: 'old', name: 'Old battery', text: '80% of its capacity left, 3.5 V per cell at full throttle', cap: .8, volts: 3.5 },
    { id: 'heavy', name: 'Heavier than planned', text: '20% more weight', load: .2 },
    { id: 'worst', name: 'All of it at once', text: '3500 m, 25 °C, old battery, 20% more weight', air: (a) => ({ alt_m: Math.max(3500, a.alt_m), temp_c: Math.max(25, a.temp_c) }), cap: .8, load: .2, volts: 3.5 }];
  // A tired pack sags further under load. Full thrust follows voltage squared, starting from the voltage of the bench test itself.
  function sag(r, volts) { const row = r.config.prop.table.reduce((x, y) => y[1] > x[1] ? y : x); return Math.min(1, (volts / Math.min(3.7, row[3] / row[2] / r.bench_cells)) ** 2); }
  function days(A, b, db, parts, goal) {
    const air = goal.air || { alt_m: 0, temp_c: 15 }, load = goal.payload_g || 0, run = (d, extra) => A.analyse(b, db, { parts, payload_g: load + extra, air: d.air ? d.air(air, A) : air }), base = run({}, 0);
    return DAYS.map((d) => { const r = run(d, d.load ? base.auw_g * d.load : 0), twr = r.twr * (d.volts ? sag(r, d.volts) : 1), min = r.hover_min && twr >= 1 ? r.hover_min * (d.cap || 1) : 0, fails = (...ids) => r.checks.some((k) => k.status === 'fail' && ids.includes(k.id)), over = fails('mtow', 'axis-load') ? 'Over the weight limit' : fails('battery-amps', 'plug-amps') ? 'Too much current' : ''; const w = d.air && d.id !== 'hot' && d.air(air, A), text = w ? d.text.replace(/^\d+ m, -?\d+ °C/, `${w.alt_m} m, ${w.temp_c} °C`) : d.text; return { ...d, text, min, low: min && r.hover_min_low * (d.cap || 1), twr, over, status: !min || twr < 1.3 || over ? 'fail' : twr < Math.min(2, b.min_twr || 2) || min < 3 ? 'warn' : 'pass' }; });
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
