(function () {
  const { db, builds, proof } = window.ATLAS_DATA, A = window.Atlas, D = window.AtlasDraw;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kg = (g) => g < 1000 ? Math.round(g / 10) * 10 + ' g' : (g / 1000).toFixed(g < 10000 ? 2 : 1) + ' kg';
  const mins = (m) => m ? '~' + Math.round(m) + ' min' : 'Cannot hover';
  const WORD = { pass: 'OK', warn: 'Caution', fail: 'Problem', unknown: 'Unknown' };
  const LISTS = { frame: 'frames', motor: 'motors', prop: null, esc: 'escs', fc: 'fcs', battery: 'batteries' };
  const NAMES = { frame: 'Frame', motor: 'Motor', prop: 'Propeller', esc: 'ESC', fc: 'Controller', battery: 'Battery' };
  let cur = builds[2], over = { parts: {} };

  const Q = new URLSearchParams(location.search), shot = Q.get('shot');
  let stage = null, exploded = false, flying = false, fleet = false;
  const HUE = { 'whoop-75': '#ffd21f', 'cine-35': '#2fd3c0', 'freestyle-5': '#ff5b22', 'longrange-7': '#68b4ff', 'heavy-10': '#ff86ad', 'dev-500': '#b4e33d', 'endurance-17': '#bda0ff', 'agri-10l': '#4fd06a', 'foam-plane': '#ffb347', 'vtol-1200': '#ff7466' };
  const ICON = { pass: '<path d="M4 12l5 6L20 5"/>', warn: '<path d="M12 3L22 20H2zM12 9v5M12 17v.5"/>', fail: '<path d="M5 5l14 14M19 5L5 19"/>', unknown: '<path d="M8 9a4 4 0 118 0c0 3-4 3-4 6M12 19v.5"/>' };
  const icon = (k) => `<svg class="${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const mini = (b) => { const d = D.dims(b, db) || { w: 1000, h: 1110, plane: true }, s = Math.max(d.w, d.h) * 1.04; return `<svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}" aria-hidden="true">${D.shape(d)}</svg>`; };
  $('#rail').innerHTML = builds.map((b) => `<button data-id="${b.id}" style="--k:${HUE[b.id]}">${mini(b)}<span>${esc(b.short)}</span></button>`).join('');
  const pick = (id) => { cur = builds.find((b) => b.id === id) || cur; const had = Object.keys(over.parts).length; if (had && stage) stage.rebuild(cur, {}); over = { parts: {} }; setFleet(false, true); save(); render(); };
  $('#rail').onclick = (e) => { const t = e.target.closest('button'); if (t) go(t.dataset.id); };
  function go(id) { if (stage && Object.keys(over.parts).length) stage.rebuild(cur, {}); pick(id); if (stage) stage.select(cur.id); }
  function setFleet(on, quiet) { fleet = on; $('#stage').classList.toggle('fleet', on); press('#t-fleet', on); if (stage && !quiet) stage.fleet(on); }
  const press = (s, on) => $(s).setAttribute('aria-pressed', on);
  const setExplode = (on) => { exploded = on; press('#t-explode', on); $('#t-explode').textContent = on ? 'Put together' : 'Take it apart'; if (stage) { stage.explode(on); shift(); } };
  const setFly = (on) => { flying = on; press('#t-fly', on); $('#t-fly').textContent = on ? 'Land' : 'Fly'; if (stage) stage.flight(on); };
  $('#t-explode').onclick = () => { if (fleet) setFleet(false); if (!exploded) setFly(false); setExplode(!exploded); };
  $('#t-fly').onclick = () => { if (fleet) setFleet(false); if (!flying) setExplode(false); setFly(!flying); };
  $('#t-fleet').onclick = () => { setExplode(false); setFly(false); setFleet(!fleet); };
  addEventListener('keydown', (e) => { if (/SELECT|INPUT/.test(e.target.tagName) || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const i = builds.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1); if (builds[i]) go(builds[i].id); });

  // Callouts: labels in a column on the right, ordered by height so lines never cross.
  let tagKey = '';
  function tags() {
    const show = exploded && stage && !fleet && stage.state.explode > .55; $('#tags').style.opacity = $('#leads').style.opacity = show ? 1 : 0; if (!show) return;
    const st = stage.state, L = stage.callouts().sort((a, b) => a.y - b.y), key = L.map((l) => l.name).join('|');
    if (key !== tagKey) { tagKey = key; $('#tags').innerHTML = L.map((l) => `<div class="tag"><b>${esc(l.name)}</b>${esc(l.info || '')}</div>`).join(''); }
    const small = st.w <= 860, h = small ? 26 : 50, top = small ? 200 : 92, bot = st.h - (small ? 290 : 236), gap = Math.min(h + 7, (bot - top) / Math.max(1, L.length - 1)), ys = []; L.forEach((l, i) => { ys[i] = Math.max(l.y, i ? ys[i - 1] + gap : top); }); for (let i = L.length - 1, lim = bot; i >= 0; i--) { ys[i] = Math.min(ys[i], lim); lim = ys[i] - gap; }
    const el = $('#tags').children, edge = el[0] ? el[0].offsetLeft : st.w; let p = '';
    L.forEach((l, i) => { el[i].style.top = ys[i] - h / 2 + 'px'; p += `<path d="M${edge} ${ys[i].toFixed(1)}H${edge - (small ? 8 : 26)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="4"/>`; }); $('#leads').innerHTML = p;
  }
  async function boot() {
    try {
      const m = await import('./scene.js'); await document.fonts.load('800 74px Archivo').catch(() => {});
      stage = m.createStage($('#gl'), { builds, db, onPick: go, still: !!shot });
    } catch (e) { console.warn('3D view unavailable, showing drawings instead.', e); $('#gl').hidden = true; $('#gl').style.display = 'none'; flat(); return; }
    shift(); addEventListener('resize', shift);
    if (Object.keys(over.parts).length) stage.rebuild(cur, over.parts);
    stage.select(cur.id, true);
    if (shot) { document.body.classList.add('shot'); stage.state.shift = [Number(Q.get('sx') || 0), Number(Q.get('sy') || 0)]; stage.resize(); stage.state.spin = false; if (Q.has('yaw')) stage.state.yaw = +Q.get('yaw'); if (Q.has('pitch')) stage.state.pitch = +Q.get('pitch'); if (shot === 'fleet') setFleet(true); if (shot === 'explode') setExplode(true); if (shot === 'fly') setFly(true); for (let i = 0; i < 4; i++) stage.frame(0, .6); tags(); window.STAGE = stage; document.title = 'ready'; return; }
    stage.start(tags);
  }
  function shift() { if (stage && !shot) stage.state.shift = innerWidth > 860 ? [.17, .02] : [exploded ? -.2 : 0, .03]; }
  function flat() { $('#flat').hidden = false; $('#t-explode').hidden = $('#t-fly').hidden = $('#t-fleet').hidden = true; const d = D.dims(cur, db) || { w: 1000, h: 1110, plane: true }, s = Math.max(d.w, d.h) * 1.05; $('#flat').innerHTML = `<svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}">${D.shape(d)}</svg>`; }

  function save() {
    const q = new URLSearchParams({ build: cur.id });
    Object.entries(over.parts).forEach(([k, v]) => q.set(k, v));
    if (over.payload_g != null) q.set('payload', over.payload_g);
    history.replaceState(null, '', '#' + q);
  }
  function restore() {
    const q = new URLSearchParams(location.hash.slice(1)), b = builds.find((x) => x.id === q.get('build'));
    if (!b) return false;
    cur = b; over = { parts: {} };
    if (b.kind !== 'parts') return true;
    for (const k of Object.keys(LISTS)) {
      const v = q.get(k); if (!v || k === 'prop') continue;
      if (b.parts[k] && db[LISTS[k]].some((p) => p.id === v)) over.parts[k] = v;
    }
    const m = db.motors.find((x) => x.id === (over.parts.motor || b.parts.motor)), pr = q.get('prop');
    if (pr && m.props.some((p) => p.id === pr)) over.parts.prop = pr;
    const pay = Number(q.get('payload')); if (q.has('payload') && pay >= 0) over.payload_g = Math.min(pay, maxPay(b));
    return true;
  }
  const maxPay = (b) => b.payload_max_g || (b.order < 5 ? 500 : 2000);
  const list = (a, tag) => `<${tag}>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`;
  const srcs = (u) => u.map((x) => `<li><a href="${esc(x)}" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, ''))}</a></li>`).join('');

  function chart(r) {
    const max = maxPay(cur), P = []; for (let i = 0; i <= 24; i++) { const g = max * i / 24, m = A.analyse(cur, db, { parts: over.parts, payload_g: g }).hover_min; if (m) P.push([g, m]); }
    if (P.length < 2) return '<p>This combination cannot hover.</p>';
    const top = Math.ceil(Math.max(...P.map((p) => p[1])) / 5) * 5, X = (g) => 44 + g / max * 480, Y = (m) => 190 - m / top * 160;
    const now = r.hover_min && r.config.payload <= max ? `<circle class="pt" cx="${X(r.config.payload)}" cy="${Y(r.hover_min)}" r="6"/><text class="now" x="${Math.min(X(r.config.payload) + 10, 440)}" y="${Y(r.hover_min) - 10}">${Math.round(r.hover_min)} min at ${kg(r.config.payload)}</text>` : '';
    const path = P.map((p) => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L');
    return `<svg class="chart" data-max="${max}" data-top="${top}" viewBox="0 0 540 226" role="img" aria-label="Hover time falls from ${Math.round(P[0][1])} minutes with no payload to ${Math.round(P[P.length - 1][1])} minutes at ${kg(P[P.length - 1][0])}">` +
      [0, .5, 1].map((f) => `<line class="ax" x1="44" x2="524" y1="${Y(top * f)}" y2="${Y(top * f)}"/><text x="36" y="${Y(top * f) + 4}" text-anchor="end">${top * f}</text>`).join('') +
      [0, .5, 1].map((f) => `<text x="${X(max * f)}" y="212" text-anchor="${f === 1 ? 'end' : f ? 'middle' : 'start'}">${kg(max * f)}</text>`).join('') +
      `<path class="ar" d="M44 190L${path}L${X(P[P.length - 1][0])} 190Z"/><path class="ln" d="M${path}"/><line class="cross" y1="30" y2="190"/><text class="tip" y="24"></text>${now}</svg>`;
  }
  function hoverChart(svg) {
    svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), x = Math.max(44, Math.min(524, (e.clientX - r.left) / r.width * 540)), g = (x - 44) / 480 * svg.dataset.max, m = A.analyse(cur, db, { parts: over.parts, payload_g: g }).hover_min, l = svg.querySelector('.cross'), t = svg.querySelector('.tip'); l.setAttribute('x1', x); l.setAttribute('x2', x); t.setAttribute('x', x > 380 ? x - 8 : x + 8); t.setAttribute('text-anchor', x > 380 ? 'end' : 'start'); t.textContent = `${kg(g)}: ${m ? m.toFixed(1) + ' min' : 'cannot hover'}`; };
  }

  function render(focus) {
    document.querySelectorAll('#rail button').forEach((c) => { const on = c.dataset.id === cur.id; c.setAttribute('aria-pressed', on); if (on && !focus) { const R = $('#rail'); R.scrollTo({ left: c.offsetLeft - R.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' }); } });
    const b = cur, changed = Object.keys(over.parts).length > 0, R0 = b.kind === 'parts' && A.analyse(b, db, over);
    document.documentElement.style.setProperty('--c', HUE[b.id]); $('meta[name=theme-color]').content = HUE[b.id]; if (!stage && !$('#flat').hidden) flat();
    const pf = changed ? ['Your version', 'You changed parts, so this exact combination is calculated only.'] : proof[b.proof];
    const nums = R0 ? [[kg(R0.auw_g), 'ready to fly'], [mins(R0.hover_min), 'hover'], [R0.twr.toFixed(1) + ':1', 'thrust-to-weight']] : (b.headline || []);
    const T = $('#title'), html = `<h1>${esc(b.name)}</h1><p>${esc(b.tagline)}.</p><ul class="big">${nums.map((n) => `<li><b>${esc(n[0])}</b><span>${esc(n[1])}</span></li>`).join('')}</ul><div class="proof">${esc(pf[0])}</div>`;
    if (T.dataset.id !== b.id) { T.dataset.id = b.id; T.classList.remove('in'); void T.offsetWidth; T.classList.add('in'); } if (T.innerHTML !== html) T.innerHTML = html;
    let h = `<div class="head"><div><h2>Make it yours</h2><p>${esc(b.name)}. Level: ${esc(b.level.toLowerCase())}. Firmware: ${esc(b.firmware)}. ${esc(pf[1])}</p></div>
      <div class="acts"><button class="act" id="share">Copy link</button><button class="act" id="card">Download spec card</button>${changed || over.payload_g != null ? '<button class="act" id="reset">Reset</button>' : ''}</div></div>`;
    let sources = [];
    if (b.kind === 'parts') {
      const r = A.analyse(b, db, over), c = r.config;
      const sel = (k) => {
        if (k === 'fc' && !c.fc) return '';
        const opts = k === 'prop' ? c.motor.props : db[LISTS[k]], id = k === 'prop' ? c.prop.id : c[k].id;
        return `<div class="field"><label for="s-${k}">${NAMES[k]}</label><select id="s-${k}" data-k="${k}">${opts.map((o) => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>`;
      };
      const heavy = Math.max(...r.lines.map((l) => l.total));
      h += `<div class="grid"><div><h3>Swap any part</h3>${Object.keys(LISTS).map(sel).join('')}
        <div class="field"><label for="pay">Payload</label><div><input type="range" id="pay" min="0" max="${maxPay(b)}" step="${maxPay(b) / 100}" value="${c.payload}"><output for="pay">${kg(c.payload)}</output></div></div>
        <h3 style="margin-top:36px">Hover minutes against payload</h3>${chart(r)}</div>
      <div><h3>Will it work together?</h3><ul class="checks">${r.checks.map((k) => `<li>${icon(k.status)}<span class="st ${k.status}">${WORD[k.status]}</span><span>${esc(k.title)}<small>${esc(k.detail)}</small></span></li>`).join('')}</ul></div></div>
      <div class="block"><h2>Where the weight goes</h2><div class="scroll"><table><thead><tr><th>Part</th><th class="n">Qty</th><th>Weight</th></tr></thead><tbody>${r.lines.map((l) => `<tr><td>${esc(l.label)}${l.estimate ? ' <small>(estimated)</small>' : ''}</td><td class="n">${l.qty}</td><td><div class="bar"><i style="width:${(l.total / heavy * 62).toFixed(1)}%"></i><span>${l.total ? Math.round(l.total) + ' g' : 'included'}</span></div></td></tr>`).join('')}</tbody><tfoot><tr><td>Takeoff weight</td><td></td><td>${Math.round(r.auw_g)} g</td></tr></tfoot></table></div></div>
      <div class="block"><h2>How it connects</h2><p class="key"><span><i class="p"></i>Main power</span><span><i></i>Signal and low power</span></p><div class="scroll">${D.wiring(b.wiring)}</div><details><summary>Every connection as a list</summary><ul>${b.wiring.map((w) => `<li><b>${esc(w[0])}</b> to <b>${esc(w[1])}</b>: ${esc(w[2])}</li>`).join('')}</ul></details></div>`;
      const used = [c.frame, c.motor, c.esc, c.fc, c.battery].filter(Boolean);
      sources = used.flatMap((p) => p.sources);
      h += `<details><summary>Notes on these parts</summary><ul>${used.filter((p) => p.notes).map((p) => `<li><b>${esc(p.name)}:</b> ${esc(p.notes)}</li>`).join('')}</ul></details>`;
    } else {
      h += `<h3 style="margin-top:22px">${esc(b.kit.name)}</h3><div class="scroll"><table><tbody>${b.kit.facts.map((f) => `<tr><th>${esc(f[0])}</th><td>${esc(f[1])}</td></tr>`).join('')}</tbody></table></div>`;
      if (b.links) h += `<p>${b.links.map((l) => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join(' · ')}</p>`;
      sources = b.kit.sources;
    }
    h += `<div class="block"><h2>Build it in this order</h2><ol class="steps">${b.setup.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div class="block duo"><div><h3>Why this combination</h3>${list(b.why, 'ul')}</div><div><h3>Mistakes to avoid</h3>${list(b.mistakes, 'ul')}</div><div><h3>Other options</h3><ul>${b.alternatives.map((a) => `<li><b>${esc(a[0])}:</b> ${esc(a[1])}</li>`).join('')}</ul></div></div>
      <details><summary>Sources (${new Set(sources).size})</summary><ul class="src-list">${srcs([...new Set(sources)])}</ul></details>`;
    $('#build').innerHTML = h;
    document.querySelectorAll('#build select').forEach((s) => s.onchange = () => {
      const k = s.dataset.k; if (cur.parts[k] === s.value) delete over.parts[k]; else over.parts[k] = s.value;
      if (k === 'motor') delete over.parts.prop;
      if (stage) { stage.rebuild(cur, over.parts); if (fleet) setFleet(false); }
      save(); render('s-' + k);
    });
    const pay = $('#pay'); if (pay) pay.oninput = () => { over.payload_g = Number(pay.value); save(); render('pay'); };
    $('#share').onclick = async () => { save(); try { await navigator.clipboard.writeText(location.href); $('#share').textContent = 'Link copied'; } catch (e) { $('#share').textContent = 'Copy it from the address bar'; } };
    $('#card').onclick = card;
    if ($('#reset')) $('#reset').onclick = () => { pick(cur.id); if (stage) stage.rebuild(cur, {}); };
    const ch = $('.chart'); if (ch) hoverChart(ch);
    if (focus) document.getElementById(focus).focus();
  }

  function card() {
    const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), b = cur, F = 'system-ui,"Segoe UI",sans-serif';
    x.fillStyle = HUE[b.id]; x.fillRect(0, 0, W, H);
    const d = D.dims(b, db), parts = b.kind === 'parts', r = parts && A.analyse(b, db, over);
    const text = (s, px, py, size, col, wt) => { x.fillStyle = col; let z = size; do { x.font = `${wt || 400} ${z}px Archivo,${F}`; z--; } while (x.measureText(s).width > 690 && z > 14); x.fillText(s, px, py); };
    const K = '#101215'; x.font = `900 84px Archivo,${F}`; x.fillStyle = K; const words = b.name.split(' '), lines = ['']; words.forEach((q) => { const t = (lines[lines.length - 1] + ' ' + q).trim(); if (x.measureText(t).width > 560 && lines[lines.length - 1]) lines.push(q); else lines[lines.length - 1] = t; }); lines.slice(0, 2).forEach((l, i) => text(l, 56, 118 + i * 80, 84, K, 900));
    const y0 = 128 + Math.min(2, lines.length) * 80 - 40; text(b.tagline, 60, y0, 25, K, 550);
    const rows = parts ? [[kg(r.auw_g), 'ready to fly'], [mins(r.hover_min), 'hover'], [r.twr.toFixed(1) + ':1', 'thrust-to-weight']] : (b.headline || []);
    rows.forEach((q, i) => { text(q[0], 60 + i * 182, y0 + 86, 40, K, 850); text(q[1], 60 + i * 182, y0 + 114, 19, K, 550); });
    x.fillStyle = K; x.fillRect(0, 492, W, 138);
    if (parts) [r.config.motor.name + ' + ' + r.config.prop.name, r.config.battery.name + ', ' + r.config.frame.name].forEach((s, i) => text(s, 60, 536 + i * 30, 22, '#fff', 600));
    text('Drone Build Atlas · ' + (Object.keys(over.parts).length ? 'Calculated only' : proof[b.proof][0]) + ' · planning figures', 60, parts ? 604 : 566, 18, '#b9c0c7');
    const done = () => { const a = document.createElement('a'); a.download = b.id + '-spec-card.png'; a.href = cv.toDataURL('image/png'); a.click(); };
    if (stage) { setFleet(false); stage.frame(performance.now(), 0); const c = $('#gl'), cw = c.width, chh = c.height, wide = innerWidth > 860, sw = wide ? cw * .56 : cw, sh = Math.min(chh * .8, sw * 492 / 590), sx = wide ? cw * .44 : 0, sy = Math.max(0, chh * .5 - sh / 2 + chh * .02); x.save(); x.beginPath(); x.rect(600, 0, 600, 492); x.clip(); x.drawImage(c, sx, sy, sw, sh, 600, 0, 600, 492); x.restore(); return done(); }
    if (!d) return done();
    const s = Math.max(d.w, d.h) * 1.06, img = new Image();
    img.onload = () => { x.drawImage(img, 770, 115, 390, 390); done(); }; img.onerror = done;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="780" viewBox="${-s / 2} ${-s / 2} ${s} ${s}"><style>.arm{stroke:#e6eff5}.body,.motor{fill:#e6eff5}.prop{fill:#ff8a4c;fill-opacity:.2;stroke:#ff8a4c;stroke-width:${s / 200}}</style>${D.shape(d)}</svg>`);
  }

  const best = Math.max(...builds.map((b) => b.kind === 'parts' ? A.analyse(b, db).hover_min : 0));
  $('#cmp').innerHTML = '<thead><tr><th>Build</th><th>Hover time</th><th class="n">Weight</th><th class="n">Thrust-to-weight</th><th>Level</th><th>Proof</th></tr></thead><tbody>' + builds.map((b) => {
    const r = b.kind === 'parts' && A.analyse(b, db);
    return `<tr data-id="${b.id}"><td><a href="#build=${b.id}">${esc(b.name)}</a></td><td>${r ? `<div class="bar" style="--k:#c9d0d6"><i style="width:${(r.hover_min / best * 70).toFixed(1)}%"></i><span>${Math.round(r.hover_min)} min</span></div>` : 'See build'}</td><td class="n">${esc(b.weight_label || 'Not recorded')}</td><td class="n">${r ? r.twr.toFixed(1) + ':1' : '-'}</td><td>${esc(b.level)}</td><td>${esc(proof[b.proof][0])}</td></tr>`;
  }).join('') + '</tbody>';
  $('#cmp').onclick = (e) => { const t = e.target.closest('tr[data-id]'); if (t) { e.preventDefault(); go(t.dataset.id); scrollTo({ top: 0 }); } };
  const v = builds.find((b) => b.published_hover_min), vr = A.analyse(v, db);
  $('#valid').textContent = `Holybro publishes about ${v.published_hover_min} minutes of hover for the X500 V2 with a 5000 mAh pack. We calculate ${vr.hover_min.toFixed(0)}. That is one check, using a similar motor's test data, so send us your measured times.`;
  window.addEventListener('hashchange', () => { if (restore()) { render(); if (stage) { stage.rebuild(cur, over.parts); stage.select(cur.id); } scrollTo({ top: 0 }); } });
  if (Q.get('id')) cur = builds.find((b) => b.id === Q.get('id')) || cur;
  restore(); render(); boot();
})();
