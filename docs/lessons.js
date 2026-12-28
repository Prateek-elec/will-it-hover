// The calculation behind each building step, worked through with the visitor's own numbers.
// Every number comes from the same result the calculator shows, so the lesson and the answer cannot disagree.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtlasLessons = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const n = (v, d) => { const k = d == null ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) : d; return String(+v.toFixed(k)); };
  // One lesson: a question, the rule in words, the working with real numbers, the answer, and what it means.
  const L = (id, ask, rule, work, answer, means) => ({ id, ask, rule, work: work.filter(Boolean), answer, means });

  function lessons(A, r) {
    const c = r.config, N = c.n, m = c.motor, p = c.prop, b = c.battery, e = c.esc, f = c.frame, share = r.auw_g / N, out = { frame: [], motor: [], battery: [], esc: [], fc: [] };
    const gap = r.spacing_mm - r.prop_mm, turn = Math.sin(Math.PI / N);

    out.frame.push(L('fit', 'Will the propeller fit?', 'Space between two motors, minus the propeller width',
      [f.side_mm && N === 4 ? `Closest motors on this frame: ${n(r.spacing_mm, 0)} mm apart, from the maker's drawing` : `Frame size ${f.wheelbase_mm} mm × ${n(turn, 3)} = ${n(r.spacing_mm, 0)} mm between motors`, `Propeller: ${p.diameter_in} inch × 25.4 = ${n(r.prop_mm, 0)} mm`, `${n(r.spacing_mm, 0)} − ${n(r.prop_mm, 0)}`],
      `${n(gap, 0)} mm of space`, gap < 0 ? 'Below zero means the propellers hit each other.' : `Above zero means they do not touch. ${f.side_mm && N === 4 ? '' : `Frame size is measured corner to corner. With ${N} arms, multiply it by ${n(turn, 3)} to get the distance between neighbours.`}`));
    out.frame.push(L('weight', 'How heavy will it be?', 'Add up every part. Count the motors and propellers one by one',
      r.lines.filter((l) => l.total).map((l) => `${l.label}: ${l.qty > 1 ? `${l.qty} × ${n(l.each)} = ` : ''}${n(l.total, 1)} g${l.estimate ? ' (estimate)' : ''}`), `${n(r.auw_g, 0)} g ready to fly`, 'Every calculation after this one starts with the weight. When your drone is built, weigh it and use the real number.'));

    out.motor.push(L('share', 'How much must each motor lift?', 'Weight ÷ number of motors', [`${n(r.auw_g, 0)} g ÷ ${N}`], `${n(share, 0)} g each`, 'In a hover, the thrust of all motors together equals the weight.'));
    const full = r.motor_twr * share;
    out.motor.push(L('twr', 'Is it strong enough?', 'Full thrust of all motors ÷ weight',
      [`One motor at full throttle: ${n(full, 0)} g, from its bench test`, `${n(full, 0)} g × ${N} = ${n(full * N, 0)} g`, `${n(full * N, 0)} g ÷ ${n(r.auw_g, 0)} g = ${n(r.motor_twr, 1)}`, r.pack_twr < r.motor_twr * .98 ? `This battery cannot feed all of that. Its current limit allows ${n(r.pack_twr, 1)}` : ''],
      `${n(r.twr, 1)}:1`, `1:1 can only just hover, with nothing left to steer. For this kind of drone, aim for ${c.minTwr}:1 or more.${r.air !== 1 || r.bench_cells !== b.cells || A.fair(p.table) < 1 ? ' We already adjusted the bench test to your battery voltage and air.' : ''}`));
    out.motor.push(L('kv', 'What does KV mean?', 'KV × battery voltage = turns per minute with no propeller', [`Full battery: ${b.cells} cells × 4.2 V = ${n(b.cells * 4.2, 1)} V`, `${m.kv} × ${n(b.cells * 4.2, 1)}`], `about ${Math.round(m.kv * b.cells * 4.2 / 100) * 100} turns a minute`, 'With a propeller on, it turns more slowly. High KV suits small propellers. Low KV suits big ones.'));

    if (r.hover) {
      const g = share / r.air, t = p.table.slice().sort((x, y) => x[1] - y[1]), low = t[0], raw = A.atThrust(t, g), fix = r.hover.power / raw.power, W = r.hover.power, W2 = W * N, k = t.findIndex((x) => x[1] >= g), hi = t[k], lo = t[k - 1];
      const find = raw.extrapolated ? [`The bench test starts at ${n(low[1], 0)} g and ${n(low[3], 0)} W. You need less, so scale it down`, `${n(low[3], 0)} W × (${n(g, 0)} ÷ ${n(low[1], 0)})^1.3 = ${n(raw.power)} W`]
        : lo ? [`Bench test: ${n(lo[1], 0)} g takes ${n(lo[3], 0)} W, and ${n(hi[1], 0)} g takes ${n(hi[3], 0)} W`, `You need ${n(g, 0)} g, which is ${n((g - lo[1]) / (hi[1] - lo[1]) * 100, 0)} % of the way between them`, `${n(lo[3], 0)} + ${n((g - lo[1]) / (hi[1] - lo[1]), 2)} × (${n(hi[3], 0)} − ${n(lo[3], 0)}) = ${n(raw.power)} W`] : [`Bench test: ${n(low[1], 0)} g takes ${n(low[3], 0)} W`];
      out.battery.push(L('power', 'How much power does a hover need?', 'Look up one motor in its bench test, multiply by the number of motors, add the electronics',
        [r.air !== 1 ? `Your air has ${n(r.air * 100, 0)} % of normal density, so look up ${n(share, 0)} ÷ ${n(r.air, 2)} = ${n(g, 0)} g` : '', ...find, Math.abs(fix - 1) > .005 ? `Correct for your air: ${n(raw.power)} W × ${n(fix, 3)} = ${n(W)} W` : '', `${n(W)} W × ${N} motors = ${n(W2, 0)} W`, c.avionicsW ? `Add about ${c.avionicsW} W for the electronics` : ''],
        `${n(r.hover_w, 0)} W`, raw.extrapolated ? 'The 1.3 comes from bench tests: less thrust needs much less power. Your calculator has a key for it, often marked xʸ.' : 'Bench tests only list some points, so you often have to work out a value between two of them.'));
      out.battery.push(L('time', 'How long will it fly?', 'Usable energy ÷ power × 60',
        [`Energy: ${b.cells} cells × 3.7 V × ${n(b.mah / 1000, 2)} Ah = ${n(r.energy_wh)} Wh`, `Keep 20 % in reserve: ${n(r.energy_wh)} × 0.8 = ${n(r.energy_wh * .8)} Wh`, `${n(r.energy_wh * .8)} Wh ÷ ${n(r.hover_w, 0)} W × 60`, r.hover_min - r.hover_min_low > .5 ? `With the careful rule (1.1 in place of 1.3) you get ${n(r.hover_min_low, 1)} minutes` : ''],
        r.hover_min - r.hover_min_low > .5 ? `${n(r.hover_min_low, 1)} to ${n(r.hover_min, 1)} minutes` : `${n(r.hover_min, 1)} minutes`, 'This is a calm hover. Hard flying can halve it. mAh ÷ 1000 gives Ah, and × 60 turns hours into minutes.'));
    } else out.battery.push(L('power', 'How much power does a hover need?', 'Look up one motor in its bench test', [`Each motor must lift ${n(share, 0)} g`], 'No answer', 'These parts cannot safely hold this weight, so there is no flight time to calculate. Use less weight or stronger parts.'));
    out.battery.push(L('amps', 'Can the battery give enough current?', b.cont_a ? 'Compare the maker\'s limit with full throttle' : 'C rating × capacity in Ah = highest current',
      [b.cont_a ? `The maker allows ${n(b.cont_a, 0)} A${b.pulse_a ? `, or ${n(b.pulse_a, 0)} A for short bursts` : ''}` : `${b.c}C × ${n(b.mah / 1000, 2)} Ah = ${n(r.battery_a, 0)} A`, `Full throttle: ${n(r.max_motor_a, 1)} A × ${N} motors = ${n(r.max_total_a, 0)} A`],
      r.battery_a >= r.max_total_a ? `${n(r.battery_a, 0)} A is enough` : `${n(r.battery_a, 0)} A is less than ${n(r.max_total_a, 0)} A`, `${r.battery_a >= r.max_total_a ? '' : 'Full throttle would overload this pack. '}${b.cont_a ? '' : 'Many C ratings are too optimistic, so keep a margin.'}`.trim() || 'A maker\'s limit in amps is safer to use than a C rating.'));

    out.esc.push(L('escamps', 'Is the ESC big enough?', 'Full-throttle current of one motor × 1.2',
      [`One motor at full throttle: ${n(r.max_motor_a, 1)} A`, `${n(r.max_motor_a, 1)} × 1.2 = ${n(r.max_motor_a * 1.2, 1)} A`, `This ESC: ${e.cont_a} A for each motor`],
      e.cont_a >= r.max_motor_a * 1.2 ? 'Yes, with room to spare' : e.cont_a >= r.max_motor_a ? 'Yes, but with little room' : 'Not for long at full throttle', 'The extra 20 % keeps it cool on a hot day.'));
    out.esc.push(L('volts', 'Can it take the voltage?', 'Cells × 4.2 V when full', [`${b.cells} × 4.2 V = ${n(b.cells * 4.2, 1)} V`, `This ESC is made for ${e.cells[0] === e.cells[1] ? e.cells[0] : `${e.cells[0]} to ${e.cells[1]}`} cells`], b.cells >= e.cells[0] && b.cells <= e.cells[1] ? 'Yes' : 'No', 'Use the full voltage and not the 3.7 V on the label. A high-voltage LiHV cell reaches 4.35 V.'));

    out.fc.push(L('pid', 'How does it decide what to do?', 'Error = the turn you asked for − the turn it measures', ['Example: you ask for 200 degrees a second', 'The gyro measures 150', '200 − 150'], 'an error of 50', 'P pushes harder when the error is bigger. I fixes an error that stays. D slows the push down before it goes too far. It repeats this thousands of times a second.'));
    return out;
  }
  // The whole chain in order, for the finished drone.
  const chain = (A, r) => { const q = lessons(A, r), all = [...q.frame, ...q.motor, ...q.battery, ...q.esc]; return ['weight', 'share', 'twr', 'power', 'time', 'amps', 'escamps'].map((id) => all.find((x) => x.id === id)).filter(Boolean); };
  const html = (list, esc, open) => `<div class="calc">${list.map((q, i) => `<details${open && !i ? ' open' : ''}><summary>${esc(q.ask)}<b${q.answer.length < 14 ? ' class="s"' : ''}>${esc(q.answer)}</b></summary><p class="rule">${esc(q.rule)}</p><ol>${q.work.map((w) => `<li>${esc(w)}</li>`).join('')}</ol><p class="ans">= ${esc(q.answer)}</p><p>${esc(q.means)}</p></details>`).join('')}</div>`;
  return { lessons, chain, html };
});
