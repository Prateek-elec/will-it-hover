// How-to-choose guide: the sums behind it (also used by the tests) and the live tools on guide.html.
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./core.js')); else root.AtlasGuide = f(root.Atlas); })(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';
  // Blade-tip speed in m/s at full throttle. These bands match the motors in our data; see the tests.
  const STYLE = { calm: { name: 'Long, steady flight', tip: [110, 150], twr: 2 }, mixed: { name: 'A bit of both', tip: [150, 200], twr: 4 }, quick: { name: 'Fast and sharp', tip: [195, 235], twr: 7 } };
  const LOADED = .75; // a loaded motor reaches roughly this share of KV x volts
  const tipSpeed = (kv, cells, inch) => kv * cells * 3.7 * LOADED * Math.PI * inch * .0254 / 60;
  const kvFor = (tip, cells, inch) => tip / tipSpeed(1, cells, inch);
  const kvRange = (style, cells, inch) => STYLE[style].tip.map((t) => Math.round(kvFor(t, cells, inch) / 10) * 10);
  // Motors in our data that lift this aircraft with this pack and a propeller no larger than asked for.
  function pick(db, o) {
    const need = o.grams * o.twr / o.motors, out = [];
    for (const m of db.motors) for (const p of m.props) {
      if (p.diameter_in > o.inch * 1.05 || p.diameter_in < o.inch * .8 || o.cells < m.cells[0] || o.cells > m.cells[1]) continue;
      // Bench thrust belongs to the voltage it was measured at. Full thrust follows voltage squared, counted at 3.7 V per cell or less.
      const bench = A.benchCells(p.table), k = (o.cells / bench) ** 2, max = Math.max(...p.table.map((r) => r[1])) * k * A.fair(p.table), g = o.grams / o.motors, h = g <= max ? A.atThrust(p.table, g) : null; if (!h) continue; out.push({ m, p, max, bench, amps: Math.max(...p.table.map((r) => r[2])) * k, scaled: bench !== o.cells, ok: max >= need, gw: g / h.power, est: h.extrapolated });
    }
    // Rank by the watts each motor needs once it also carries its own extra weight.
    const light = Math.min(...out.map((q) => q.m.weight_g)); for (const q of out) { const g = o.grams / o.motors, h = A.atThrust(q.p.table, g + q.m.weight_g - light); q.rank = h ? g / h.power : 0; }
    return { need, list: out.sort((a, b) => b.ok - a.ok || b.rank - a.rank) };
  }
  const pack = (o) => { const amps = o.mah / 1000 * o.c; return { amps, needC: o.need / (o.mah / 1000), use: o.need / amps, seconds: o.mah / 1000 * .8 / o.need * 3600, charge: o.mah / 1000, wh: o.mah / 1000 * o.cells * 3.7 }; };
  const api = { STYLE, tipSpeed, kvRange, pick, pack };
  if (typeof document === 'undefined' || !document.querySelector('#guide')) return api;

  const { db, builds } = window.ATLAS_DATA, D = window.AtlasDraw, $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), n0 = (v) => Math.round(v).toLocaleString('en-US'), kg = (g) => g < 1000 ? Math.round(g) + ' g' : (g / 1000).toFixed(g < 10000 ? 2 : 1) + ' kg';
  const on = (box, f) => { const run = () => { const v = {}; box.querySelectorAll('input,select').forEach((e) => { if (e.type !== 'radio' || e.checked) v[e.name] = e.type === 'radio' || e.tagName === 'SELECT' ? e.value : +e.value; }); f(v); }; box.addEventListener('input', run); run(); };

  // --- read a motor's name: stator drawn to scale ---
  let spin = 0, rpm = 0; const NS = 12, NP = 14, arc = (r, a, b) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(b)).toFixed(1)} ${(r * Math.sin(b)).toFixed(1)}`;
  on($('#name'), (v) => {
    const k = 4.3, R = v.d / 2 * k, H = v.h * k, o = R + 15, slots = Array.from({ length: NS }, (_, i) => { const a = i / NS * 6.2832, w = .17; return `<g class="ph${i % 3}"><path d="M${arc(R * .95, a - w, a + w)}L${arc(R * .45, a + w * .7, a - w * .7).replace('0 0 1', '0 0 0')}Z"/></g>`; }).join(''), mags = Array.from({ length: NP }, (_, i) => { const a = i / NP * 6.2832, w = .19; return `<path class="mg${i % 2}" d="M${arc(R + 9, a - w, a + w)}L${arc(R + 3, a + w, a - w).replace('0 0 1', '0 0 0')}Z"/>`; }).join('');
    const vol = (d, h) => d * d * h, rel = vol(v.d, v.h) / vol(22, 7), V = v.s * 3.7; rpm = v.kv * V;
    $('#name-pic').innerHTML = `<g transform="translate(190 165)"><circle r="${o}" class="bell"/><g id="rot">${mags}<circle r="${o - 1}" class="rim"/><path class="dot" d="M0 ${-o + 1}V${-o - 9}"/></g><circle r="${R}" class="iron"/>${slots}<circle r="${R * .3}" class="hub"/><path class="dim" d="M${-R} ${o + 18}H${R}M${-R} ${o + 12}v12M${R} ${o + 12}v12"/><text y="${o + 40}">${v.d} mm wide</text></g><g transform="translate(490 165)"><rect x="${-o}" y="${-H / 2 - 9}" width="${o * 2}" height="${H + 18}" class="bell"/><rect x="${-R}" y="${-H / 2}" width="${R * 2}" height="${H}" class="iron"/>${[-2, -1, 0, 1, 2].map((i) => `<rect class="ph${(i + 3) % 3}s" x="${i * R * .36 - R * .13}" y="${-H / 2 + 2}" width="${R * .26}" height="${H - 4}"/>`).join('')}<rect x="-5" y="${-H / 2 - 32}" width="10" height="24" class="hub"/><path class="dim" d="M${o + 16} ${-H / 2}V${H / 2}M${o + 10} ${-H / 2}h12M${o + 10} ${H / 2}h12"/><text x="${o + 28}" y="5" style="text-anchor:start">${v.h} mm tall</text></g>`;
    $('#name-big').textContent = `${String(v.d).padStart(2, '0')}${String(v.h).padStart(2, '0')} ${v.kv}KV`;
    $('#name-out').innerHTML = `<b>${n0(v.kv)} × ${V.toFixed(1)} V = ${n0(rpm)} rpm</b> with no propeller on a ${v.s}S pack. With a propeller it is slower.<br>This stator has <b>${rel.toFixed(rel < 10 ? 1 : 0)} times</b> the volume of a 2207. More volume means more turning force, so it can swing a ${rel > 1.3 ? 'bigger' : rel < .75 ? 'smaller' : 'similar'} propeller.`;
  });
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { let last = 0, live = false; const pic = $('#name-pic'), go = (t) => { if (!live) return; spin += Math.min(.05, (t - last) / 1000) * rpm / 180; last = t; const g = $('#rot'); if (g) g.setAttribute('transform', `rotate(${(spin % 360).toFixed(1)})`); requestAnimationFrame(go); }; new IntersectionObserver((e) => { const was = live; live = e[0].isIntersecting; if (live && !was) { last = performance.now(); requestAnimationFrame(go); } }).observe(pic); }

  // --- find a motor ---
  on($('#find'), (v) => {
    const grams = Math.round(Math.pow(10, v.w) / 10) * 10, S = STYLE[v.style], cells = +v.cells, motors = +v.motors, k = kvRange(v.style, cells, v.inch), r = pick(db, { grams, motors, cells, inch: v.inch, twr: S.twr });
    $('#find-w').textContent = kg(grams); $('#find [name=w]').setAttribute('aria-valuetext', kg(grams)); $('#find-i').textContent = v.inch + ' in';
    $('#find-out').innerHTML = `<div><b>${kg(r.need)}</b><span>of thrust needed from each motor</span><p>${kg(grams)} × ${S.twr} ÷ ${motors} motors. In hover each one carries only ${kg(grams / motors)}.</p></div><div><b>${n0(k[0])} to ${n0(k[1])} KV</b><span>good starting range</span><p>It puts the blade tips at ${S.tip[0]} to ${S.tip[1]} m/s on ${cells}S with a ${v.inch} inch propeller. A motor outside this range can still be right if its test table shows enough thrust at your voltage.${cells === 6 && v.inch >= 6.5 && v.inch <= 7.5 ? ' For 7 inch on 6S, the motors in our data are 1300 KV. That is normal, even for long flights.' : ''}</p></div>`;
    $('#find-list').innerHTML = r.list.length ? `<table><thead><tr><th>Motor in our data</th><th>Propeller</th><th class="n">Full thrust</th><th class="n">Full current</th><th class="n">Motor weight</th><th class="n">Hover, g per W</th><th>Result</th></tr></thead><tbody>${r.list.slice(0, 5).map((q) => `<tr><td><a href="${esc(q.m.link)}" rel="noopener">${esc(q.m.name)}</a></td><td><a href="${esc(q.p.link)}" rel="noopener">${q.p.diameter_in} in</a></td><td class="n">${kg(q.max)}${q.scaled ? ' †' : ''}</td><td class="n">${q.amps.toFixed(0)} A</td><td class="n">${q.m.weight_g} g</td><td class="n">${q.gw.toFixed(1)}${q.est ? ' *' : ''}</td><td class="${q.ok ? 'pass' : 'warn'}"><b>${q.ok ? 'Strong enough' : 'Too weak for this style'}</b></td></tr>`).join('')}</tbody></table><p class="note">Full thrust is counted at 3.7 V per cell or less, because a real pack sags. The list keeps your takeoff weight the same, so add the weight of the motor and check again. The order already counts the extra weight of heavier motors.</p>${r.list.slice(0, 5).some((q) => q.est) ? '<p class="note">* Hover is below the lowest bench-test point, so this is an estimate.</p>' : ''}${r.list.slice(0, 5).some((q) => q.scaled) ? '<p class="note">† Tested on a different cell count. We scaled the thrust with voltage squared, so treat it as rough.</p>' : ''}` : '<p class="none">No motor in our data fits this mix. Use the two numbers above to search a shop, and ask for a bench-test table before you buy.</p>';
  });

  // --- battery chemistry ---
  const TYPE = [
    { id: 'LiPo', v: [3.5, 3.7, 4.2], what: 'Soft pouch cells that give a lot of current. The normal choice for most drones.', good: 'Racing, freestyle, camera drones, crop sprayers', bad: 'Swells and burns if damaged, over-charged or run flat. Loses life if stored full.' },
    { id: 'LiHV', v: [3.5, 3.8, 4.35], what: 'A LiPo made to be charged a little higher, so it starts stronger and stores slightly more.', good: 'Tiny whoops and racing, where every gram counts', bad: 'Needs a charger with an LiHV mode. Never charge a normal LiPo to 4.35 V.' },
    { id: 'Li-ion', v: [3.2, 3.6, 4.2], what: 'Metal can cells, such as 18650 and 21700. The most energy for the weight, but less current.', good: 'Long-range wings, 7 inch cruisers, mapping', bad: 'Voltage drops under hard throttle. Check the amps before you use it on a quad.' },
    { id: 'LiFePO4', v: [2.8, 3.2, 3.65], what: 'Very stable and long-lived, but heavy for the energy it holds.', good: 'Ground stations, field chargers, radios', bad: 'Too heavy for most aircraft. Needs its own charger mode.' }];
  const px = (v) => 120 + (v - 2.6) / 1.9 * 540;
  $('#types-pic').innerHTML = [2.8, 3.2, 3.6, 4, 4.4].map((v) => `<path class="gridl" d="M${px(v)} 14V236"/><text x="${px(v)}" y="258">${v.toFixed(1)} V</text>`).join('') + TYPE.map((t, i) => { const y = 22 + i * 54; return `<g><text class="nm" x="104" y="${y + 23}">${t.id}</text><rect class="rng" x="${px(t.v[0])}" y="${y}" width="${px(t.v[2]) - px(t.v[0])}" height="34" rx="4"/><path class="nom" d="M${px(t.v[1])} ${y - 4}v42"/><text class="in" x="${px(t.v[1]) + 8}" y="${y + 23}" style="text-anchor:start">${t.v[1]} V</text><text class="nm" x="${px(t.v[2]) + 8}" y="${y + 23}" style="text-anchor:start">${t.v[2]} V full</text></g>`; }).join('');
  $('#types-list').innerHTML = TYPE.map((t) => `<div><h3>${t.id}</h3><p>${t.what}</p><p><b>Good for:</b> ${t.good}.</p><p><b>Watch out:</b> ${t.bad}</p></div>`).join('');
  { const L = db.batteries.map((b) => ({ n: b.name, u: b.link, d: b.cells * 3.7 * b.mah / b.weight_g, li: /li-?ion/i.test(b.name + b.id) })).sort((a, b) => b.d - a.d), M = L[0].d; $('#dens').innerHTML = `<tbody>${L.map((q) => `<tr><td><a href="${esc(q.u)}" rel="noopener">${esc(q.n)}</a></td><td>${q.li ? 'Li-ion' : 'LiPo'}</td><td><div class="bar"><i style="width:${(q.d / M * 62).toFixed(1)}%${q.li ? '' : ';--k:#7a848d'}"></i><span>${Math.round(q.d)} Wh/kg</span></div></td></tr>`).join('')}</tbody>`; }

  // --- C rating ---
  const quads = builds.filter((b) => b.kind === 'parts'); $('#c-build').innerHTML = quads.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join(''); const cb = $('#crate');
  const load = (id) => { const r = A.analyse(quads.find((b) => b.id === id), db), q = r.config.battery; cb.querySelector('[name=mah]').value = q.mah; cb.querySelector('[name=c]').value = Math.floor(r.battery_a / (q.mah / 1000) + 1e-6); $('#c-note').textContent = q.cont_a ? `The maker limits this whole pack to ${q.cont_a} A, so we use that and not the ${q.c}C on the label.` : ''; cb.querySelector('[name=need]').value = Math.round(r.max_total_a); cb.querySelector('[name=cells]').value = q.cells; cb.dispatchEvent(new Event('input')); };
  on(cb, (v) => {
    const r = pack({ mah: v.mah, c: v.c, need: v.need, cells: +v.cells }), pc = r.use * 100, s = pc <= 60 ? ['pass', 'Comfortable'] : pc <= 80 ? ['pass', 'Enough for short bursts'] : pc <= 100 ? ['warn', 'Close to the limit'] : ['fail', 'Too much for this pack'];
    $('#o-mah').textContent = n0(v.mah) + ' mAh'; $('#o-c').textContent = v.c + 'C'; $('#o-need').textContent = v.need + ' A';
    $('#c-out').innerHTML = `<p class="sum">${(v.mah / 1000).toFixed(1)} Ah × ${v.c}C = <b>${n0(r.amps)} A</b></p><div class="meter" role="img" aria-label="Full throttle uses ${Math.round(pc)} percent of the limit"><i class="${s[0]}" style="transform:scaleX(${Math.min(1, pc / 130).toFixed(3)})"></i><u></u></div><p class="${s[0]} verdict"><b>${s[1]}.</b></p><p>Full throttle pulls ${v.need} A, which is ${Math.round(pc)} % of what you entered above. A pack this size needs at least ${Math.ceil(r.needC)}C, and about ${Math.ceil(r.needC / .6)}C on the label to be comfortable.</p><p>At full throttle it lasts ${r.seconds < 90 ? Math.round(r.seconds) + ' seconds' : (r.seconds / 60).toFixed(1) + ' minutes'} (80 % of the pack). Charge it at ${r.charge.toFixed(1)} A, which is 1C, unless the maker says otherwise.</p>`;
  });
  $('#c-build').addEventListener('input', (e) => { e.stopPropagation(); load(e.target.value); }); $('#c-build').value = 'freestyle-5'; load('freestyle-5');

  // --- flight controller ---
  const JOB = { hand: ['F405, F722 or AT32', 'with Betaflight', 'Betaflight gives the sharpest feel for freestyle, racing and whoops. Look for a gyro with soft mounts and enough ports for your receiver and video.'], home: ['F405 or H743', 'with INAV, Betaflight or ArduPilot', 'You need a GPS. A barometer makes height more accurate. ArduPilot normally needs a compass too. Betaflight\'s GPS Rescue works without one, and a badly set compass can make it worse. Test return-home close to you, at a safe height, before you trust it.'], mission: ['H743 or a Pixhawk-type board', 'with ArduPilot or PX4', 'These fly planned routes and handle planes, VTOL and sprayers. For heavy or costly aircraft, choose a boxed autopilot with more than one motion sensor, so one failure does not end the flight.'], lab: ['A Pixhawk-type board', 'with PX4 or ArduPilot, plus a small computer', 'The controller keeps the drone stable. A Raspberry Pi or Jetson does the vision and planning, and talks to it over MAVLink or ROS 2.'] };
  on($('#fcpick'), (v) => { const j = JOB[v.job]; $('#fc-out').innerHTML = `<div><b>${j[0]}</b><span>${j[1]}</span><p>${j[2]}</p></div>`; });

  const mini = (b) => { const d = D.dims(b, db), s = Math.max(d.w, d.h) * 1.04; return `<svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}" aria-hidden="true">${D.shape(d)}</svg>`; }; window.AtlasFlight.route(() => mini(builds[2])).build();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  return api;
});
