// Will It Hover engine. Used unchanged by the website, the CLI and the tests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Atlas = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CELL_V = 3.7;          // nominal volts per cell, used for energy
  const USABLE = 0.8;          // land with 20 % left
  const IN = 25.4;
  const LOW_EXP = 1.3, SAFE_EXP = 1.1; // in our tables, no hidden low-throttle point needed clearly more power than the 1.1 rule (see tests)
  const byId = (list, id) => list.find((x) => x.id === id);

  // table rows: [throttle %, thrust g, current A, power W]
  // Returns throttle/current/power needed for a thrust. Below the first test
  // point, power is scaled by T^1.3 and flagged. Ideal theory says 1.5, but real
  // motors lose more at low throttle; 1.3 fits the measured tables (see tests).
  function atThrust(table, g) {
    const rows = table.slice().sort((a, b) => a[1] - b[1]);
    const first = rows[0], last = rows[rows.length - 1];
    if (g > last[1]) return null;
    if (g < first[1]) {
      const k = Math.pow(g / first[1], LOW_EXP);
      return { throttle: null, below: first[0], current: first[2] * k, power: first[3] * k, extrapolated: true };
    }
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      if (g <= b[1]) {
        const f = b[1] === a[1] ? 0 : (g - a[1]) / (b[1] - a[1]);
        const mix = (n) => a[n] + f * (b[n] - a[n]);
        return { throttle: mix(0), current: mix(2), power: mix(3), extrapolated: false };
      }
    }
    return { throttle: first[0], current: first[2], power: first[3], extrapolated: false };
  }

  // Thrust one motor gives when the battery can only supply this many amps to it.
  function thrustAt(table, amps) {
    const q = table.slice().sort((a, b) => a[2] - b[2]); if (amps <= q[0][2]) return q[0][1] * Math.pow(amps / q[0][2], 1 / LOW_EXP);
    for (let i = 1; i < q.length; i++) if (amps <= q[i][2]) return q[i - 1][1] + (amps - q[i - 1][2]) / (q[i][2] - q[i - 1][2]) * (q[i][1] - q[i - 1][1]);
    return q[q.length - 1][1];
  }
  // Makers test full throttle anywhere from 3.5 to 4.1 V per cell. A real pack sags, so nobody gets credit for more than 3.7 V.
  function fair(table) { const q = table.reduce((x, y) => y[1] > x[1] ? y : x); return Math.min(1, (CELL_V * benchCells(table) / (q[3] / q[2])) ** 2); }

  // Build steps, reasons and wiring for the parts that are really chosen. {words} in the build files are filled in here.
  // A reason that is only true for the original part ("of") disappears when that part is swapped.
  function guide(b, r) {
    const pref = /^Betaflight/.test(b.firmware || '') ? 'Betaflight' : 'ArduPilot', plain = (l) => (l || []).filter((x) => !x.fw || x.fw === pref).map((x) => x.text || x); if (!r || !r.config) return { setup: plain(b.setup), why: plain(b.why), mistakes: plain(b.mistakes), wiring: b.wiring };
    const c = r.config, e = c.esc, bat = c.battery, base = (x) => (x || '').replace(/-S$|U$/, ''), ap = /ArduPilot/.test(b.firmware || ''), brand = (x) => x.name.split(' ')[0];
    const same = (k) => k === 'payload' ? c.payload === (b.payload_g || 0) : !b.parts[k] || !!c[k] && c[k].id === b.parts[k];
    const pins = c.fc && brand(c.fc) !== brand(e) ? 'The two boards are different brands, so compare both pin diagrams first and move wires in the plug if they differ. A wrong pin can destroy the flight controller' : 'Check the pin order in both manuals first';
    // The board is a separate flight controller, or the one inside an ESC stack.
    const board = c.fc || (e.includes_fc ? { name: 'Flight controller', mount: e.mount, firmware: e.fc_firmware, ap_target: e.ap_target, ap_frame_type: e.ap_frame_type } : null), runs = (w) => !board || board.firmware.includes(w);
    const boxed = !board || board.mount === 'case', kilos = +(c.payload / 1000).toFixed(1), other = pref === 'ArduPilot' ? 'Betaflight' : 'ArduPilot', flies = !runs(pref) && runs(other) ? other : pref, one = e.type === '4in1', failed = r.verdict === 'fail';
    const frameType = board && board.ap_frame_type === 12 ? 'Set the frame to Quad and keep the type on BetaFlightX (FRAME_TYPE 12). That matches the M1 to M4 wiring of this board. If you change it to X, the motor outputs no longer match and the drone flips at takeoff.' : 'Set the frame to Quad. The type must match the M1 to M4 order of your board: look it up on its ArduPilot page. BetaFlightX (FRAME_TYPE 12) is for the Betaflight motor order. With the wrong type the drone flips at takeoff.';
    const W = {
      cells: bat.cells, full_v: (bat.full_v || bat.cells * 4.2).toFixed(1), plug: bat.connector || 'Battery', fc: c.fc ? c.fc.name : 'Flight controller', esc: e.name, pins,
      esc_firmware: { BLHeli_S: `The ${e.name} comes with BLHeli_S firmware. Bidirectional DSHOT and the RPM filter need the free Bluejay firmware, flashed with the online ESC configurator for the exact target it shows. If you are unsure, leave it off.`, BLHeli_32: `The ${e.name} runs BLHeli_32, which can do bidirectional DSHOT for the RPM filter. Never flash Bluejay on it: that is only for BLHeli_S boards.`, AM32: `The ${e.name} runs AM32, which can do bidirectional DSHOT for the RPM filter. Never flash Bluejay on it: that is only for BLHeli_S boards.` }[e.firmware] || `Look up which firmware the ${e.name} runs before you turn on bidirectional DSHOT or flash anything.`,
      current_scale: e.scale_note ? e.scale_note + (ap && e.scale_ap || '') + (e.scale_more || '') : 'Take the current scale from the manual of your ESC. Then compare the mAh used with the mAh your charger puts back, and correct the scale.',
      full_a: r.max_total_a.toFixed(0), hover_says: r.hover ? `Hover needs about ${(r.hover.current * c.n).toFixed(0)} A` : 'These motors cannot hold this weight within their test data', load_limit: c.payload && r.verdict === 'fail' ? `The check above fails with ${kilos} kg of liquid. Carry less, or change the parts, before you build.` : c.payload ? `You planned ${kilos} kg of liquid. Never carry more than that with these parts.` : 'You planned no liquid, so do not fill the tank with these parts.',
      load_steps: c.payload && r.verdict === 'fail' ? 'Do not add water yet: the check above fails with the load you planned.' : c.payload ? `Now add plain water: a quarter, then half, then all of the ${kilos} kg you planned, but never past 24.9 kg on the scale. Land, disarm and unplug after each step. Then feel the motors, the battery and its plug, and stop if anything is too hot to hold.` : 'You planned no liquid, so keep the tank empty. Choose a payload above and check the result before you add water.',
      ap_firmware: runs('ArduPilot') && runs('PX4') ? 'ArduCopter or PX4' : runs('ArduPilot') ? 'ArduCopter' : 'PX4',
      p_power: boxed ? 'POWER1: 5V and sensing' : 'Battery voltage, current sensing and 5V. Look up the pads of this board', p_gps: boxed ? 'GPS1 port, GPS on a mast' : 'A free serial port, plus SDA and SCL for the compass. GPS on a mast', p_telem: boxed ? 'TELEM1' : 'A free serial port',
      cont_a: Math.round(bat.cont_a || bat.c * bat.mah / 1000), pulse_a: Math.round(bat.pulse_a || bat.cont_a || bat.c * bat.mah / 1000),
      fc_mount: board && board.mount === 'case' ? `Fix the ${board.name} flat and near the middle of the frame, with its arrow pointing to the front. If you have a GPS with an arrow, point that to the front too.` : `Put the flight controller ${one ? 'above the ESC' : 'in the middle of the frame'} on its own soft rubber mounts, with the arrow on the board pointing to the front.${/GPS/.test(JSON.stringify(b.wiring || [])) ? ' If the GPS has an arrow, point that to the front too.' : ''}`,
      // One 4-in-1 board, or one ESC for each motor: the work and the wires are different.
      esc_box: one ? '4-in-1 ESC' : `${c.n} ESCs`, esc_pdb: one ? '' : c.frame.power_connector ? " through the frame's power board" : ' through a power board (not in this list)',
      esc_fit: one ? 'Fix the ESC in the frame on its soft rubber mounts. Solder the three wires of each motor to its three pads. Their order does not matter now, because you can reverse a motor later in the settings.' : 'Fix one ESC to each arm, where it gets air from the propeller. Solder the three wires of that motor to it and cover the joints with heat-shrink. Their order does not matter now, because you can reverse a motor later in the settings.',
      esc_power: one ? 'Solder the battery lead and the capacitor to the ESC. Red goes to +. The stripe on the capacitor marks minus.' : (c.frame.power_connector ? 'Use the power distribution board of the frame. Solder' : 'Separate ESCs need a power distribution board, which is not in this parts list. Solder') + ' the red and black wires of every ESC, the battery lead and a capacitor to it. Red goes to +. The stripe on the capacitor marks minus.',
      esc_cable: one ? `Plug in the cable between the ESC and the flight controller. ${pins}.` : 'Solder the signal and ground wire of each ESC to the motor outputs of the flight controller, in the motor order its manual shows. The board also needs battery voltage. Check in its manual that it accepts yours.',
      esc_harness: one ? `ESC harness: battery voltage, ground, M1-M4, current. ${pins}` : 'Signal and ground from each ESC, in the motor order of this board', esc_signal: one ? `ESC harness: M1-M4 and ground. ${pins}` : 'Signal and ground to motor outputs',
      esc_feed: one ? 'One thick battery lead. The kit has no plug for this, so you must solder it' : 'XT30 plugs, one each' + (same('esc') ? '' : '. These ESCs are not part of the kit. If yours have bare wires, you must solder the plugs on'), esc_caps: one ? 'Fit the capacitor that comes with the ESC' : '330 µF 35 V on each ESC. Check that yours are fitted',
      kit_note: same('esc') ? '' : ` The ${e.name} is not part of the kit, so follow its own manual for mounting and soldering.`,
      poles: c.motor.poles ? `the motor pole count to ${c.motor.poles}` : 'the motor pole count to the number on the product page of your motor',
      payload_step: !c.payload ? '' : failed ? 'Do not add the payload: the check above fails with it. Carry less, or change the parts.' : 'Now add the payload. Fix it firmly under the centre, hover low first, start with a small part of the weight if you can, and read the log again. If the drone wobbles with the load, tune it again at that weight.',
      ap_board: board && board.ap_target ? `the ${board.ap_target} firmware` : 'the firmware made for your exact board',
      frame_type: frameType, kit_frame: boxed ? 'Set the frame to Quad X.' : frameType,
      lead_fix: e.connector && bat.connector && base(e.connector) !== base(bat.connector) ? ` (the ESC comes with ${e.connector}, so change it)` : '',
      plug_fix: c.frame.power_connector && bat.connector && base(c.frame.power_connector) !== base(bat.connector) ? `. This pack comes with ${bat.connector}, so change the plug on the drone side, never on the live battery` : '',
    }, fill = (s) => s.replace(/\{(\w+)\}/g, (m, k) => k in W ? W[k] : m), list = (l) => (l || []).filter((x) => (!x.of || x.of.every(same)) && (!x.fw || x.fw === flies)).map((x) => fill(x.text || x)).filter(Boolean);
    const why = list(b.why); return { setup: list(b.setup), why: why.length ? why : ['These are not the original parts. The checks above show what fits and what needs care.'], mistakes: list(b.mistakes), flies, wiring: (b.wiring || []).map((w) => w.map(fill)), swapped: ['esc', 'fc', 'frame'].some((k) => !same(k)) };
  }

  // Distance between neighbouring motors on a regular N-arm frame.
  function neighbourSpacing(wheelbase, n) { return wheelbase * Math.sin(Math.PI / n); }

  // Air density against the 15 C sea-level standard. Bench tables are taken as standard air.
  function airRatio(air) { if (!air) return 1; const t = air.temp_c == null ? 15 : air.temp_c; return Math.pow(1 - 2.25577e-5 * (air.alt_m || 0), 5.25588) * 288.15 / (273.15 + t); }

  function resolve(build, db, over) {
    const p = Object.assign({}, build.parts, over && over.parts);
    const motor = byId(db.motors, p.motor);
    return {
      n: build.motors, firmware: build.firmware || '', avionicsW: build.avionics_w || 0,
      payload: over && over.payload_g != null ? over.payload_g : (build.payload_g || 0),
      extras: build.extras || [], minTwr: build.min_twr || 2, maxPack: build.max_pack_g,
      frame: byId(db.frames, p.frame), motor: motor, oddEsc: !!build.kit_fit && p.frame === build.parts.frame && p.esc !== build.parts.esc, kitFit: !!build.kit_fit && p.motor === build.parts.motor && p.frame === build.parts.frame,
      prop: motor && (byId(motor.props, p.prop) || motor.props[0]),
      esc: byId(db.escs, p.esc), battery: byId(db.batteries, p.battery),
      fc: p.fc && !(byId(db.escs, p.esc) || {}).includes_fc ? byId(db.fcs, p.fc) : null, // some ESC stacks already carry one
    };
  }

  function weightLines(c) {
    const lines = [];
    const add = (label, qty, each, est, link) => lines.push({ label, qty, each, total: qty * each, estimate: !!est, link });
    add(c.frame.name, 1, c.frame.weight_g, false, c.frame.link);
    add(c.motor.name, c.n, c.motor.weight_g, c.motor.weight_estimated, c.motor.link);
    add(c.prop.name, c.n, c.prop.weight_g, c.prop.weight_estimated, c.prop.link);
    const q = c.esc.type === '4in1' ? 1 : c.n;
    if (c.esc.weight_g) add(c.esc.name, q, c.esc.weight_g, c.esc.weight_estimated, c.esc.link);
    if (c.fc) add(c.fc.name, 1, c.fc.weight_g, c.fc.weight_estimated, c.fc.link);
    add(c.battery.name, 1, c.battery.weight_g, false, c.battery.link);
    c.extras.forEach((e) => add(e.name, 1, e.weight_g, true));
    if (c.payload) add('Payload', 1, c.payload);
    return lines;
  }

  // Cell count a bench table was measured at, from its own watts and amps.
  function benchCells(table) { const v = table.map((r) => r[3] / r[2]).sort((a, b) => a - b); return Math.round(v[v.length >> 1] / 3.9); }

  function analyse(build, db, over) {
    const c = resolve(build, db, over);
    const lines = weightLines(c);
    const auw = lines.reduce((s, l) => s + l.total, 0);
    const estimated = lines.filter((l) => l.estimate).reduce((s, l) => s + l.total, 0);
    const t = c.prop.table;
    const maxThrust = Math.max.apply(null, t.map((r) => r[1]));
    const maxCurrent = Math.max.apply(null, t.map((r) => r[2]));
    // At the same rpm, thrust and power both scale with density. So hovering in thin air is like lifting more in standard air.
    const air = airRatio(over && over.air), hover = atThrust(t, auw / c.n / air), std = air === 1 ? null : atThrust(t, auw / c.n);
    // Rotor theory says power rises with 1/sqrt(density) at least, so take whichever answer is higher.
    if (hover) { const f = std ? Math.max(air, std.power / hover.power / Math.sqrt(air)) : air; hover.current *= f; hover.power *= f; }
    // On another cell count, top rpm follows voltage: full-throttle thrust and current go with its square.
    // For the same thrust the power is about the same, so the current goes the other way.
    const bench = benchCells(t), vs = c.battery.cells / bench, top = maxThrust * vs * vs * fair(t);
    if (hover && vs !== 1) { hover.current /= vs; if (hover.throttle != null) hover.throttle /= vs; else hover.below = Math.round(hover.below / vs); }
    const wh = c.battery.cells * CELL_V * c.battery.mah / 1000;
    // Below the tested range the answer is less certain, so the flight time gets a lower end too.
    const lowest = Math.min.apply(null, t.map((r) => r[1])), slack = hover && hover.extrapolated ? Math.pow(lowest / (auw / c.n / air), LOW_EXP - SAFE_EXP) : 1;
    // The maker's pack limit wins over the C rating. Short climbs may use the pulse rating.
    const packA = c.battery.cont_a || c.battery.c * c.battery.mah / 1000, peakA = Math.max(packA, c.battery.pulse_a || 0);
    const motorTwr = top * air * c.n / auw, packAt = (amps) => Math.min(top, thrustAt(t, amps / c.n * vs / air)) * air * c.n / auw, packTwr = packAt(peakA), holdTwr = Math.min(motorTwr, packAt(packA)); // at the same rpm the current falls with density too
    const canHover = hover && motorTwr >= 1 && packTwr >= 1, hoverW = canHover ? hover.power * c.n + c.avionicsW : null;
    const r = {
      config: c, lines, auw_g: auw, estimated_g: estimated,
      air, bench_cells: bench, twr: Math.min(motorTwr, packTwr), motor_twr: motorTwr, pack_twr: packTwr, hold_twr: holdTwr, max_total_a: maxCurrent * vs * vs * Math.max(1, air) * c.n, max_motor_a: maxCurrent * vs * vs * Math.max(1, air), // thin air never relaxes a current check
      battery_a: packA, battery_peak_a: peakA, energy_wh: wh,
      hover: canHover ? hover : null, hover_w: hoverW, hover_min: hoverW ? wh * USABLE / hoverW * 60 : null, hover_min_low: hoverW ? wh * USABLE / (hover.power * slack * c.n + c.avionicsW) * 60 : null,
      spacing_mm: c.frame.side_mm && c.n === 4 ? Math.min(c.frame.side_mm, Math.sqrt(c.frame.wheelbase_mm ** 2 - c.frame.side_mm ** 2)) : neighbourSpacing(c.frame.wheelbase_mm, c.n), prop_mm: c.prop.diameter_in * IN,
    };
    r.checks = check(r);
    r.verdict = ['fail', 'warn', 'unknown'].find((s) => r.checks.some((k) => k.status === s)) || 'pass';
    return r;
  }

  function check(r) {
    const c = r.config, out = [], S = c.battery.cells;
    const add = (id, title, status, detail, note) => out.push({ id, title, status, detail, note: !!note });
    const range = (id, title, lim) => add(id, title, S < lim[0] || S > lim[1] ? 'fail' : 'pass',
      `${S}S pack, rated ${lim[0] === lim[1] ? lim[0] : lim[0] + '-' + lim[1]}S`);
    range('motor-volts', 'Motor voltage', c.motor.cells);
    range('esc-volts', 'ESC voltage', c.esc.cells);

    const share = c.battery.weight_g / r.auw_g; if (share > .55) add('pack-size', 'Battery size', share > .67 ? 'fail' : 'warn', `The battery is ${Math.round(share * 100)}% of the total weight. ${share > .67 ? 'Past two thirds, a bigger pack adds almost no flight time. Pick a lighter one' : 'Check that it fits the frame, and expect slow handling'}`);
    if (c.maxPack && c.battery.weight_g > c.maxPack) add('pack-heavy', 'Battery weight', 'warn', `${c.battery.weight_g} g. We suggest ${c.maxPack} g or less on this kind of drone, so it stays nimble and the pack fits. That limit is our own judgement`);
    if (S !== r.bench_cells) add('bench', 'Thrust data', 'warn', `Measured on ${r.bench_cells}S and scaled to ${S}S, so treat thrust and flight time as rough`);

    const a = r.max_motor_a, e = c.esc;
    const spare = a * 1.2 <= e.cont_a;
    add('esc-amps', 'ESC current', a <= e.cont_a ? (e.rating_kind || !spare ? 'warn' : 'pass') : e.burst_a && a <= e.burst_a ? 'warn' : 'fail',
      `${a.toFixed(1)} A per motor at full throttle, ESC rated ${e.cont_a} A ${e.rating_kind || 'continuous'}${e.burst_a ? ', ' + e.burst_a + ' A burst' : ''}${a > e.cont_a ? '' : e.rating_kind ? '. That rating is only for a short time, so keep full throttle short' : spare ? '' : '. That leaves less than the 20 % spare we advise'}`);
    add('motor-amps', 'Motor current', !c.motor.peak_a ? 'unknown' : a <= c.motor.peak_a * 1.01 ? 'pass' : 'warn',
      c.motor.peak_a ? `${a.toFixed(1)} A with this prop, motor peak rating ${c.motor.peak_a} A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short` : 'No peak rating published');
    if (e.firmware === 'BLHeli_32') add('esc-firmware', 'ESC firmware', 'warn', 'BLHeli_32. Its maker stopped in June 2024. It still flies and you can change settings, but you cannot update it. For a new build, look for AM32 or BLHeli_S first');
    if (e.type === '4in1' && c.n > 4) add('esc-count', 'Number of ESCs', 'fail', `A 4-in-1 ESC drives four motors. This aircraft has ${c.n}`);
    if (e.type === 'single' && !c.frame.power_connector) add('power-board', 'Power board', 'warn', 'Separate ESCs need a power distribution board, and this frame does not come with one. Buy one that can carry the full current, and add its weight');
    const need = r.max_total_a, have = r.battery_a, hov = r.hover ? r.hover.current * c.n : 0, label = !c.battery.cont_a, use = need / have;
    // Enough for full throttle, or enough for steady hover plus short climbs with a throttle limit, or not safe.
    const held = r.hover && hov * 1.2 <= have && r.pack_twr >= 1.6;
    add('battery-amps', 'Battery current', use <= (label ? .8 : 1) ? 'pass' : use <= 1 || held ? 'warn' : 'fail',
      `${need.toFixed(0)} A at full throttle, pack ${label ? 'label' : 'limit'} ${have.toFixed(0)} A${c.battery.pulse_a ? ` (${c.battery.pulse_a} A in short bursts)` : ''}${use <= 1 ? (label && use > .6 ? `. That is ${Math.round(use * 100)} % of the label, and C ratings are often optimistic, so keep full throttle short` : '') : held && r.pack_twr > r.motor_twr * .98 ? '. Short bursts are fine, but do not hold full throttle' : held ? `. Set a throttle limit, or pick a stronger pack: this one gives ${r.pack_twr.toFixed(1)}:1${c.battery.pulse_a ? ` in short bursts and ${r.hold_twr.toFixed(1)}:1 for longer. Above ${have.toFixed(0)} A, lower the throttle again` : `, not the ${r.motor_twr.toFixed(1)}:1 of the motors`}` : hov * 1.2 > have ? `. Steady hover alone needs ${hov.toFixed(0)} A, which leaves no safe margin. Pick a stronger pack` : `. At its limit this pack gives only ${r.pack_twr.toFixed(1)}:1, which is too little to fly safely. Pick a stronger one`}`, label && use > .6);

    if ((c.frame.arms || 4) !== c.n) add('arms', 'Number of arms', 'fail', `This build has ${c.n} motors, but the ${c.frame.name} has ${c.frame.arms || 4} arms`);
    const gap = r.spacing_mm - r.prop_mm;
    add('prop-fit', 'Propeller clearance', gap < 0 ? 'fail' : gap < 10 ? 'warn' : 'pass',
      `${gap.toFixed(0)} mm between neighbouring prop tips (${r.prop_mm.toFixed(0)} mm props, ${r.spacing_mm.toFixed(0)} mm spacing${c.frame.side_mm ? '' : ', assuming a regular layout'})`);

    // The frame maker's own propeller size comes before our gap sum: it also covers strength and balance.
    const mp = c.frame.max_prop_in, pd = c.prop.diameter_in;
    add('prop-size', 'Propeller size', !mp ? 'unknown' : pd <= mp + .05 ? 'pass' : c.frame.prop_fitted && pd <= mp * 1.05 ? 'warn' : 'fail', !mp ? 'No propeller limit found for this frame' : c.frame.prop_fitted ? `${pd} inch, and the maker fits ${mp} inch on this frame${pd > mp * 1.05 ? '. That is too big for it' : pd > mp + .05 ? '. Ask the maker before you fit a bigger one' : ''}` : `${pd} inch, frame listed for up to ${mp} inch`);

    const fm = c.frame.motor_mount, mm = c.motor.mount;
    if (c.oddEsc) add('solder', 'Soldering', 'pass', e.type === '4in1' ? 'This 4-in-1 ESC is not part of the kit. You need a way to mount it, and you must solder its battery lead and all motor wires' : 'These ESCs are not part of the kit. If yours have bare wires, you must solder on the battery plugs and the motor plugs', true);
    if (c.kitFit) add('motor-mount', 'Motor mounting holes', 'pass', 'Frame and motors are sold together as a kit');
    else if (!fm || !mm) add('motor-mount', 'Motor mounting holes', 'unknown', 'Hole pattern not confirmed for both parts. Check before buying');
    else add('motor-mount', 'Motor mounting holes', fm.some((x) => mm.includes(x)) ? 'pass' : 'fail', `Motor ${mm.join(', ')}; frame ${fm.join(', ')}`);

    if (e.type === '4in1') {
      const fs = c.frame.stack_mount;
      if (!fs || !e.mount) add('stack', 'Stack mounting', 'unknown', 'Stack pattern not confirmed');
      else add('stack', 'Stack mounting', !fs.includes(e.mount) || c.fc && c.fc.mount !== e.mount ? 'fail' : (c.frame.stack_tight || []).includes(e.mount) ? 'warn' : 'pass',
        `ESC ${e.mount}${c.fc ? ', FC ' + c.fc.mount : ''}; frame ${fs.join(', ')}${(c.frame.stack_tight || []).includes(e.mount) ? '. It fits, but the frame maker does not recommend this size' : ''}${c.fc ? '. Compare the pin order of both boards before you plug in the cable between them' : ''}`, c.fc && c.fc.name.split(' ')[0] !== e.name.split(' ')[0]);
    }
    if (!e.includes_fc && !c.fc) add('fc', 'Flight controller', e.type === 'integrated' ? 'unknown' : 'fail', e.type === 'integrated' ? 'Counted only as an estimated weight. Choose one before you buy' : e.type === '4in1' ? 'This ESC has no flight controller on it, and none is chosen' : 'No flight controller is chosen');
    const board = c.fc || (e.includes_fc ? { firmware: e.fc_firmware } : null);
    if (board) { const want = ['Betaflight', 'INAV', 'ArduPilot', 'PX4'].filter((w) => c.firmware.includes(w)); if (want.length && !want.some((w) => board.firmware.includes(w))) add('fc-firmware', 'Controller firmware', 'fail', `This build runs ${want.join(' or ')}, but this board lists only ${board.firmware.join(', ')}`); }
    // The battery plugs into the 4-in-1 ESC, or into the power board on the frame. XT90-S and AS150U fit the plain XT90 and AS150.
    const lead = e.connector || (e.type === 'single' ? c.frame.power_connector : null), plug = c.battery.connector, base = (x) => x.replace(/-S$|U$/, '');
    if (!lead || !plug) add('connector', 'Battery connector', 'unknown', `${plug ? `Pack has ${plug}. ` : ''}The plug on the ${plug ? 'other side' : 'pack'} is not confirmed. Check both before you buy`);
    else add('connector', 'Battery connector', base(lead) === base(plug) ? 'pass' : 'warn', base(lead) === base(plug) ? `Both ${base(lead)}` : `Pack has ${plug}, the drone side is ${lead}. Change the plug on the drone side, not on the battery: battery wires are always live, and touching them together can start a fire`);
    // Holybro's ratings: continuous, then one minute. Small drones with a 4-in-1 only touch full throttle for a second or two, so they get more room.
    const PLUG = { XT60: [30, 60], XT90: [45, 90], AS150: [75, 150] }, module = e.type === 'single' && c.frame.power_connector, through = base(module || plug || lead || ''), weak = PLUG[through]; // a loose lead is changed to match the pack, a power module is not
    if (weak) add('plug-amps', 'Plug current', hov > weak[0] ? 'fail' : need > weak[1] * (e.type === '4in1' ? 4 : 1.5) ? 'warn' : 'pass', `Hover ${hov.toFixed(0)} A, full throttle ${need.toFixed(0)} A. ${module ? `All of it flows through the frame's power module, and its ${through}` : through} is rated ${weak[0]} A continuous and ${weak[1]} A for one minute`);
    else if (through) add('plug-amps', 'Plug current', 'unknown', `Hover ${hov.toFixed(0)} A, full throttle ${need.toFixed(0)} A. We found no trusted rating for the ${through} plug`);

    add('twr', 'Thrust-to-weight', r.twr >= c.minTwr ? 'pass' : r.twr >= c.minTwr * 0.8 ? 'warn' : 'fail', `${r.twr.toFixed(1)}:1, target for this class ${c.minTwr}:1 or more${r.pack_twr < r.motor_twr * .98 ? `. The motors could reach ${r.motor_twr.toFixed(1)}:1, but this pack cannot safely give that current` : ''}`);
    if (!r.hover) add('hover', 'Hover throttle', 'fail', r.motor_twr >= 1 ? 'This pack cannot give enough current to hover' : 'Too heavy to hover');
    else if (r.hover.extrapolated) add('hover', 'Hover throttle', r.hover.below > 70 ? 'unknown' : 'pass', `Below ${r.hover.below} % (lighter than the lowest bench-test point, so flight time is shown as a range)`);
    else add('hover', 'Hover throttle', r.hover.throttle <= 60 ? 'pass' : r.hover.throttle <= 70 ? 'warn' : 'fail', `About ${r.hover.throttle.toFixed(0)} % on the bench-test scale`);

    const lim = c.frame.mtow_g;
    const like = c.frame.mtow_similar_g;
    if (lim || like || r.auw_g > 2000) add('mtow', 'Frame weight limit', !lim ? (like && r.auw_g > like ? 'fail' : 'unknown') : r.auw_g <= lim ? 'pass' : 'fail',
      !lim && like ? `${(r.auw_g / 1000).toFixed(1)} kg. No limit found for this frame, but the similar ${c.frame.mtow_similar} stops at ${like / 1000} kg` : lim ? `${(r.auw_g / 1000).toFixed(2)} kg, limit ${(lim / 1000).toFixed(1)} kg` : 'No takeoff-weight limit found for this frame');
    if (r.auw_g > 24947) add('law-weight', 'Legal weight', 'warn', `${(r.auw_g / 1000).toFixed(1)} kg. The normal US drone rules stop at 55 lb (24.9 kg) and the EU Open category stops below 25 kg. Above that you need special permission`);
    const load = c.motor.rec_load_g;
    if (load) { const g = r.auw_g / c.n; add('axis-load', 'Load per motor', g > load[1] ? 'fail' : 'pass', `${(g / 1000).toFixed(2)} kg per motor, maker recommends ${load[0] / 1000}-${load[1] / 1000} kg`); }
    return out;
  }
  // The same aircraft at the weight the maker used for its published hover time.
  const published = (b, db) => { const r = analyse(b, db, { parts: b.published_parts, payload_g: 0 }); return b.published_auw_g ? analyse(b, db, { parts: b.published_parts, payload_g: b.published_auw_g - r.auw_g }) : r; };
  // ArduPilot documentation for one line of text, or for one kind of part, on aircraft that can run ArduPilot.
  const WIKI = [
    [/accelerometer/i, 'common-accelerometer-calibration', 'Accelerometer'], [/compass(,| and) radio/i, 'common-compass-calibration-in-mission-planner', 'Compass'], [/compass(,| and) radio/i, 'common-radio-control-calibration', 'Radio'],
    [/set the frame to/i, 'frame-type-configuration', 'Frame type', 'copter'], [/initial parameter setup/i, 'setting-up-for-tuning', 'First tuning values', 'copter'], [/motor test/i, 'connect-escs-and-motors', 'Motor order', 'copter'],
    [/dronecan esc/i, 'common-hobbywing-dronecan-esc', 'Hobbywing DroneCAN ESC'], [/battery failsafe/i, 'failsafe-battery', 'Battery failsafe', 'copter'], [/radio-loss failsafe|check that the failsafe starts/i, 'radio-failsafe', 'Radio failsafe', 'copter'], [/failsafe|radio loss/i, 'apms-failsafe-function', 'Failsafe', 'plane'],
    [/gps rescue or rtl/i, 'rtl-mode', 'Return to launch', 'copter'], [/vibration/i, 'common-measuring-vibration', 'Vibration'], [/notch filter/i, 'common-imu-notch-filtering', 'Notch filter', 'copter'], [/calibrate the ESCs/i, 'esc-calibration', 'ESC calibration', 'copter'], [/MOT_BAT_CURR_MAX/, 'current-limiting-and-voltage-scaling', 'Current limit', 'copter'], [/autotune/i, 'autotune', 'AutoTune', 'copter'], [/autotune/i, 'automatic-tuning-with-autotune', 'AutoTune', 'plane'],
    [/every calibration/i, 'arduplane-setup', 'First-time setup', 'plane'], [/fbwa/i, 'fbwa-mode', 'FBWA mode', 'plane'], [/tilt servo/i, 'guide-tilt-rotor', 'Tilt-rotor setup', 'plane'], [/first transition|failed transition/i, 'quadplane-transitions', 'Transitions', 'plane']];
  const WIKI_PART = { motor: ['connect-escs-and-motors', 'Connect ESCs and motors', 'copter'], tiltmotor: ['guide-tilt-rotor', 'Tilt-rotor setup', 'plane'], esc: ['connect-escs-and-motors', 'Connect ESCs and motors', 'copter'], fc: ['common-autopilots', 'Choosing an autopilot'], gps: ['common-positioning-landing-page', 'GPS and compass'], receiver: ['common-rc-systems', 'Radio control systems'], battery: ['common-powermodule-landingpage', 'Battery monitors'], tank: ['common-sprayer', 'Crop sprayer'] };
  const vehicle = (b) => !/ardupilot/i.test(b.firmware) ? null : b.plane ? 'plane' : 'copter', wiki = (v, p) => `https://ardupilot.org/${v}/docs/${p}.html`;
  const docs = (b, text, flies) => { const v = flies === 'Betaflight' || /\b(Setup|Motors|Ports|Modes) tab\b/.test(text) ? null : vehicle(b); return v ? WIKI.filter((w) => w[0].test(text) && (!w[3] || w[3] === v)).map((w) => ({ name: w[2], url: wiki(v, w[1]) })) : []; };
  const partDoc = (b, kind, part) => { const v = vehicle(b); if (!v) return null; if (part && part.ardupilot) return { name: part.name, url: part.ardupilot }; const w = WIKI_PART[kind]; return w && (!w[2] || w[2] === v) ? { name: w[1], url: wiki(v, w[0]) } : null; };
  // A drone that somebody else weighed and flew. The calculator gets its real weight and battery size, so only the flight time is tested.
  const real = (x, db, builds) => {
    const b = builds.find((q) => q.id === x.build); let own = null, r;
    if (x.published) r = published(b, db);
    else {
      const base = db.batteries.find((q) => q.id === b.parts.battery), d = { ...db, batteries: [...db.batteries, { ...base, ...x.battery, id: 'real' }] }, parts = { ...x.parts, battery: 'real' };
      own = analyse(b, d, { parts, payload_g: 0 }).auw_g; r = analyse(b, d, { parts, payload_g: x.auw_g - own });
    }
    const low = r.hover_min_low, high = r.hover_min, [a, z] = x.says;
    return { low, high, auw_g: x.auw_g || null, own_g: x.same_frame ? own : null, motor: r.config.motor.name, prop: r.config.prop.name, gap: low > z ? low / z - 1 : high < a ? high / a - 1 : 0 };
  };
  const realSum = (list) => ({ heavy: list.filter((q) => q.own_g).map((q) => Math.round((q.own_g / q.auw_g - 1) * 100)).sort((a, b) => a - b), n: list.length, hit: list.filter((q) => !q.gap).length, near: list.filter((q) => q.gap && Math.abs(q.gap) <= 0.15).length, off: list.filter((q) => Math.abs(q.gap) > 0.15).length });
  return { guide, docs, partDoc, published, real, realSum, benchCells, fair, thrustAt, airRatio, atThrust, neighbourSpacing, resolve, analyse, weightLines, CELL_V, USABLE };
});
