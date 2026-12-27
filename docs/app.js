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

  const line = D.lineup(builds, db, { interactive: true });
  $('#lineup').innerHTML = `<svg viewBox="0 0 ${line.w} ${line.h}" role="group" aria-label="Aircraft drawn to the same scale">${line.svg}</svg>`;
  $('#picker').innerHTML = builds.map((b) => `<button data-id="${b.id}">${esc(b.name)}</button>`).join('');
  const pick = (id) => { cur = builds.find((b) => b.id === id) || cur; over = { parts: {} }; save(); render(); };
  $('#picker').onclick = (e) => { if (e.target.dataset.id) pick(e.target.dataset.id); };
  $('#lineup').onclick = (e) => { const c = e.target.closest('.craft'); if (c) pick(c.dataset.id); };
  $('#lineup').onkeydown = (e) => { const c = e.target.closest('.craft'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(c.dataset.id); } };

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
    return `<svg class="chart" viewBox="0 0 540 226" role="img" aria-label="Hover time falls from ${Math.round(P[0][1])} minutes with no payload to ${Math.round(P[P.length - 1][1])} minutes at ${kg(P[P.length - 1][0])}">` +
      [0, .5, 1].map((f) => `<line class="ax" x1="44" x2="524" y1="${Y(top * f)}" y2="${Y(top * f)}"/><text x="36" y="${Y(top * f) + 4}" text-anchor="end">${top * f}</text>`).join('') +
      [0, .5, 1].map((f) => `<text x="${X(max * f)}" y="212" text-anchor="${f === 1 ? 'end' : f ? 'middle' : 'start'}">${kg(max * f)}</text>`).join('') +
      `<path class="ln" d="M${P.map((p) => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}"/>${now}</svg>`;
  }

  function render(focus) {
    document.querySelectorAll('.craft').forEach((c) => c.classList.toggle('on', c.dataset.id === cur.id));
    document.querySelectorAll('#picker button').forEach((c) => c.setAttribute('aria-pressed', c.dataset.id === cur.id));
    const b = cur, changed = Object.keys(over.parts).length > 0;
    const pf = changed ? ['Your version', 'You changed parts, so this exact combination is calculated only.'] : proof[b.proof];
    let h = `<div class="head"><div><h2>${esc(b.name)}</h2><p>${esc(b.tagline)}. Level: ${esc(b.level.toLowerCase())}. Firmware: ${esc(b.firmware)}.</p><p class="proof"><b>${esc(pf[0])}.</b> ${esc(pf[1])}</p></div>
      <div class="acts"><button class="act" id="share">Copy link</button><button class="act" id="card">Download spec card</button>${changed || over.payload_g != null ? '<button class="act" id="reset">Reset</button>' : ''}</div></div>`;
    let sources = [];
    if (b.kind === 'parts') {
      const r = A.analyse(b, db, over), c = r.config;
      const sel = (k) => {
        if (k === 'fc' && !c.fc) return '';
        const opts = k === 'prop' ? c.motor.props : db[LISTS[k]], id = k === 'prop' ? c.prop.id : c[k].id;
        return `<div class="field"><label for="s-${k}">${NAMES[k]}</label><select id="s-${k}" data-k="${k}">${opts.map((o) => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>`;
      };
      h += `<div class="nums"><div><b>${kg(r.auw_g)}</b><span>Takeoff weight</span></div><div><b>${mins(r.hover_min)}</b><span>Hover time</span></div><div><b>${r.twr.toFixed(1)}:1</b><span>Thrust-to-weight</span></div><div><b>${r.hover_w ? Math.round(r.hover_w) + ' W' : '-'}</b><span>Power in hover</span></div><div><b>${Math.round(r.max_total_a)} A</b><span>Full-throttle current</span></div></div>
      <div class="grid"><div><h3>Swap any part</h3>${Object.keys(LISTS).map(sel).join('')}
        <div class="field"><label for="pay">Payload</label><div><input type="range" id="pay" min="0" max="${maxPay(b)}" step="${maxPay(b) / 100}" value="${c.payload}"><output for="pay">${kg(c.payload)}</output></div></div>
        <h3 style="margin-top:24px">Hover minutes against payload</h3>${chart(r)}</div>
      <div><h3>Will it work together?</h3><ul class="checks">${r.checks.map((k) => `<li><span class="st ${k.status}">${WORD[k.status]}</span><span>${esc(k.title)}<small>${esc(k.detail)}</small></span></li>`).join('')}</ul></div></div>
      <h3 style="margin-top:32px">Parts and weight</h3><div class="scroll"><table><thead><tr><th>Part</th><th class="n">Qty</th><th class="n">Weight</th></tr></thead><tbody>${r.lines.map((l) => `<tr><td>${esc(l.label)}${l.estimate ? ' <small>(estimated weight)</small>' : ''}</td><td class="n">${l.qty}</td><td class="n">${l.total ? Math.round(l.total) + ' g' : 'included'}</td></tr>`).join('')}</tbody><tfoot><tr><td>Takeoff weight</td><td></td><td class="n">${Math.round(r.auw_g)} g</td></tr></tfoot></table></div>`;
      const used = [c.frame, c.motor, c.esc, c.fc, c.battery].filter(Boolean);
      sources = used.flatMap((p) => p.sources);
      h += `<details><summary>Notes on these parts</summary><ul>${used.filter((p) => p.notes).map((p) => `<li><b>${esc(p.name)}:</b> ${esc(p.notes)}</li>`).join('')}</ul></details>`;
    } else {
      h += `<h3 style="margin-top:22px">${esc(b.kit.name)}</h3><div class="scroll"><table><tbody>${b.kit.facts.map((f) => `<tr><th>${esc(f[0])}</th><td>${esc(f[1])}</td></tr>`).join('')}</tbody></table></div>`;
      if (b.links) h += `<p>${b.links.map((l) => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join(' · ')}</p>`;
      sources = b.kit.sources;
    }
    h += `<div class="text"><div><h3>Why this combination</h3>${list(b.why, 'ul')}</div><div><h3>Setup, in order</h3>${list(b.setup, 'ol')}</div><div><h3>Mistakes to avoid</h3>${list(b.mistakes, 'ul')}</div>
      ${b.wiring ? `<div><h3>Wiring</h3><ul>${b.wiring.map((w) => `<li><b>${esc(w[0])}</b> to <b>${esc(w[1])}</b>: ${esc(w[2])}</li>`).join('')}</ul></div>` : ''}
      <div><h3>Other options</h3><ul>${b.alternatives.map((a) => `<li><b>${esc(a[0])}:</b> ${esc(a[1])}</li>`).join('')}</ul></div></div>
      <details><summary>Sources (${new Set(sources).size})</summary><ul class="src">${srcs([...new Set(sources)])}</ul></details>`;
    $('#build').innerHTML = h;
    document.querySelectorAll('#build select').forEach((s) => s.onchange = () => {
      const k = s.dataset.k; if (cur.parts[k] === s.value) delete over.parts[k]; else over.parts[k] = s.value;
      if (k === 'motor') delete over.parts.prop;
      save(); render('s-' + k);
    });
    const pay = $('#pay'); if (pay) pay.oninput = () => { over.payload_g = Number(pay.value); save(); render('pay'); };
    $('#share').onclick = async () => { save(); try { await navigator.clipboard.writeText(location.href); $('#share').textContent = 'Link copied'; } catch (e) { $('#share').textContent = 'Copy it from the address bar'; } };
    $('#card').onclick = card;
    if ($('#reset')) $('#reset').onclick = () => pick(cur.id);
    if (focus) document.getElementById(focus).focus();
  }

  function card() {
    const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), b = cur, F = 'system-ui,"Segoe UI",sans-serif';
    x.fillStyle = '#0c1b27'; x.fillRect(0, 0, W, H);
    const d = D.dims(b, db), parts = b.kind === 'parts', r = parts && A.analyse(b, db, over);
    const text = (s, px, py, size, col, wt) => { x.fillStyle = col; let z = size; do { x.font = `${wt || 400} ${z}px ${F}`; z--; } while (x.measureText(s).width > 690 && z > 14); x.fillText(s, px, py); };
    text(b.name, 60, 105, 56, '#e6eff5', 750); text(b.tagline, 60, 150, 26, '#9db3c2');
    const rows = parts ? [[kg(r.auw_g), 'takeoff weight'], [mins(r.hover_min), 'hover'], [r.twr.toFixed(1) + ':1', 'thrust-to-weight']] : b.kit.facts.slice(0, 3).map((f) => [f[1], f[0].toLowerCase()]);
    rows.forEach((q, i) => { text(q[0], 60, 235 + i * 82, parts ? 48 : 30, '#ff8a4c', 750); text(q[1], 60, 263 + i * 82, 20, '#9db3c2'); });
    if (parts) [r.config.motor.name + ' + ' + r.config.prop.name, r.config.battery.name, r.config.frame.name].forEach((s, i) => text(s, 60, 478 + i * 30, 22, '#e6eff5'));
    text('Drone Build Atlas · ' + (Object.keys(over.parts).length ? 'Calculated only' : proof[b.proof][0]) + ' · planning figures', 60, 592, 19, '#9db3c2');
    const done = () => { const a = document.createElement('a'); a.download = b.id + '-spec-card.png'; a.href = cv.toDataURL('image/png'); a.click(); };
    if (!d) return done();
    const s = Math.max(d.w, d.h) * 1.06, img = new Image();
    img.onload = () => { x.drawImage(img, 770, 115, 390, 390); done(); }; img.onerror = done;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="780" viewBox="${-s / 2} ${-s / 2} ${s} ${s}"><style>.arm{stroke:#e6eff5}.body,.motor{fill:#e6eff5}.prop{fill:#ff8a4c;fill-opacity:.2;stroke:#ff8a4c;stroke-width:${s / 200}}</style>${D.shape(d)}</svg>`);
  }

  $('#cmp').innerHTML = '<thead><tr><th>Build</th><th class="n">Weight</th><th class="n">Hover time</th><th class="n">Thrust-to-weight</th><th>Level</th><th>Proof</th></tr></thead><tbody>' + builds.map((b) => {
    const r = b.kind === 'parts' && A.analyse(b, db);
    return `<tr><td><a href="#build=${b.id}">${esc(b.name)}</a></td><td class="n">${esc(b.weight_label || 'Not recorded')}</td><td class="n">${r ? mins(r.hover_min) : 'See build'}</td><td class="n">${r ? r.twr.toFixed(1) + ':1' : '-'}</td><td>${esc(b.level)}</td><td>${esc(proof[b.proof][0])}</td></tr>`;
  }).join('') + '</tbody>';
  const v = builds.find((b) => b.published_hover_min), vr = A.analyse(v, db);
  $('#valid').textContent = `Holybro publishes about ${v.published_hover_min} minutes of hover for the X500 V2 with a 5000 mAh pack. We calculate ${vr.hover_min.toFixed(0)}. That is one check, using a similar motor's test data, so send us your measured times.`;
  window.addEventListener('hashchange', () => { if (restore()) { render(); $('#build').scrollIntoView(); } });
  restore(); render();
})();
