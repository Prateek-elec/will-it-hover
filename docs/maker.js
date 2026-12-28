// Build your own: one question at a time, with the best part for this visitor's job on top.
window.AtlasMaker = function (o) {
  'use strict';
  const T = window.AtlasLessons, { A, P, X, db, builds, HUE, esc, kg, mins, icon, mini } = o, $ = (s) => document.querySelector(s), panel = $('#maker'), side = $('#mk');
  const ASK = { frame: 'Pick a frame', motor: 'Pick motors and propellers', battery: 'Pick a battery', esc: 'Pick an ESC', fc: 'Pick a flight controller' }, SHORT = { frame: 'Frame', motor: 'Motor', battery: 'Battery', esc: 'ESC', fc: 'Controller' };
  const SAY = { pass: 'OK', warn: 'Caution', fail: 'Problem', unknown: 'Unknown' };
  const LOADS = [0, 100, 200, 300, 500, 750, 1000, 1500, 2000, 4000, 6000, 8000, 10000, 12000], WANT = [['balanced', 'A good balance'], ['time', 'Longest flight'], ['thrust', 'Most power'], ['light', 'Lightest']];
  let live = false, step = 'job', job = null, b = null, picks = {}, goal = {}, best = null, back = null;
  const steps = () => { const e = best && db.escs.find((q) => q.id === best.parts.esc); return P.STEPS.filter((s) => s !== 'fc' || (picks.esc ? P.needsFc(b, db.escs.find((q) => q.id === picks.esc)) : e && P.needsFc(b, e))); };
  const solid = () => { const S = []; for (const k of steps()) if (picks[k]) S.push(k, ...(k === 'motor' ? ['prop'] : [])); return S; };
  const complete = () => steps().every((k) => picks[k]);
  function show(pop) {
    best = P.complete(A, b, db, builds, picks, goal); if (!best) return; const all = complete() && step === 'done';
    o.use(best.parts, goal.payload_g, all ? ['frame', 'motor', 'prop', 'battery', 'esc', 'fc', 'gps', 'gear', 'camera', 'antenna', 'receiver', 'payload', 'tank'] : solid(), pop);
  }
  function numbers() { const r = best.r, p = complete(); return `<ul class="big"><li><b>${mins(r)}</b><span>hover</span></li><li><b>${kg(r.auw_g)}</b><span>ready to fly</span></li><li><b>${r.twr.toFixed(1)}:1</b><span>thrust-to-weight</span></li></ul>${p ? '' : '<p>If you take the best parts from here</p>'}`; }
  const left = (h, more) => { side.innerHTML = `<div class="h">${h}</div>${more || ''}`; };

  function head() {
    const L = steps(), at = L.indexOf(step);
    return `<div class="ph"><button data-a="${step === 'job' ? 'close' : 'back'}">${step === 'job' ? 'Close' : 'Back'}</button>${step === 'job' ? '' : '<button data-a="close">Close</button>'}</div>${b && step !== 'job' && step !== 'goal' ? `<ol class="way">${L.map((k, i) => `<li><button data-s="${k}" class="${picks[k] ? 'got' : ''}" ${k === step ? 'aria-current="step"' : ''} ${picks[k] || i <= at || step === 'done' ? '' : 'disabled'}>${SHORT[k]}</button></li>`).join('')}</ol>` : ''}`;
  }
  function draw() {
    let h = head(); panel.style.setProperty('--k', b ? HUE[b.id] : '');
    if (step === 'job') { left('Build <br>your own'); h += `<h2>What will it do?</h2><div class="jobs">${P.JOBS.map((j) => `<button data-j="${j.id}" style="--k:${HUE[j.base]}">${mini(builds.find((q) => q.id === j.base))}<b>${esc(j.name)}</b><span>${esc(j.text)}</span></button>`).join('')}</div><p class="lead"><b>Never flown before?</b> Practise 5 to 10 hours in a simulator, then start with a small ready-made drone. </p><button class="act" data-a="first">See the 75 mm whoop</button>`; }
    else if (step === 'goal') {
      left(esc(job.name)); const max = P.maxPayload(b);
      h += `<h2>What matters to you?</h2><label class="q">Extra weight to carry <output id="q-l"></output><input type="range" id="m-load" min="0" max="${LOADS.filter((q) => q <= max).length - 1}" value="${LOADS.indexOf(goal.payload_g)}"></label><label class="q">Hover for at least <output id="q-m"></output><input type="range" id="m-min" min="3" max="45" value="${goal.minutes}"></label>
        <fieldset><legend>Put first</legend>${WANT.map((w) => `<label><input type="radio" name="want" value="${w[0]}"${goal.want === w[0] ? ' checked' : ''}><span>${w[1]}</span></label>`).join('')}</fieldset><button class="act next" data-a="start">Choose the parts</button><button class="act alt next" data-a="auto">Pick the best of everything for me</button>`;
    } else if (step === 'done') {
      const D = P.days(A, b, db, best.parts, goal), W = P.swap(A, b, db, builds, best.parts, goal), r = best.r, bad = r.checks.filter((c) => c.status !== 'pass'), show = r.checks.filter((c) => c.status !== 'pass' || c.note), met = r.hover_min_low >= goal.minutes, stock = Object.values(r.config).filter((p) => p && p.stock); left('Your drone <br>is ready', numbers());
      h += `<h2>${r.verdict === 'fail' ? 'Something needs fixing' : bad.some((c) => c.status === 'warn') ? 'It works, with a caution' : bad.length ? 'It fits, with something to confirm' : 'Your parts work together'}</h2><p class="lead">${met ? `It should hover about ${mins(r, true)} minutes. You asked for ${goal.minutes}. ${mins(r, true).includes('to') ? 'It is a range because these motors were not tested at such a light load.' : 'This is a calculation and can be off by 15 % or more.'} Hard flying can halve it, so <a href="guide.html#test">test it before you trust it</a>.` : `It should hover about ${r.hover_min ? mins(r, true) : 0} minutes. You asked for ${goal.minutes}, so ${r.hover_min >= goal.minutes ? 'it may fall short' : 'that is not enough'}. Go back and try another battery, or carry less.`}</p>
        <h3>Will it hover?</h3><ul class="days">${D.map((d) => `<li class="${d.status}">${icon(d.status)}<span><span class="vh">${SAY[d.status]}. </span>${d.name}<small>${d.text}</small></span><b>${d.min && d.status !== 'fail' ? mins({ hover_min: d.min, hover_min_low: d.low }, true).replace(' to ', '–') + ' min' : d.over ? d.over : d.min ? 'Too weak' : 'No'}</b></li>`).join('')}</ul><p class="note">Worked out from the thrust tables, not flown. Caution means it lifts, but with little thrust to spare or under 3 minutes. Too weak means it may lift off, but has too little thrust left to control safely. Too much current means the battery or its plug cannot safely give it. No means it cannot lift itself.</p>
        <h3>Do the calculation yourself</h3><p class="note">This is the whole calculation for your drone, in order. You can use it for any drone, also without this site.</p>${T.html(T.chain(A, r), esc, true)}
        ${W ? `<div class="swap1"><p><b>The swap that helps most</b>${esc(W.name)} adds about ${Math.round(W.gain)} min of hover. Weight goes from ${kg(W.from.auw_g)} to ${kg(W.to.auw_g)}, thrust-to-weight from ${W.from.twr.toFixed(1)}:1 to ${W.to.twr.toFixed(1)}:1.</p><button class="act" data-w="${W.kind}|${esc(W.id)}">Swap it in</button></div>` : '<p class="note">No single swap in our data adds a minute without causing a new problem.</p>'}
        <h3>Your parts</h3><table>${steps().map((k) => { const c = r.config, i = c[k]; return `<tr><th>${SHORT[k]}</th><td>${i.link ? `<a href="${esc(i.link)}" rel="noopener">${esc(i.name)}</a>` : esc(i.name)}${k === 'motor' ? ` × ${c.n}, with ${esc(c.prop.name)}` : ''}</td></tr>`; }).join('')}</table>
        ${stock.length ? `<h3>Hard to find</h3><ul class="checks">${stock.map((p) => `<li>${icon('unknown')}<span>${esc(p.name)}<small>${esc(p.stock)} Compare a few shops before you order the rest.</small></span></li>`).join('')}</ul>` : ''}${show.length ? `<h3>Check before you buy</h3><ul class="checks">${show.map((k) => `<li>${icon(k.status)}<span><span class="vh">${SAY[k.status]}. </span>${esc(k.title)}<small>${esc(k.detail)}</small></span></li>`).join('')}</ul>` : '<p>Every check is OK.</p>'}
        ${o.stage() ? '<label class="nm">Name your drone<input id="m-name" maxlength="22" autocomplete="off" placeholder="Night Heron"></label><button class="act next" data-a="pic">Share a picture of it</button>' : ''}<button class="act alt next" data-a="shop">Open the shopping list</button><button class="act alt next" data-a="steps">See how to build it</button><button class="act alt next" data-a="fly">Fly it</button><button class="act alt next" data-a="copy">Copy a link to this drone</button>`;
    } else {
      const L = P.suggest(A, b, db, builds, picks, goal, step), ok = L.filter((q) => !q.blocked), no = L.filter((q) => q.blocked), E = X[step];
      const spec = (q) => { const i = q.item; return { frame: () => `${i.wheelbase_mm} mm, ${i.weight_g} g${i.ducted ? ', with propeller guards' : ''}`, motor: () => `${i.kv} KV, ${i.weight_g} g each, with ${q.prop.name}`, battery: () => `${i.cells}S, ${i.mah} mAh, ${i.weight_g} g`, esc: () => `${i.cont_a} A per motor${i.includes_fc ? ', flight controller included' : ''}`, fc: () => (i.firmware || []).join(', ') }[step](); };
      const opt = (q, i) => { const w = q.r.checks.filter((c) => c.status === 'warn'); return `<div class="opt${i ? '' : ' best'}${picks[step] && (step === 'motor' ? picks.motor + '|' + picks.prop : picks[step]) === q.id ? ' now' : ''}"><button data-o="${esc(q.id)}">${i ? '' : '<em>Best for your job</em>'}<b>${esc(q.name)}</b><span>${esc(spec(q))}</span><span class="nums"><i>${q.r.hover_min ? mins(q.r, true).replace(' to ', '–') : 0} min</i><i>${kg(q.r.auw_g)}</i><i>${q.r.twr.toFixed(1)}:1</i></span>${(q.tags || []).map((t) => `<u>${t}</u>`).join('')}${q.item.stock ? `<small>${esc(q.item.stock)}</small>` : ''}${w.length ? `<small>Caution: ${esc(w.map((c) => c.title.toLowerCase().replace(/esc/g, 'ESC')).join(', '))}</small>` : ''}</button>${q.item.link ? `<a href="${esc(q.item.link)}" rel="noopener">Product page</a>` : ''}</div>`; };
      left(ASK[step].replace('Pick ', 'Pick <br>'), numbers());
      h += `<h2>${ASK[step]}</h2><details class="tell"><summary>What is ${step === 'esc' ? 'an ESC' : 'a ' + E.name.toLowerCase()}, and how do I choose?</summary><p>${esc(E.what)}</p><ul>${E.choose.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>
        ${ok.length ? `<p class="note">The numbers show the finished drone with this part and the best matches for the rest.</p>${opt(ok[0], 0)}<h3>Do the calculation yourself</h3><p class="note">Worked out with ${esc(best.r.config[step] ? best.r.config[step].name : E.name)} and your other parts. Open each one and follow it with a calculator.</p>${T.html(T.lessons(A, best.r)[step], esc, true)}${ok.length > 1 ? '<h3>Other choices</h3>' : ''}${ok.slice(1).map((q, i) => opt(q, i + 1)).join('')}` : '<p class="lead">Nothing in our data fits the parts you picked. Go back and change one.</p>'}
        ${no.length ? `<details class="noway"><summary>${no.length} that will not work here</summary><ul>${no.map((q) => `<li><b>${esc(q.name)}</b><small>${esc(q.blocked)}</small></li>`).join('')}</ul></details>` : ''}`;
    }
    url = location.href; panel.innerHTML = h; panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); panel.scrollTop = 0; if (step === 'goal') read(); panel.focus({ preventScroll: true });
  }
  function read() { goal.payload_g = LOADS[$('#m-load').value]; goal.minutes = +$('#m-min').value; goal.want = panel.querySelector('[name=want]:checked').value; $('#q-l').textContent = goal.payload_g ? kg(goal.payload_g) : 'nothing'; $('#q-m').textContent = goal.minutes + ' min'; $('#m-load').setAttribute('aria-valuetext', $('#q-l').textContent); }
  function choose(k, id) {
    const old = picks; picks = P.put(picks, k, id); // a later pick that no longer fits is dropped, not kept silently
    for (const s of [...P.STEPS].reverse()) { const t = P.complete(A, b, db, builds, picks, goal); if (t && t.r.verdict !== 'fail') break; if (s !== k && picks[s]) { delete picks[s]; if (s === 'motor') delete picks.prop; } }
    const L0 = Object.keys(old).filter((q) => !picks[q]); best = P.complete(A, b, db, builds, picks, goal); if (best && !best.parts.fc) delete picks.fc;
    const next = steps().find((s) => !picks[s]); step = next || 'done'; show(step === 'done' ? true : k === 'motor' ? ['motor', 'prop'] : [k]); draw(); return L0;
  }
  function auto() { best = P.complete(A, b, db, builds, {}, goal); picks = { ...best.parts }; if (!picks.fc) delete picks.fc; step = 'done'; show(true); draw(); }
  // A tall picture of the finished drone, made on the visitor's own device.
  async function picture(btn) {
    const r = best.r, c = r.config, W = 1080, H = 1350, cv = document.createElement('canvas'), g = cv.getContext('2d'), hue = HUE[b.id], font = getComputedStyle(document.body).fontFamily, name = $('#m-name').value.trim() || 'My drone'; cv.width = W; cv.height = H;
    const src = o.stage().snap(), box = src.getBoundingClientRect(), pb = panel.getBoundingClientRect(), k = src.width / box.width, side = pb.left > 40, vw = side ? pb.left : box.width, vh = side ? box.height : pb.top, top = side ? vh * .2 : vh * .12, ih = 760, s = Math.min(vw / W, (vh - top) / ih), sw = W * s, sh = ih * s;
    g.fillStyle = '#0b0d10'; g.fillRect(0, 0, W, H); g.drawImage(src, (vw - sw) / 2 * k, (top + (vh - top - sh) / 2) * k, sw * k, sh * k, 0, 210, W, ih);
    let f = g.createLinearGradient(0, 210, 0, 330); f.addColorStop(0, '#0b0d10'); f.addColorStop(1, '#0b0d1000'); g.fillStyle = f; g.fillRect(0, 210, W, 120); f = g.createLinearGradient(0, 850, 0, 970); f.addColorStop(0, '#0b0d1000'); f.addColorStop(1, '#0b0d10'); g.fillStyle = f; g.fillRect(0, 850, W, 121);
    const put = (t, x, y, size, w, col, max) => { do { g.font = `${w} ${size}px ${font}`; } while (max && g.measureText(t).width > max && --size > 20); g.fillStyle = col; g.fillText(t, x, y); };
    put(name, 60, 170, 128, 900, '#fff', W - 120);
    [[mins(r, true).replace(' to ', '–') + ' min', 'estimated hover'], [kg(r.auw_g), 'ready to fly'], [r.twr.toFixed(1) + ':1', 'thrust-to-weight']].forEach((q, i) => { put(q[0], 60 + i * 335, 1060, 72, 900, hue, 315); put(q[1], 60 + i * 335, 1100, 28, 600, '#fff'); });
    put(`${c.n} × ${c.motor.name}`, 60, 1160, 32, 600, '#c5ccd2', W - 120); put(`${c.battery.name}, ${c.frame.name}`, 60, 1204, 32, 600, '#c5ccd2', W - 120); const D = P.days(A, b, db, best.parts, goal), ok = D.filter((d) => d.status === 'pass').length; put(`Will it hover? Passes ${ok} of ${D.length} tests`, 60, 1262, 32, 750, hue, W - 120); put('Build yours: ' + (location.host + location.pathname).replace(/\/$/, ''), 60, 1312, 30, 750, '#fff', W - 120);
    const blob = await new Promise((q) => cv.toBlob(q, 'image/png')), file = new File([blob], name.replace(/[^\w-]+/g, '-').toLowerCase() + '.png', { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name, url: location.href }); } catch (e) { /* the visitor closed the share sheet */ } return blob; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); btn.textContent = 'Picture saved'; return blob;
  }
  function backStep() { const L = ['job', 'goal', ...(best ? steps() : []), 'done']; step = L[L.indexOf(step) - 1]; if (step !== 'job' && step !== 'goal') show(); draw(); }
  // The phone's Back button goes one question back instead of leaving the site.
  let url = ''; window.addEventListener('popstate', () => { if (!live) return; if (step === 'job') return close(); history.pushState(null, '', url); backStep(); });
  function open() { if (!live) { live = true; history.pushState(null, '', location.href); back = document.activeElement; panel.hidden = false; void panel.offsetWidth; o.on(true); } step = 'job'; if (o.stage()) o.stage().ghost([]); draw(); }
  function close(quiet) { if (!live) return; live = false; o.on(false); setTimeout(() => { if (!live) panel.hidden = true; }, 500); if (!quiet && back && back.isConnected) back.focus({ preventScroll: true }); }
  panel.addEventListener('input', (e) => { if (step === 'goal' && e.target.closest('input')) read(); });
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.j) { job = P.JOBS.find((j) => j.id === d.j); b = builds.find((q) => q.id === job.base); picks = {}; best = null; goal = { payload_g: job.payload || 0, minutes: job.minutes, want: job.want, air: o.air() }; o.base(b.id); if (o.stage()) o.stage().ghost([]); step = 'goal'; return draw(); }
    if (d.o) return choose(step, d.o); if (d.w) { const i = d.w.indexOf('|'); return choose(d.w.slice(0, i), d.w.slice(i + 1)); } if (d.s) { step = d.s; show(); return draw(); }
    if (d.a === 'close') return close(); if (d.a === 'start') { read(); picks = {}; step = 'frame'; show(); return draw(); } if (d.a === 'auto') { read(); return auto(); }
    if (d.a === 'first') { close(true); location.hash = '#build=whoop-75'; return; } if (d.a === 'back') return backStep(); if (d.a === 'pic') return picture(t);
    if (d.a === 'shop' || d.a === 'steps') { close(true); return $(d.a === 'shop' ? '#shop' : '#prog').scrollIntoView(); }
    if (d.a === 'fly') { close(true); return o.fly(); }
    if (d.a === 'copy') navigator.clipboard.writeText(location.href).then(() => { t.textContent = 'Link copied'; }, () => { t.textContent = 'Copy it from the address bar'; });
  });
  return { open, close };
};
