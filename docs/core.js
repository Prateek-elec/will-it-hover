// Drone Build Atlas engine. Used unchanged by the website, the CLI and the tests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Atlas = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CELL_V = 3.7;          // nominal volts per cell, used for energy
  const USABLE = 0.8;          // land with 20 % left
  const IN = 25.4;
  const LOW_EXP = 1.3;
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

  // Distance between neighbouring motors on a regular N-arm frame.
  function neighbourSpacing(wheelbase, n) { return wheelbase * Math.sin(Math.PI / n); }

  // Air density against the 15 C sea-level standard. Bench tables are taken as standard air.
  function airRatio(air) { if (!air) return 1; const t = air.temp_c == null ? 15 : air.temp_c; return Math.pow(1 - 2.25577e-5 * (air.alt_m || 0), 5.25588) * 288.15 / (273.15 + t); }

  function resolve(build, db, over) {
    const p = Object.assign({}, build.parts, over && over.parts);
    const motor = byId(db.motors, p.motor);
    return {
      n: build.motors, avionicsW: build.avionics_w || 0,
      payload: over && over.payload_g != null ? over.payload_g : (build.payload_g || 0),
      extras: build.extras || [], minTwr: build.min_twr || 2,
      frame: byId(db.frames, p.frame), motor: motor, kitFit: !!build.kit_fit && !(over && over.parts && (over.parts.motor || over.parts.frame)),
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
    const bench = benchCells(t), vs = c.battery.cells / bench, top = maxThrust * vs * vs, canHover = hover && auw / c.n / air <= top;
    if (hover && vs !== 1) { hover.current /= vs; if (hover.throttle != null) hover.throttle /= vs; else hover.below = Math.round(hover.below / vs); }
    const wh = c.battery.cells * CELL_V * c.battery.mah / 1000;
    const hoverW = canHover ? hover.power * c.n + c.avionicsW : null;
    const r = {
      config: c, lines, auw_g: auw, estimated_g: estimated,
      air, bench_cells: bench, twr: top * air * c.n / auw, max_total_a: maxCurrent * vs * vs * Math.max(1, air) * c.n, max_motor_a: maxCurrent * vs * vs * Math.max(1, air), // thin air never relaxes a current check
      // The maker's pack limit wins over the C rating.
      battery_a: c.battery.cont_a || c.battery.c * c.battery.mah / 1000, energy_wh: wh,
      hover: canHover ? hover : null, hover_w: hoverW, hover_min: hoverW ? wh * USABLE / hoverW * 60 : null,
      spacing_mm: neighbourSpacing(c.frame.wheelbase_mm, c.n), prop_mm: c.prop.diameter_in * IN,
    };
    r.checks = check(r);
    r.verdict = ['fail', 'warn', 'unknown'].find((s) => r.checks.some((k) => k.status === s)) || 'pass';
    return r;
  }

  function check(r) {
    const c = r.config, out = [], S = c.battery.cells;
    const add = (id, title, status, detail) => out.push({ id, title, status, detail });
    const range = (id, title, lim) => add(id, title, S < lim[0] || S > lim[1] ? 'fail' : 'pass',
      `${S}S pack, rated ${lim[0] === lim[1] ? lim[0] : lim[0] + '-' + lim[1]}S`);
    range('motor-volts', 'Motor voltage', c.motor.cells);
    range('esc-volts', 'ESC voltage', c.esc.cells);

    const share = c.battery.weight_g / r.auw_g; if (share > .55) add('pack-size', 'Battery size', 'warn', `The battery is ${Math.round(share * 100)}% of the total weight. Check that it fits the frame, and expect slow handling`);
    if (S !== r.bench_cells) add('bench', 'Thrust data', 'warn', `Measured on ${r.bench_cells}S and scaled to ${S}S, so treat thrust and flight time as rough`);

    const a = r.max_motor_a, e = c.esc;
    add('esc-amps', 'ESC current', a <= e.cont_a ? 'pass' : e.burst_a && a <= e.burst_a ? 'warn' : 'fail',
      `${a.toFixed(1)} A per motor at full throttle, ESC rated ${e.cont_a} A ${e.rating_kind || 'continuous'}${e.burst_a ? ', ' + e.burst_a + ' A burst' : ''}`);
    add('motor-amps', 'Motor current', !c.motor.peak_a ? 'unknown' : a <= c.motor.peak_a * 1.01 ? 'pass' : 'warn',
      c.motor.peak_a ? `${a.toFixed(1)} A with this prop, motor peak rating ${c.motor.peak_a} A` : 'No peak rating published');
    const need = r.max_total_a, have = r.battery_a;
    add('battery-amps', 'Battery current', have >= need ? 'pass' : r.hover && have >= r.hover.current * c.n * 1.5 ? 'warn' : 'fail',
      `${need.toFixed(0)} A at full throttle, pack rated ${have.toFixed(0)} A${have < need ? '. ' + (c.battery.pulse_a >= need ? `Short bursts are fine: the maker allows ${c.battery.pulse_a} A pulses` : 'Full throttle would overload this pack, so limit the throttle or pick a stronger one') : ''}`);

    const gap = r.spacing_mm - r.prop_mm;
    add('prop-fit', 'Propeller clearance', gap < 0 ? 'fail' : gap < 10 ? 'warn' : 'pass',
      `${gap.toFixed(0)} mm between neighbouring prop tips (${r.prop_mm.toFixed(0)} mm props, ${r.spacing_mm.toFixed(0)} mm spacing, assuming a regular layout)`);

    const fm = c.frame.motor_mount, mm = c.motor.mount;
    if (c.kitFit) add('motor-mount', 'Motor mounting holes', 'pass', 'Frame and motors are sold together as a kit');
    else if (!fm || !mm) add('motor-mount', 'Motor mounting holes', 'unknown', 'Hole pattern not confirmed for both parts. Check before buying');
    else add('motor-mount', 'Motor mounting holes', fm.some((x) => mm.includes(x)) ? 'pass' : 'fail', `Motor ${mm.join(', ')}; frame ${fm.join(', ')}`);

    if (e.type === '4in1') {
      const fs = c.frame.stack_mount;
      if (!fs || !e.mount) add('stack', 'Stack mounting', 'unknown', 'Stack pattern not confirmed');
      else add('stack', 'Stack mounting', fs.includes(e.mount) && (!c.fc || c.fc.mount === e.mount) ? 'pass' : 'fail',
        `ESC ${e.mount}${c.fc ? ', FC ' + c.fc.mount : ''}; frame ${fs.join(', ')}`);
    }
    if (e.type === '4in1' && !e.includes_fc && !c.fc) add('fc', 'Flight controller', 'fail', 'This ESC has no flight controller on it, and none is chosen');
    if (e.connector && c.battery.connector) add('connector', 'Battery connector', e.connector === c.battery.connector ? 'pass' : 'warn',
      e.connector === c.battery.connector ? `Both ${e.connector}` : `Pack has ${c.battery.connector}, ESC lead is ${e.connector}. Re-solder one to match, sized for the current`);

    add('twr', 'Thrust-to-weight', r.twr >= c.minTwr ? 'pass' : r.twr >= c.minTwr * 0.8 ? 'warn' : 'fail', `${r.twr.toFixed(1)}:1, target for this class ${c.minTwr}:1 or more`);
    if (!r.hover) add('hover', 'Hover throttle', 'fail', 'Too heavy to hover');
    else if (r.hover.extrapolated) add('hover', 'Hover throttle', 'pass', `Below ${r.hover.below} % (lighter than the lowest bench-test point)`);
    else add('hover', 'Hover throttle', r.hover.throttle <= 60 ? 'pass' : r.hover.throttle <= 70 ? 'warn' : 'fail', `About ${r.hover.throttle.toFixed(0)} % on the bench-test scale`);

    const lim = c.frame.mtow_g;
    if (lim || r.auw_g > 2000) add('mtow', 'Frame weight limit', !lim ? 'unknown' : r.auw_g <= lim ? 'pass' : 'fail',
      lim ? `${(r.auw_g / 1000).toFixed(2)} kg, limit ${(lim / 1000).toFixed(1)} kg` : 'No takeoff-weight limit found for this frame');
    const load = c.motor.rec_load_g;
    if (load) { const g = r.auw_g / c.n; add('axis-load', 'Load per motor', g > load[1] ? 'fail' : 'pass', `${(g / 1000).toFixed(2)} kg per motor, maker recommends ${load[0] / 1000}-${load[1] / 1000} kg`); }
    return out;
  }
  // ArduPilot documentation for one line of text, or for one kind of part, on aircraft that can run ArduPilot.
  const WIKI = [
    [/accelerometer/i, 'common-accelerometer-calibration', 'Accelerometer'], [/compass and radio/i, 'common-compass-calibration-in-mission-planner', 'Compass'], [/compass and radio/i, 'common-radio-control-calibration', 'Radio'],
    [/set the frame to/i, 'frame-type-configuration', 'Frame type', 'copter'], [/initial parameter setup/i, 'setting-up-for-tuning', 'First tuning values', 'copter'], [/motor test/i, 'connect-escs-and-motors', 'Motor order', 'copter'],
    [/dronecan esc/i, 'common-hobbywing-dronecan-esc', 'Hobbywing DroneCAN ESC'], [/battery failsafe/i, 'failsafe-battery', 'Battery failsafe', 'copter'], [/radio-loss failsafe/i, 'radio-failsafe', 'Radio failsafe', 'copter'], [/failsafe/i, 'apms-failsafe-function', 'Failsafe', 'plane'],
    [/gps rescue or rtl/i, 'rtl-mode', 'Return to launch', 'copter'], [/vibration/i, 'common-measuring-vibration', 'Vibration'], [/autotune/i, 'autotune', 'AutoTune', 'copter'], [/autotune/i, 'automatic-tuning-with-autotune', 'AutoTune', 'plane'],
    [/every calibration/i, 'arduplane-setup', 'First-time setup', 'plane'], [/fbwa/i, 'fbwa-mode', 'FBWA mode', 'plane'], [/tilt servo/i, 'guide-tilt-rotor', 'Tilt-rotor setup', 'plane'], [/first transition/i, 'quadplane-flight-modes', 'QuadPlane flight modes', 'plane']];
  const WIKI_PART = { motor: ['connect-escs-and-motors', 'Connect ESCs and motors', 'copter'], tiltmotor: ['guide-tilt-rotor', 'Tilt-rotor setup', 'plane'], esc: ['connect-escs-and-motors', 'Connect ESCs and motors', 'copter'], fc: ['common-autopilots', 'Choosing an autopilot'], gps: ['common-positioning-landing-page', 'GPS and compass'], receiver: ['common-rc-systems', 'Radio control systems'], battery: ['common-powermodule-landingpage', 'Battery monitors'], tank: ['common-sprayer', 'Crop sprayer'] };
  const vehicle = (b) => !/ardupilot/i.test(b.firmware) ? null : b.plane ? 'plane' : 'copter', wiki = (v, p) => `https://ardupilot.org/${v}/docs/${p}.html`;
  const docs = (b, text) => { const v = vehicle(b); return v ? WIKI.filter((w) => w[0].test(text) && (!w[3] || w[3] === v)).map((w) => ({ name: w[2], url: wiki(v, w[1]) })) : []; };
  const partDoc = (b, kind, part) => { const v = vehicle(b); if (!v) return null; if (part && part.ardupilot) return { name: part.name, url: part.ardupilot }; const w = WIKI_PART[kind]; return w && (!w[2] || w[2] === v) ? { name: w[1], url: wiki(v, w[0]) } : null; };
  return { docs, partDoc, benchCells, airRatio, atThrust, neighbourSpacing, resolve, analyse, weightLines, CELL_V, USABLE };
});
