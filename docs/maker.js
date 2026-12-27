// Build your own: one question at a time, with the best part for this visitor's job on top.
window.AtlasMaker = function (o) {
  'use strict';
  const { A, P, X, db, builds, HUE, esc, kg, mins, icon, mini } = o, $ = (s) => document.querySelector(s), panel = $('#maker'), side = $('#mk');
  const ASK = { frame: 'Pick a frame', motor: 'Pick motors and propellers', battery: 'Pick a battery', esc: 'Pick an ESC', fc: 'Pick a flight controller' }, SHORT = { frame: 'Frame', motor: 'Motor', battery: 'Battery', esc: 'ESC', fc: 'Controller' };
  const LOADS = [0, 100, 200, 300, 500, 750, 1000, 1500, 2000, 4000, 6000, 8000, 10000, 12000], WANT = [['balanced', 'A good balance'], ['time', 'Longest flight'], ['thrust', 'Most power'], ['light', 'Lightest']];
  let live = false, step = 'job', job = null, b = null, picks = {}, goal = {}, best = null, back = null;
  const steps = () => { const e = best && db.escs.find((q) => q.id === best.parts.esc); return P.STEPS.filter((s) => s !== 'fc' || (picks.esc ? P.needsFc(b, db.escs.find((q) => q.id === picks.esc)) : e && P.needsFc(b, e))); };
  const solid = () => { const S = []; for (const k of steps()) if (picks[k]) S.push(k, ...(k === 'motor' ? ['prop'] : [])); return S; };
  const complete = () => steps().every((k) => picks[k]);
  function show(pop) {
    best = P.complete(A, b, db, builds, picks, goal); if (!best) return; const all = complete() && step === 'done';
    o.use(best.parts, goal.payload_g, all ? ['frame', 'motor', 'prop', 'battery', 'esc', 'fc', 'gps', 'gear', 'camera', 'antenna', 'receiver', 'payload', 'tank'] : solid(), pop);
  }
  function numbers() { const r = best.r, p = complete(); return `<ul class="big"><li><b>${mins(r.hover_min)}</b><span>hover</span></li><li><b>${kg(r.auw_g)}</b><span>ready to fly</span></li><li><b>${r.twr.toFixed(1)}:1</b><span>thrust-to-weight</span></li></ul>${p ? '' : '<p>If you take the best parts from here</p>'}`; }
  const left = (h, more) => { side.innerHTML = `<div class="h">${h}</div>${more || ''}`; };

  function head() {
    const L = steps(), at = L.indexOf(step);
    return `<div class="ph"><button data-a="${step === 'job' ? 'close' : 'back'}">${step === 'job' ? 'Close' : 'Back'}</button>${step === 'job' ? '' : '<button data-a="close">Close</button>'}</div>${b && step !== 'job' && step !== 'goal' ? `<ol class="way">${L.map((k, i) => `<li><button data-s="${k}" class="${picks[k] ? 'got' : ''}" ${k === step ? 'aria-current="step"' : ''} ${picks[k] || i <= at || step === 'done' ? '' : 'disabled'}>${SHORT[k]}</button></li>`).join('')}</ol>` : ''}`;
  }
  function draw() {
    let h = head(); panel.style.setProperty('--k', b ? HUE[b.id] : '');
    if (step === 'job') { left('Build <br>your own'); h += `<h2>What will it do?</h2><div class="jobs">${P.JOBS.map((j) => `<button data-j="${j.id}" style="--k:${HUE[j.base]}">${mini(builds.find((q) => q.id === j.base))}<b>${esc(j.name)}</b><span>${esc(j.text)}</span></button>`).join('')}</div>`; }
    else if (step === 'goal') {
      left(esc(job.name)); const max = P.maxPayload(b);
      h += `<h2>What matters to you?</h2><label class="q">Extra weight to carry <output id="q-l"></output><input type="range" id="m-load" min="0" max="${LOADS.filter((q) => q <= max).length - 1}" value="${LOADS.indexOf(goal.payload_g)}"></label><label class="q">Hover for at least <output id="q-m"></output><input type="range" id="m-min" min="3" max="45" value="${goal.minutes}"></label>
        <fieldset><legend>Put first</legend>${WANT.map((w) => `<label><input type="radio" name="want" value="${w[0]}"${goal.want === w[0] ? ' checked' : ''}><span>${w[1]}</span></label>`).join('')}</fieldset><button class="act next" data-a="start">Choose the parts</button><button class="act alt next" data-a="auto">Pick the best of everything for me</button>`;
    } else if (step === 'done') {
      const r = best.r, bad = r.checks.filter((c) => c.status !== 'pass'), met = r.hover_min >= goal.minutes; left('Your drone <br>is ready', numbers());
      h += `<h2>${r.verdict === 'fail' ? 'Something needs fixing' : 'Your parts work together'}</h2><p class="lead">${met ? `It should hover about ${Math.round(r.hover_min)} minutes. You asked for ${goal.minutes}.` : `It should hover about ${Math.round(r.hover_min || 0)} minutes, under the ${goal.minutes} you asked for. Go back and try another battery, or carry less.`}</p>
        <table>${steps().map((k) => { const c = r.config, i = c[k]; return `<tr><th>${SHORT[k]}</th><td>${i.link ? `<a href="${esc(i.link)}" rel="noopener">${esc(i.name)}</a>` : esc(i.name)}${k === 'motor' ? ` × ${c.n}, with ${esc(c.prop.name)}` : ''}</td></tr>`; }).join('')}</table>
        ${bad.length ? `<h3>Check before you buy</h3><ul class="checks">${bad.map((k) => `<li>${icon(k.status)}<span>${esc(k.title)}<small>${esc(k.detail)}</small></span></li>`).join('')}</ul>` : '<p>Every check is OK.</p>'}
        <button class="act next" data-a="shop">Open the shopping list</button><button class="act alt next" data-a="steps">See how to build it</button><button class="act alt next" data-a="fly">Fly it</button><button class="act alt next" data-a="copy">Copy a link to this drone</button>`;
    } else {
      const L = P.suggest(A, b, db, builds, picks, goal, step), ok = L.filter((q) => !q.blocked), no = L.filter((q) => q.blocked), E = X[step];
      const spec = (q) => { const i = q.item; return { frame: () => `${i.wheelbase_mm} mm, ${i.weight_g} g${i.ducted ? ', with propeller guards' : ''}`, motor: () => `${i.kv} KV, ${i.weight_g} g each, with ${q.prop.name}`, battery: () => `${i.cells}S, ${i.mah} mAh, ${i.weight_g} g`, esc: () => `${i.cont_a} A per motor${i.includes_fc ? ', flight controller included' : ''}`, fc: () => (i.firmware || []).join(', ') }[step](); };
      const opt = (q, i) => { const w = q.r.checks.filter((c) => c.status === 'warn'); return `<div class="opt${i ? '' : ' best'}${picks[step] && (step === 'motor' ? picks.motor + '|' + picks.prop : picks[step]) === q.id ? ' now' : ''}"><button data-o="${esc(q.id)}">${i ? '' : '<em>Best for your job</em>'}<b>${esc(q.name)}</b><span>${esc(spec(q))}</span><span class="nums"><i>${Math.round(q.r.hover_min)} min</i><i>${kg(q.r.auw_g)}</i><i>${q.r.twr.toFixed(1)}:1</i></span>${(q.tags || []).map((t) => `<u>${t}</u>`).join('')}${w.length ? `<small>Caution: ${esc(w.map((c) => c.title.toLowerCase().replace(/esc/g, 'ESC')).join(', '))}</small>` : ''}</button>${q.item.link ? `<a href="${esc(q.item.link)}" rel="noopener">Product page</a>` : ''}</div>`; };
      left(ASK[step].replace('Pick ', 'Pick <br>'), numbers());
      h += `<h2>${ASK[step]}</h2><details class="tell"><summary>What is ${step === 'esc' ? 'an ESC' : 'a ' + E.name.toLowerCase()}, and how do I choose?</summary><p>${esc(E.what)}</p><ul>${E.choose.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>
        ${ok.length ? `<p class="note">The numbers show the finished drone with this part and the best matches for the rest.</p>${ok.map(opt).join('')}` : '<p class="lead">Nothing in our data fits the parts you picked. Go back and change one.</p>'}
        ${no.length ? `<details class="noway"><summary>${no.length} that will not work here</summary><ul>${no.map((q) => `<li><b>${esc(q.name)}</b><small>${esc(q.blocked)}</small></li>`).join('')}</ul></details>` : ''}`;
    }
    panel.innerHTML = h; panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); panel.scrollTop = 0; if (step === 'goal') read(); panel.focus({ preventScroll: true });
  }
  function read() { goal.payload_g = LOADS[$('#m-load').value]; goal.minutes = +$('#m-min').value; goal.want = panel.querySelector('[name=want]:checked').value; $('#q-l').textContent = goal.payload_g ? kg(goal.payload_g) : 'nothing'; $('#q-m').textContent = goal.minutes + ' min'; }
  function choose(k, id) {
    const old = picks; picks = P.put(picks, k, id); // a later pick that no longer fits is dropped, not kept silently
    for (const s of [...P.STEPS].reverse()) { const t = P.complete(A, b, db, builds, picks, goal); if (t && t.r.verdict !== 'fail') break; if (s !== k && picks[s]) { delete picks[s]; if (s === 'motor') delete picks.prop; } }
    const L0 = Object.keys(old).filter((q) => !picks[q]); best = P.complete(A, b, db, builds, picks, goal); if (best && !best.parts.fc) delete picks.fc;
    const next = steps().find((s) => !picks[s]); step = next || 'done'; show(step === 'done' ? true : k === 'motor' ? ['motor', 'prop'] : [k]); draw(); return L0;
  }
  function auto() { best = P.complete(A, b, db, builds, {}, goal); picks = { ...best.parts }; if (!picks.fc) delete picks.fc; step = 'done'; show(true); draw(); }
  function open() { if (!live) { live = true; back = document.activeElement; panel.hidden = false; void panel.offsetWidth; o.on(true); } step = 'job'; if (o.stage()) o.stage().ghost([]); draw(); }
  function close(quiet) { if (!live) return; live = false; o.on(false); setTimeout(() => { if (!live) panel.hidden = true; }, 500); if (!quiet && back && back.isConnected) back.focus({ preventScroll: true }); }
  panel.addEventListener('input', (e) => { if (step === 'goal' && e.target.closest('input')) read(); });
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.j) { job = P.JOBS.find((j) => j.id === d.j); b = builds.find((q) => q.id === job.base); picks = {}; best = null; goal = { payload_g: job.payload || 0, minutes: job.minutes, want: job.want, air: o.air() }; o.base(b.id); if (o.stage()) o.stage().ghost([]); step = 'goal'; return draw(); }
    if (d.o) return choose(step, d.o); if (d.s) { step = d.s; show(); return draw(); }
    if (d.a === 'close') return close(); if (d.a === 'start') { read(); picks = {}; step = 'frame'; show(); return draw(); } if (d.a === 'auto') { read(); return auto(); }
    if (d.a === 'back') { const L = ['job', 'goal', ...(best ? steps() : []), 'done']; step = L[L.indexOf(step) - 1]; if (step !== 'job' && step !== 'goal') show(); return draw(); }
    if (d.a === 'shop' || d.a === 'steps') { close(true); return $(d.a === 'shop' ? '#shop' : '#prog').scrollIntoView(); }
    if (d.a === 'fly') { close(true); return o.fly(); }
    if (d.a === 'copy') navigator.clipboard.writeText(location.href).then(() => { t.textContent = 'Link copied'; }, () => { t.textContent = 'Copy it from the address bar'; });
  });
  return { open, close };
};
