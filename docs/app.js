(function () {
  const { db, builds, proof, real } = window.ATLAS_DATA, A = window.Atlas, D = window.AtlasDraw;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kg = (g) => g < 1000 ? Math.round(g / 10) * 10 + ' g' : (g / 1000).toFixed(g < 10000 ? 2 : 1) + ' kg';
  // Give it a number, or a whole result: then light-load estimates show as a range.
  const mins = (m, bare) => { if (m && typeof m === 'object') { const a = Math.round(m.hover_min_low), b = Math.round(m.hover_min); if (bare) return b - a >= 1 ? `${a} to ${b}` : String(b); return m.hover_min ? b - a >= 1 ? `${a}–${b} min` : `~${b} min` : 'Cannot hover'; } return m ? '~' + Math.round(m) + ' min' : 'Cannot hover'; };
  const WORD = { pass: 'OK', warn: 'Caution', fail: 'Problem', unknown: 'Unknown' };
  const LISTS = { frame: 'frames', motor: 'motors', prop: null, esc: 'escs', fc: 'fcs', battery: 'batteries' };
  const NAMES = { frame: 'Frame', motor: 'Motor', prop: 'Propeller', esc: 'ESC', fc: 'Controller', battery: 'Battery' };
  let cur = builds[2], over = { parts: {} };

  const Q = new URLSearchParams(location.search), shot = Q.get('shot');
  const X = window.AtlasExplain, GR = window.AtlasGraphic;
  let stage = null, exploded = false, flying = false, fleet = false, part = null, isOpen = false, aloud = false, back = null, making = false;
  const HUE = { 'whoop-75': '#ffd21f', 'cine-35': '#2fd3c0', 'freestyle-5': '#ff5b22', 'longrange-7': '#68b4ff', 'heavy-10': '#ff86ad', 'dev-500': '#b4e33d', 'endurance-16': '#bda0ff', 'agri-10l': '#4fd06a', 'foam-plane': '#ffb347', 'vtol-1200': '#ff7466' };
  const ICON = { pass: '<path d="M4 12l5 6L20 5"/>', warn: '<path d="M12 3L22 20H2zM12 9v5M12 17v.5"/>', fail: '<path d="M5 5l14 14M19 5L5 19"/>', unknown: '<path d="M8 9a4 4 0 118 0c0 3-4 3-4 6M12 19v.5"/>' };
  const icon = (k) => `<svg class="${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const mini = (b) => { const d = D.dims(b, db) || { w: 1000, h: 1110, plane: true }, s = Math.max(d.w, d.h) * 1.04; return `<svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}" aria-hidden="true">${D.shape(d)}</svg>`; };
  $('#rail').innerHTML = builds.map((b) => `<button data-id="${b.id}" style="--k:${HUE[b.id]}">${mini(b)}<span>${esc(b.short)}</span></button>`).join('');
  const pick = (id) => { cur = builds.find((b) => b.id === id) || cur; const had = Object.keys(over.parts).length; if (had && stage) stage.rebuild(cur, {}); over = { parts: {}, air: over.air }; setFleet(false, true); save(); render(); };
  $('#rail').onclick = (e) => { const t = e.target.closest('button'); if (t) go(t.dataset.id); };
  function go(id) { if (making) maker.close(true); if (id !== cur.id && !shot) wipe(HUE[id]); closePart(true); setFly(false); if (stage && Object.keys(over.parts).length) stage.rebuild(cur, {}); pick(id); if (stage) stage.select(cur.id); }
  function setFleet(on, quiet) { fleet = on; $('#stage').classList.toggle('fleet', on); press('#t-fleet', on); if (stage && !quiet) stage.fleet(on); }
  const press = (s, on) => $(s).setAttribute('aria-pressed', on);
  const setExplode = (on) => { exploded = on; press('#t-explode', on); $('#t-explode').textContent = on ? 'Put together' : 'Take it apart'; if (stage) { stage.explode(on); shift(); } };
  let hud = null; const setFly = (on) => {
    if (on === flying) return; if (on && making) maker.close(true); flying = on; press('#t-fly', on); $('#t-fly').textContent = on ? 'Land' : 'Fly'; if (!stage) return;
    const t = cur.kind === 'parts' ? A.analyse(cur, db, over).twr || 2 : cur.vtol ? 2.5 : 3; stage.flight(on, { max: Math.min(17, 9.5 + t * .7), grip: Math.min(3.2, 1.3 + t * .17), plane: !!cur.plane && !cur.vtol });
    if (shot || stage.calm) return; if (!hud) hud = window.AtlasFlight.flight(stage, () => { setFly(false); $('#t-fly').focus({ preventScroll: true }); });
    $('#hud').hidden = false; void $('#hud').offsetWidth; $('#stage').classList.toggle('flying', on); hud.set(on, matchMedia('(pointer:coarse)').matches); if (on) { scrollTo({ top: 0, behavior: 'smooth' }); document.activeElement.blur(); } else setTimeout(() => { if (!flying) $('#hud').hidden = true; }, 500);
  };
  $('#t-explode').onclick = () => { if (fleet) setFleet(false); if (!exploded) setFly(false); setExplode(!exploded); };
  $('#t-fly').onclick = () => { if (fleet) setFleet(false); if (!flying) setExplode(false); setFly(!flying); };
  $('#t-fleet').onclick = () => { if (making) maker.close(true); setExplode(false); setFly(false); setFleet(!fleet); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && part) return closePart(); if (e.key === 'Escape' && making) return maker.close(); if (making || flying || /SELECT|INPUT/.test(e.target.tagName) || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; if (part) { const L = kindsOf(cur); return openPart(L[(L.indexOf(part) + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]); } const i = builds.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1); if (builds[i]) go(builds[i].id); });

  // Callouts: labels in a column on the right, ordered by height so lines never cross.
  let tagKey = '';
  function tags() {
    pins(); const show = (exploded || chapter === 2) && stage && !fleet && !part && stage.state.explode > .55; $('#tags').classList.toggle('live', show); $('#tags').style.opacity = $('#leads').style.opacity = show ? 1 : 0; if (!show) return;
    const st = stage.state, L = stage.callouts().sort((a, b) => a.y - b.y), key = L.map((l) => l.name).join('|');
    if (key !== tagKey) { tagKey = key; $('#tags').innerHTML = L.map((l) => `<button class="tag" tabindex="-1" data-kind="${l.kind}"><b>${esc(l.name)}</b><span>${esc(l.info || '')}</span></button>`).join(''); }
    const small = st.w <= 860, tight = small || (st.h - 380) / Math.max(1, L.length - 1) < 52, h = small ? 26 : tight ? 28 : 50, top = small ? 200 : 92, bot = st.h - (small ? 322 : 288), gap = Math.min(h + 7, (bot - top) / Math.max(1, L.length - 1)), ys = []; $('#tags').classList.toggle('tight', tight); L.forEach((l, i) => { ys[i] = Math.max(l.y, i ? ys[i - 1] + gap : top); }); for (let i = L.length - 1, lim = bot; i >= 0; i--) { ys[i] = Math.min(ys[i], lim); lim = ys[i] - gap; }
    const el = $('#tags').children, edge = el[0] ? el[0].offsetLeft : st.w; let p = '';
    L.forEach((l, i) => { el[i].style.top = ys[i] - h / 2 + 'px'; p += `<path d="M${edge} ${ys[i].toFixed(1)}H${edge - (small ? 8 : 26)}L${l.x.toFixed(1)} ${l.y.toFixed(1)}"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="4"/>`; }); $('#leads').innerHTML = p;
  }
  // ---- learn a part ----
  const kindsOf = (b) => X.partsOf(b, b.kind === 'parts' ? A.resolve(b, db, over) : null);
  function strip() { $('#strip').innerHTML = kindsOf(cur).map((k) => `<button data-kind="${k}" aria-pressed="${k === part}">${esc(X[k].name)}</button>`).join(''); }
  $('#strip').onclick = $('#tags').onclick = (e) => { const t = e.target.closest('[data-kind]'); if (t) openPart(t.dataset.kind, t); };
  const item = (k, c) => c && (k === 'prop' ? c.prop : c[k]);
  const own = (k) => { const c = cur.kind === 'parts' ? A.resolve(cur, db, over) : null, it = item(k, c); return it && it.name ? it : null; };
  function specs(k) {
    const it = own(k); if (!it) return ''; const R = [], add = (a, b) => { if (b != null && b !== '') R.push([a, b]); }, S = (a) => Array.isArray(a) ? (a[0] === a[1] ? a[0] : a.join('-')) + 'S' : null, grams = it.weight_g ? it.weight_g + ' g' + (it.weight_estimated ? ' (estimated)' : '') : null;
    if (k === 'motor') { add('Speed constant', it.kv + ' KV'); add('Battery', S(it.cells)); add('Peak current', it.peak_a && it.peak_a + ' A'); add('Magnets', it.poles); add('Weight', grams); }
    if (k === 'prop') { add('Diameter', it.diameter_in + ' in (' + Math.round(it.diameter_in * 25.4) + ' mm)'); add('Weight', grams); add('Bench-test points', it.table.length); }
    if (k === 'esc') { add('Rated current', it.cont_a + ' A' + (it.rating_kind ? ' ' + it.rating_kind : '')); add('Burst', it.burst_a && it.burst_a + ' A'); add('Battery', S(it.cells)); add('Mounting', it.mount && it.mount + ' mm'); add('Weight', grams); }
    if (k === 'fc') { add('Firmware', it.firmware && it.firmware.join(', ')); add('Mounting', it.mount === 'case' ? 'Closed case' : it.mount + ' mm'); add('Weight', grams); }
    if (k === 'battery') { add('Cells', it.cells + 'S, ' + (it.cells * 3.7).toFixed(1) + ' V'); add('Capacity', it.mah + ' mAh'); add('Energy', (it.cells * 3.7 * it.mah / 1000).toFixed(0) + ' Wh'); add('Label C rating', it.c + 'C'); add('Plug', it.connector); add('Weight', grams); }
    if (k === 'frame') { add('Wheelbase', it.wheelbase_mm + ' mm'); add('Largest propeller', it.max_prop_in && it.max_prop_in + ' in'); add('Takeoff limit', it.mtow_g && kg(it.mtow_g)); add('Weight', grams); }
    return `<section><h3>This one in numbers</h3><table>${R.map((q) => `<tr><th>${esc(q[0])}</th><td>${esc(q[1])}</td></tr>`).join('')}</table>${it.link ? `<p><a class="act buy" href="${esc(it.link)}" rel="noopener">Open the product page</a></p>` : ''}${it.notes ? `<p class="note">${esc(it.notes)}</p>` : ''}${it.sources ? `<details><summary>Sources</summary><ul class="src-list">${srcs(it.sources)}</ul></details>` : ''}</section>`;
  }
  let insideKeys = [];
  function openPart(k, from) {
    const E = X[k]; if (!E) return; if (making) maker.close(true); hush(); if (!part) back = from || document.activeElement; const first = !part; part = k; if (fleet) setFleet(false); if (flying) setFly(false);
    const r = cur.kind === 'parts' ? A.analyse(cur, db, over) : null, it = own(k), single = k === 'esc' && r && r.config.esc.type !== '4in1', boxed = !r || !r.config.fc || r.config.fc.mount === 'case';
    const skip = { esc: single ? ['capacitor', 'heatsink'] : ['sleeve', ...(it && it.id === 'sb-bls-60' ? [] : ['heatsink'])], fc: boxed ? ['grommets'] : ['case'], frame: [...(r && !r.config.frame.ducted ? ['ducts'] : []), ...(!r ? ['standoffs', 'top', 'screws'] : [])], gear: cur.id === 'heavy-10' ? ['skids'] : [], prop: cur.id === 'whoop-75' ? ['nut'] : [], motor: !r ? ['nut'] : [] }[k] || [];
    insideKeys = Object.keys(E.inside).filter((q) => !skip.includes(q));
    const G = GR[E.graphic] && GR[E.graphic](r && r.config.prop ? r : null, cur, A, db, over), P = $('#panel'), L = kindsOf(cur), next = L[(L.indexOf(k) + 1) % L.length], say = (a) => a.map((t) => `<li data-say>${esc(t)}</li>`).join(''), why = E.because(r, cur);
    $('#ptitle').innerHTML = `<div class="h">${esc(E.name)}</div><p>${esc(it ? it.name : E.full || cur.name)}</p>`;
    P.innerHTML = `<div class="ph"><button id="p-say" aria-pressed="false">Listen</button><button id="p-x" aria-label="Close explanation">Close</button></div><h2 class="vh">${esc(E.name)}</h2>
      <p class="lead" data-say>${E.full ? `<b>${esc(E.full)}.</b> ` : ''}${esc(E.what)}</p><p class="note">The 3D model is a simplified drawing. It does not match the exact product${it && it.link ? ', so check the product page for its real shape' : ''}.</p>${G ? `<div class="gfx">${G.html}</div>` : ''}
      <section><h3 data-say>How it works</h3><ol>${say(E.how)}</ol></section>
      ${why.length ? `<section class="why"><h3 data-say>Why this one, on this ${cur.plane ? 'plane' : 'drone'}</h3><ul>${say(why)}</ul></section>` : ''}
      <section><h3 data-say>What is inside</h3><div class="ins">${insideKeys.map((q, i) => `<button data-i="${i}" data-key="${q}"><i>${i + 1}</i><span data-say data-sub="${i}"><b>${esc(E.inside[q][0])}.</b> ${esc(E.inside[q][1])}</span></button>`).join('')}</div></section>
      <section><h3 data-say>How to choose one</h3><ul>${say(E.choose)}</ul>${({ motor: 1, tiltmotor: 1, prop: 1, battery: 1, esc: 1, fc: 1, aio: 1 })[k] ? `<a class="gl" href="guide.html#${{ battery: 'battery', esc: 'esc', fc: 'fc', aio: 'fc' }[k] || 'motor'}">Open the ${{ battery: 'battery', esc: 'ESC', fc: 'flight controller', aio: 'flight controller' }[k] || 'motor'} guide</a>` : ''}</section><section><h3 data-say>What goes wrong</h3><ul>${say(E.fail)}</ul></section>${E.deep ? `<details class="deep"><summary>Engineering detail</summary>${E.deep.map((q) => `<h4>${esc(q[0])}</h4><p>${esc(q[1])}</p>`).join('')}</details>` : ''}${E.more ? `<section><h3>Where this comes from</h3><ul>${E.more.map((q) => `<li><a href="${q[1]}" rel="noopener">${esc(q[0])}</a></li>`).join('')}</ul></section>` : ''}${specs(k)}${((d) => d ? `<p class="docs">ArduPilot docs: <a href="${d.url}">${esc(d.name)}</a></p>` : '')(A.partDoc(cur, k, it))}<button class="act next" id="p-next">Next: ${esc(X[next].name)}</button>`;
    P.hidden = false; void P.offsetWidth; $('#stage').classList.add('learn'); P.classList.remove('swap'); void P.offsetWidth; P.classList.add('swap'); P.scrollTop = 0; if (G) G.bind(P.querySelector('.gfx'));
    $('#p-x').onclick = () => closePart(); $('#p-next').onclick = () => openPart(next); $('#p-say').onclick = () => { if (speaking) { aloud = false; hush(); } else { aloud = true; speak(); } }; if (!('speechSynthesis' in window)) $('#p-say').hidden = true;
    P.querySelector('.ins').onclick = (e) => { const t = e.target.closest('button'); if (t) pickKey(t.dataset.key, true); };
    $('#pins').innerHTML = ''; strip(); const on = $('#strip [aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (stage) { stage.part(k); setOpen(false); setTimeout(() => { if (part === k) setOpen(true); }, 750); shift(); }
    save(); if (first) scrollTo({ top: 0, behavior: 'smooth' }); P.focus({ preventScroll: true }); if (aloud) setTimeout(() => { if (part === k) speak(); }, 700);
  }
  function closePart(quiet) {
    if (!part) return; hush(); part = null; $('#stage').classList.remove('learn'); $('#pins').innerHTML = ''; const P = $('#panel'); setTimeout(() => { if (!part) P.hidden = true; }, 450); if (stage) { stage.part(null); shift(); } strip();
    if (!quiet) { save(); if (back && back.isConnected) back.focus({ preventScroll: true }); }
  }
  function setOpen(on) { isOpen = on; press('#p-open', on); $('#p-open').textContent = on ? 'Close it up' : 'Open it up'; if (stage) stage.open(on); }
  $('#p-back').onclick = () => closePart(); $('#p-open').onclick = () => setOpen(!isOpen);
  $('#z-in').onclick = () => stage && stage.zoom(1.35); $('#z-out').onclick = () => stage && stage.zoom(1 / 1.35);
  function pickKey(key, fromList) {
    document.querySelectorAll('#panel .ins button').forEach((b) => { const on = b.dataset.key === key; b.setAttribute('aria-current', on); if (on && !fromList) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    document.querySelectorAll('#pins button').forEach((b) => b.classList.toggle('on', b.dataset.key === key)); if (stage) { if (key && !isOpen) setOpen(true); const a = stage.anchors().find((q) => q.key === key); stage.sub(a ? a.i : -1); }
  }
  function pickSub(i) { if (!part) { if (told) openPart(told); return; } const a = stage.anchors()[i]; pickKey(a ? a.key : null); }
  $('#pins').onclick = (e) => { const t = e.target.closest('button'); if (t) pickKey(t.dataset.key); };
  function pins() {
    const box = $('#pins'), show = part && stage && isOpen && stage.state.open > .6; box.classList.toggle('live', !!show); if (!show) return;
    const L = stage.anchors().filter((a) => insideKeys.includes(a.key)); if (box.children.length !== L.length) box.innerHTML = L.map((a) => `<button tabindex="-1" data-key="${a.key}"><i>${insideKeys.indexOf(a.key) + 1}</i><span>${esc(X[part].inside[a.key][0])}</span></button>`).join('');
    L.forEach((a, i) => { box.children[i].style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; });
  }
  function hover(kind, id, e) { const t = $('#tip'), name = kind ? X[kind].name : id ? builds.find((b) => b.id === id).name : ''; t.classList.toggle('live', !!name); if (name) { t.textContent = kind ? name + ': click to learn' : name; const r = $('#stage').getBoundingClientRect(); t.style.transform = `translate(${e.clientX - r.left + 18}px,${e.clientY - r.top + 18}px)`; } }
  $('#gl').addEventListener('pointermove', (e) => { if (e.buttons) $('#hint').classList.add('gone'); });
  let speaking = false, run = 0;
  function hush() { run++; speaking = false; if ('speechSynthesis' in window) speechSynthesis.cancel(); document.querySelectorAll('#panel .now-say').forEach((e) => e.classList.remove('now-say')); const b = $('#p-say'); if (b) { b.textContent = 'Listen'; press('#p-say', false); } }
  function speak() {
    if (!('speechSynthesis' in window)) return; hush(); const id = run, L = [...document.querySelectorAll('#panel [data-say]')]; let i = 0; speaking = true; $('#p-say').textContent = 'Stop'; press('#p-say', true);
    const step = () => { if (id !== run) return; L.forEach((e) => e.classList.remove('now-say')); const el = L[i++]; if (!el) return hush(); el.classList.add('now-say'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (el.dataset.sub != null) pickKey(insideKeys[el.dataset.sub], true); const u = new SpeechSynthesisUtterance(el.textContent); u.lang = 'en-US'; u.rate = 1; u.onend = step; u.onerror = () => { if (id === run) hush(); }; speechSynthesis.speak(u); }; step();
  }
  addEventListener('pagehide', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });

  async function boot() {
    try {
      const m = await import('./scene.js'); await document.fonts.load('800 74px Archivo').catch(() => {});
      stage = m.createStage($('#gl'), { builds, db, onPick: go, onPart: openPart, onSub: pickSub, onHover: hover, still: !!shot });
    } catch (e) { console.warn('3D view unavailable, showing drawings instead.', e); $('#gl').hidden = true; $('#gl').style.display = 'none'; $('#stage').classList.add('no3d'); flat(); if (part) { const k = part; part = null; openPart(k); } return; }
    shift(); addEventListener('resize', shift);
    if (Object.keys(over.parts).length) stage.rebuild(cur, over.parts);
    stage.select(cur.id, true);
    if (shot) { document.body.classList.add('shot'); stage.state.shift = [Number(Q.get('sx') || 0), Number(Q.get('sy') || 0)]; stage.resize(); stage.state.spin = false; if (Q.has('yaw')) stage.state.yaw = +Q.get('yaw'); if (Q.has('pitch')) stage.state.pitch = +Q.get('pitch'); if (shot === 'fleet') setFleet(true); if (shot === 'explode') setExplode(true); if (shot === 'fly') setFly(true); for (let i = 0; i < 4; i++) stage.frame(0, .6); tags(); window.STAGE = stage; document.title = 'ready'; return; }
    if (!stage.calm) { $('#ride').classList.add('on'); tell(); if (!part && scrollY < 40 && !location.hash) { stage.intro(); $('#stage').classList.add('opening'); setTimeout(() => $('#stage').classList.remove('opening'), 900); } }
    if (part) { const k = part; part = null; openPart(k); }
    stage.start(() => { story(); tags(); if (hud) hud.tick(); });
  }
  // ---- scroll story: night falls, an X-ray scan, the parts come apart, two of them open, then it lifts off ----
  const STAR = { 'agri-10l': 'tank', 'vtol-1200': 'tiltmotor', 'dev-500': 'gps' };
  let chapter = 0, told = null, seenU = 0, wired = null, shown = -1;
  const pairOf = (b) => { const K = kindsOf(b); return [STAR[b.id] || 'motor', 'battery'].map((k) => K.includes(k) ? k : K[0]); };
  function tell() {
    const [a, z] = pairOf(cur), n = kindsOf(cur).length, wb = cur.kind === 'parts' ? A.resolve(cur, db, over).frame.wheelbase_mm : cur.size_mm;
    const fact = (k) => { const it = own(k); return !it ? '' : k === 'motor' ? `<b class="fact">${it.kv} KV</b><span>${esc(it.name)}</span>` : k === 'battery' ? `<b class="fact">${(it.cells * 3.7 * it.mah / 1000).toFixed(0)} Wh</b><span>${esc(it.name)}</span>` : ''; };
    const C = [['See right through it', wb ? `${wb} mm ${cur.plane ? 'from wingtip to wingtip' : 'from motor to motor'}. The size is real, the part shapes are simplified.` : `${esc(cur.tagline)}.`, ''], [`${n} kinds of part`, 'Every label opens. Click one to see how it works.', ''], ...[a, z].map((k) => [`Inside the ${esc(X[k].name.toLowerCase().replace('gps', 'GPS'))}`, esc(X[k].what), fact(k) + `<button class="act" data-kind="${k}">Explain this part</button>`]), cur.kind === 'parts' ? ['Now make it yours', 'Swap the parts below and check that they work together.', ''] : ['Ready for the details?', 'The full specs and sources are just below.', '']];
    $('#story').innerHTML = C.map((c, i) => `<div class="ch" data-c="${i + 1}"><h2>${c[0]}</h2><p>${c[1]}</p>${c[2]}</div>`).join('') + '<a class="skip" href="#build">Skip to the specs</a>'; shown = -1;
  }
  $('#story').onclick = (e) => { const t = e.target.closest('[data-kind]'); if (t) openPart(t.dataset.kind, t); else if (e.target.closest('.skip')) { e.preventDefault(); $('#build').scrollIntoView(); } };
  function story() {
    if (!stage || stage.calm) return; const S = stage.state, free = !part && !flying && !fleet && !exploded && !making, u = free ? scrollY / S.h : 0, seg = (a, b) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t); };
    const was = chapter; chapter = u < .4 ? 0 : u < 1.75 ? 1 : u < 2.85 ? 2 : u < 3.85 ? 3 : u < 4.85 ? 4 : 5;
    if (wired !== cur.id && (u > .1 || S.t >= 1 && S.explode < .01)) { wired = cur.id; stage.wires(cur.id); }
    S.nightT = making || u > .3 && u < 4.9 ? 1 : 0; S.scanT = chapter === 1 ? seg(.65, 1.35) : chapter === 2 ? 1 - seg(1.75, 2.05) : 0; S.riseT = seg(5.05, 5.9);
    if (free && (chapter || was)) { S.explodeT = chapter === 2 ? seg(1.95, 2.45) : 0; S.yaw += (u - seenU) * .8; const P = [.19, .42, .16, .3, .3, .1][chapter]; S.pitch += (P - S.pitch) * .05; S.zoomT = chapter === 1 ? 1.12 : chapter === 2 ? 1.15 : 1; }
    seenU = u; const want = chapter === 3 || chapter === 4 ? pairOf(cur)[chapter - 3] : null;
    if (want !== told || want && S.part !== want && free) { if (free) stage.part(want); told = want; } if (told) S.openT = seg(chapter + .12, chapter + .55);
    if (chapter !== shown) { shown = chapter; $('#stage').classList.toggle('riding', chapter > 0); $('#stage').classList.toggle('dark', making || chapter > 0 && chapter < 5); document.querySelectorAll('#story .ch').forEach((c) => c.classList.toggle('live', +c.dataset.c === chapter)); shift(); }
  }
  function shift() { if (stage && !shot) stage.state.shift = chapter ? innerWidth > 860 ? [chapter === 2 ? .05 : .17, chapter === 2 ? .02 : 0] : [chapter === 2 ? -.18 : 0, chapter > 2 && chapter < 5 ? .12 : .08] : making ? innerWidth > 860 ? [-Math.min(460, innerWidth * .4) / 2 / innerWidth, .1] : [0, -.19] : part ? innerWidth > 860 ? [-Math.min(460, innerWidth * .4) / 2 / innerWidth, innerHeight < 780 ? -.055 : -.03] : [0, -.255] : innerWidth > 860 ? [.17, innerWidth < 1181 ? -.05 : .02] : [exploded ? -.2 : 0, exploded ? .03 : -.08]; }
  function flat() { $('#flat').hidden = false; $('#t-explode').hidden = $('#t-fly').hidden = $('#t-fleet').hidden = true; const d = D.dims(cur, db) || { w: 1000, h: 1110, plane: true }, s = Math.max(d.w, d.h) * 1.05; $('#flat').innerHTML = `<svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}">${D.shape(d)}</svg>`; }

  function save() {
    const q = new URLSearchParams({ build: cur.id });
    Object.entries(over.parts).forEach(([k, v]) => { if (v) q.set(k, v); });
    if (over.payload_g != null) q.set('payload', over.payload_g);
    if (over.air) { q.set('alt', over.air.alt_m); q.set('temp', over.air.temp_c); }
    if (part) q.set('part', part);
    history.replaceState(null, '', '#' + q);
  }
  function restore() {
    const q = new URLSearchParams(location.hash.slice(1)), b = builds.find((x) => x.id === (q.get('build') === 'endurance-17' ? 'endurance-16' : q.get('build')));
    if (!b) return false;
    cur = b; over = { parts: {} }; part = null; const want = q.get('part'); if (kindsOf(b).includes(want)) part = want;
    if (q.has('alt') || q.has('temp')) { const n = (k, d, lo, hi) => { const v = q.get(k) ? Number(q.get(k)) : d; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; }; over.air = { alt_m: n('alt', 0, 0, 9000), temp_c: n('temp', 15, -20, 50) }; }
    if (b.kind !== 'parts') return true;
    for (const k of Object.keys(LISTS)) {
      const v = q.get(k); if (!v || k === 'prop') continue;
      if ((b.parts[k] || k === 'fc') && db[LISTS[k]].some((p) => p.id === v)) over.parts[k] = v;
    }
    const m = db.motors.find((x) => x.id === (over.parts.motor || b.parts.motor)), pr = q.get('prop');
    if (pr && m.props.some((p) => p.id === pr)) over.parts.prop = pr;
    const pay = Number(q.get('payload')); if (q.has('payload') && pay >= 0) over.payload_g = Math.min(pay, maxPay(b));
    return true;
  }
  const PL = window.AtlasPlanner, maxPay = PL.maxPayload;
  const list = (a, tag) => `<${tag}>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`;
  const link = (name, url) => url ? `<a href="${esc(url)}" rel="noopener">${esc(name)}</a>` : esc(name);
  const srcs = (u) => u.map((x) => `<li><a href="${esc(x)}" rel="noopener">${esc(x.replace(/^https?:\/\/(www\.)?/, ''))}</a></li>`).join('');

  function chart(r) {
    const max = maxPay(cur), P = []; for (let i = 0; i <= 24; i++) { const g = max * i / 24, m = A.analyse(cur, db, { parts: over.parts, payload_g: g, air: over.air }).hover_min; if (m) P.push([g, m]); }
    if (P.length < 2) return '<p>This combination cannot hover.</p>';
    const top = Math.ceil(Math.max(...P.map((p) => p[1])) / 5) * 5, X = (g) => 44 + g / max * 480, Y = (m) => 190 - m / top * 160;
    const now = r.hover_min && r.config.payload <= max ? `<circle class="pt" cx="${X(r.config.payload)}" cy="${Y(r.hover_min)}" r="6"/><text class="now" text-anchor="${X(r.config.payload) > 400 ? 'end' : 'start'}" x="${X(r.config.payload) + (X(r.config.payload) > 400 ? 0 : 10)}" y="${Y(r.hover_min) - 14}">${Math.round(r.hover_min)} min at ${kg(r.config.payload)}</text>` : '';
    const path = P.map((p) => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L');
    return `<svg class="chart" data-max="${max}" data-top="${top}" viewBox="0 0 540 226" role="img" aria-label="Hover time falls from ${Math.round(P[0][1])} minutes with no payload to ${Math.round(P[P.length - 1][1])} minutes at ${kg(P[P.length - 1][0])}">` +
      [0, .5, 1].map((f) => `<line class="ax" x1="44" x2="524" y1="${Y(top * f)}" y2="${Y(top * f)}"/><text x="36" y="${Y(top * f) + 4}" text-anchor="end">${top * f}</text>`).join('') +
      [0, .5, 1].map((f) => `<text x="${X(max * f)}" y="212" text-anchor="${f === 1 ? 'end' : f ? 'middle' : 'start'}">${kg(max * f)}</text>`).join('') +
      `<path class="ar" d="M44 190L${path}L${X(P[P.length - 1][0])} 190Z"/><path class="ln" d="M${path}"/><line class="cross" y1="30" y2="190"/><text class="tip" y="24"></text>${now}</svg>`;
  }
  function hoverChart(svg) {
    svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), x = Math.max(44, Math.min(524, (e.clientX - r.left) / r.width * 540)), g = (x - 44) / 480 * svg.dataset.max, m = A.analyse(cur, db, { parts: over.parts, payload_g: g, air: over.air }).hover_min, l = svg.querySelector('.cross'), t = svg.querySelector('.tip'); l.setAttribute('x1', x); l.setAttribute('x2', x); t.setAttribute('x', x > 380 ? x - 8 : x + 8); t.setAttribute('text-anchor', x > 380 ? 'end' : 'start'); t.textContent = `${kg(g)}: ${m ? m.toFixed(1) + ' min' : 'cannot hover'}`; };
  }

  // The build crosses the page as you scroll, with its parts list moving behind it.
  let flyKey = '';
  function flyby(r) {
    const c = r && r.config, names = c ? [c.motor, c.prop, c.battery, c.esc, c.fc, c.frame].filter(Boolean).map((p) => p.name) : [cur.kit.name, ...(cur.headline || []).map((n) => n[0] + ' ' + n[1])], key = cur.id + names.join(); if (key === flyKey) return; flyKey = key;
    const d = D.dims(cur, db) || { w: 1000, h: 1110, plane: true }, s = Math.max(d.w, d.h) * 1.04, blades = (d.pts || []).map((p) => { const q = d.prop / 2, w = q * .17; return `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><path class="bl" d="M0 0Q${w} ${-q * .5} ${w * .3} ${-q}L${-w * .5} ${-q}Q${-w} ${-q * .4} 0 0Q${-w} ${q * .5} ${-w * .3} ${q}L${w * .5} ${q}Q${w} ${q * .4} 0 0Z"/></g>`; }).join('');
    $('#flyby').innerHTML = `<p>${names.map((n) => `<span>${esc(n)}</span>`).join('')}</p><div class="jet"><svg viewBox="${-s / 2} ${-s / 2} ${s} ${s}">${D.shape(d)}${blades}</svg></div>`;
  }
  function wipe(hue) { const w = $('#wipe'); w.style.setProperty('--w', hue); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
  // Every part as a block, sized by its share of the takeoff weight.
  const blocks = (r) => `<div class="blocks" role="img" aria-label="Share of takeoff weight. The table below has the same numbers.">${r.lines.filter((l) => l.total).sort((a, b) => b.total - a.total).map((l) => { const p = l.total / r.auw_g * 100; return `<div style="flex-grow:${l.total.toFixed(1)}" title="${esc(l.label)}: ${Math.round(l.total)} g">${p >= 8 ? `<b>${Math.round(p)}%</b><span>${esc(l.label)}</span>` : ''}</div>`; }).join('')}</div>`;

  function render(focus) {
    document.querySelectorAll('#rail button').forEach((c) => { const on = c.dataset.id === cur.id; c.setAttribute('aria-pressed', on); if (on && !focus) { const R = $('#rail'); R.scrollTo({ left: c.offsetLeft - R.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' }); } });
    const b = cur, changed = Object.keys(over.parts).length > 0, R0 = b.kind === 'parts' && A.analyse(b, db, over);
    document.documentElement.style.setProperty('--c', HUE[b.id]); document.documentElement.style.setProperty('--hue', HUE[b.id]); flyby(R0); $('meta[name=theme-color]').content = HUE[b.id]; if (!stage && !$('#flat').hidden) flat();
    const pf = changed ? ['Your version', 'You changed parts, so this exact combination is calculated only.'] : proof[b.proof];
    const nums = R0 ? [[kg(R0.auw_g), 'ready to fly'], [mins(R0), 'hover'], [R0.twr.toFixed(1) + ':1', 'thrust-to-weight']] : (b.headline || []);
    const T = $('#title'), html = `<p class="what">Pick drone parts. See if it will hover before you buy.</p><h1>${esc(b.name)}</h1><p>${esc(b.tagline)}.</p><ul class="big">${nums.map((n) => `<li><b>${esc(n[0])}</b><span>${esc(n[1])}</span></li>`).join('')}</ul><div class="proof">${esc(pf[0])}</div>`;
    if (T.dataset.id !== b.id) { T.dataset.id = b.id; T.classList.remove('in'); void T.offsetWidth; T.classList.add('in'); } if (T.innerHTML !== html) T.innerHTML = html;
    strip(); if (stage && !stage.calm) tell();
    let h = `<div class="head"><div><h2>Make it yours</h2><p>${esc(b.name)}. Level: ${esc(b.level.toLowerCase())}. Firmware: ${esc(b.firmware)}. ${esc(pf[1])}${R0 ? ' Flight time is calculated for steady hover, not measured. It can be off by 15 % or more, and hard flying can halve it.' : ''}</p></div>
      <div class="acts"><button class="act" id="share">Copy link</button><button class="act" id="card">Download spec card</button>${changed || over.payload_g != null || over.air ? '<button class="act" id="reset">Reset</button>' : ''}</div></div>`;
    let sources = []; const G = A.guide(b, R0);
    if (b.kind === 'parts') {
      const r = A.analyse(b, db, over), c = r.config;
      const sel = (k) => {
        if (k === 'fc' && !c.fc) return c.esc.type === '4in1' && !c.esc.includes_fc ? `<div class="field"><label for="s-fc">${NAMES.fc}</label><select id="s-fc" data-k="fc"><option value="">Choose one</option>${db.fcs.map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></div>` : '';
        const opts = k === 'prop' ? c.motor.props : db[LISTS[k]], id = k === 'prop' ? c.prop.id : c[k].id;
        return `<div class="field"><label for="s-${k}">${NAMES[k]}</label><select id="s-${k}" data-k="${k}">${opts.map((o) => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>`;
      };
      const heavy = Math.max(...r.lines.map((l) => l.total));
      if (changed) { const o = A.analyse(b, db, { payload_g: over.payload_g, air: over.air }), d = (v, f, u) => `<span><b>${v > 0 ? '+' : v < 0 ? '−' : ''}${f(Math.abs(v))}</b>${u}</span>`; h += `<p class="versus">Against the original: ${r.hover_min && o.hover_min ? d(Math.round(r.hover_min) - Math.round(o.hover_min), String, ' min hover') : r.hover_min ? '' : '<b>cannot hover</b>'} ${d(Math.round(r.auw_g - o.auw_g), String, ' g')} ${d(+(r.twr - o.twr).toFixed(1), (v) => v.toFixed(1), ' thrust-to-weight')}</p>`; }
      const air = over.air || { alt_m: 0, temp_c: 15 };
      h += `<div class="grid"><div><h3>Swap any part</h3>${Object.keys(LISTS).map(sel).join('')}
        <div class="field"><label for="pay">Payload</label><div><input type="range" id="pay" min="0" max="${maxPay(b)}" step="${maxPay(b) / 100}" value="${c.payload}"><output for="pay">${kg(c.payload)}</output></div></div>
        <h3 class="gap">Where will you fly?</h3>
        <div class="field"><label for="alt">Altitude</label><div><input type="range" id="alt" min="0" max="9000" step="100" value="${air.alt_m}"><output for="alt">${air.alt_m} m above sea level</output></div></div>
        <div class="field"><label for="temp">Air temperature</label><div><input type="range" id="temp" min="-20" max="50" step="1" value="${air.temp_c}"><output for="temp">${air.temp_c} °C</output></div></div>
        ${over.air ? `<p class="note">The air there is ${Math.round(r.air * 100)}% as dense as standard air. ${r.hover_min ? `Hover time is ${mins(r)}, against ${mins(A.analyse(b, db, { parts: over.parts, payload_g: over.payload_g }))} in standard air.` : 'This build cannot hover there.'}</p>` : ''}
        <h3 style="margin-top:36px">Hover minutes against payload</h3>${chart(r)}</div>
      <div><h3>Will it work together?</h3><ul class="checks">${r.checks.map((k) => `<li>${icon(k.status)}<span class="st ${k.status}">${WORD[k.status]}</span><span>${esc(k.title)}<small>${esc(k.detail)}</small></span></li>`).join('')}</ul></div></div>
      <div class="block band"><h2>Where the weight goes</h2>${blocks(r)}<div class="scroll"><table><thead><tr><th>Part</th><th class="n">Qty</th><th>Weight</th></tr></thead><tbody>${r.lines.map((l) => `<tr><td>${link(l.label, l.link)}${l.estimate ? ' <small>(estimated)</small>' : ''}</td><td class="n">${l.qty}</td><td><div class="bar"><i style="width:${(l.total / heavy * 62).toFixed(1)}%"></i><span>${l.total ? Math.round(l.total) + ' g' : 'included'}</span></div></td></tr>`).join('')}</tbody><tfoot><tr><td>Takeoff weight</td><td></td><td>${Math.round(r.auw_g)} g</td></tr></tfoot></table></div></div>
      <div class="block"><h2>How it connects</h2>${G.swapped ? '<p class="note">You changed a board or the frame. The drawing shows the usual connections, so check every plug and pin in the manuals of your own parts.</p>' : ''}<p class="key"><span><i class="p"></i>Main power</span><span><i></i>Signal and low power</span></p><div class="scroll">${D.wiring(G.wiring.map((w) => { const t = w[2].split('. ')[0]; return [w[0], w[1], t.length > 64 && t.lastIndexOf(', ', 64) > 0 ? t.slice(0, t.lastIndexOf(', ', 64)) : t]; }))}</div><details><summary>Every connection as a list</summary><ul>${G.wiring.map((w) => `<li><b>${esc(w[0])}</b> to <b>${esc(w[1])}</b>: ${esc(w[2])}</li>`).join('')}</ul></details></div>`;
      const used = [c.frame, c.motor, c.esc, c.fc, c.battery].filter(Boolean);
      sources = used.flatMap((p) => p.sources);
      h += `<details><summary>Notes on these parts</summary><ul>${used.filter((p) => p.notes).map((p) => `<li><b>${esc(p.name)}:</b> ${esc(p.notes)}</li>`).join('')}</ul></details>`;
    } else {
      h += `<h3 style="margin-top:22px">${link(b.kit.name, b.kit.sources[0])}</h3><div class="scroll"><table><tbody>${b.kit.facts.map((f) => `<tr><th>${esc(f[0])}</th><td>${link(f[1], f[2])}</td></tr>`).join('')}</tbody></table></div>`;
      if (b.links) h += `<p>${b.links.map((l) => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join(' · ')}</p>`;
      sources = b.kit.sources;
    }
    if (R0) h += shopping(R0);
    const did = PL.store.get('steps:' + b.id, []);
    h += `<div class="block"><h2>Build it in this order</h2><p class="prog" id="prog"></p><ol class="steps">${G.setup.map((x) => { const d = A.docs(b, x, G.flies); return `<li${did.includes(x) ? ' class="done"' : ''}><label><input type="checkbox" data-step="${esc(x)}"${did.includes(x) ? ' checked' : ''}>${esc(x)}</label>${d.length ? `<small class="docs">ArduPilot docs: ${d.map((q) => `<a href="${q.url}">${esc(q.name)}</a>`).join(', ')}</small>` : ''}</li>`; }).join('')}</ol><p class="note">The <a href="guide.html#test">nine tests before you fly</a> are explained in the guide.</p></div>
      <div class="block duo"><div><h3>Why this combination</h3>${list(G.why, 'ul')}</div><div><h3>Mistakes to avoid</h3>${list(G.mistakes, 'ul')}</div><div><h3>Other options</h3><ul>${b.alternatives.map((a) => `<li><b>${link(a[0], a[2])}:</b> ${esc(a[1])}</li>`).join('')}</ul></div></div>
      <details><summary>Sources (${new Set(sources).size})</summary><ul class="src-list">${srcs([...new Set(sources)])}</ul></details>`;
    $('#build').innerHTML = h;
    document.querySelectorAll('#build select').forEach((s) => s.onchange = () => {
      const k = s.dataset.k; if (cur.parts[k] === s.value) delete over.parts[k]; else over.parts[k] = s.value;
      if (k === 'motor') delete over.parts.prop;
      if (stage) { stage.rebuild(cur, over.parts); if (fleet) setFleet(false); }
      save(); render('s-' + k);
    });
    // While a slider moves, only its label changes. A full redraw would replace the slider under the visitor's finger and end the drag.
    const live = (el, text) => { const q = A.analyse(b, db, over); el.nextElementSibling.textContent = `${text}: ${q.hover_min ? mins(q, true) + ' min' : 'cannot hover'}`; };
    const pay = $('#pay'); if (pay) { pay.oninput = () => { over.payload_g = Number(pay.value); live(pay, kg(over.payload_g)); }; pay.onchange = () => { save(); render('pay'); }; }
    ['alt', 'temp'].forEach((k) => { const el = $('#' + k); if (el) { el.oninput = () => { over.air = { alt_m: +$('#alt').value, temp_c: +$('#temp').value }; if (!over.air.alt_m && over.air.temp_c === 15) delete over.air; live(el, k === 'alt' ? `${el.value} m` : `${el.value} °C`); }; el.onchange = () => { save(); render(k); search(); }; } });
    progress(); if (R0) bindShop(R0);
    document.querySelectorAll('[data-step]').forEach((t) => t.onchange = () => { const L = [...document.querySelectorAll('[data-step]:checked')].map((q) => q.dataset.step); PL.store.set('steps:' + cur.id, L); t.closest('li').classList.toggle('done', t.checked); progress(); });
    $('#share').onclick = async () => { save(); try { await navigator.clipboard.writeText(location.href); $('#share').textContent = 'Link copied'; } catch (e) { $('#share').textContent = 'Copy it from the address bar'; } };
    $('#card').onclick = card;
    if ($('#reset')) $('#reset').onclick = () => { delete over.air; pick(cur.id); if (stage) stage.rebuild(cur, {}); };
    const ch = $('.chart'); if (ch) hoverChart(ch);
    if (focus) document.getElementById(focus).focus();
  }

  function progress() { const all = document.querySelectorAll('[data-step]').length, n = document.querySelectorAll('[data-step]:checked').length; $('#prog').innerHTML = `<b>${n} of ${all} done.</b> ${n === all ? 'All steps ticked. Now log a real flight and tell us the time.' : 'Tick a step when you finish it. Your progress is saved in this browser.'}<i style="width:${n / all * 100}%"></i>`; }

  // ---- shopping list ----
  const CUR = ['₹', '$', '€', '£'], money = (n) => PL.store.get('cur', /-IN$/.test(navigator.language) ? '₹' : '$') + n.toLocaleString(undefined, { maximumFractionDigits: 2 });
  function shopping(r) {
    const price = PL.store.get('price', {}), got = PL.store.get('got:' + cur.id, []), c = PL.store.get('cur', /-IN$/.test(navigator.language) ? '₹' : '$');
    return `<div class="block" id="shop"><div class="head"><div><h2>Shopping list</h2><p>Type the prices you find in shops near you. They stay in this browser.</p></div><div class="acts"><label class="cur">Currency <select id="cur">${CUR.map((q) => `<option${q === c ? ' selected' : ''}>${q}</option>`).join('')}</select></label><button class="act" id="csv">Download list (CSV)</button></div></div>
      <div class="scroll"><table><thead><tr><th>Bought</th><th>Part</th><th class="n">Qty</th><th class="n">Price each</th><th class="n">Total</th></tr></thead><tbody>${PL.shop(r).map((l) => `<tr data-l="${esc(l.label)}" data-q="${l.qty}"><td><input type="checkbox" aria-label="Bought ${esc(l.label)}"${got.includes(l.label) ? ' checked' : ''}></td><td>${link(l.label, l.link)}</td><td class="n">${l.qty}</td><td class="n"><input type="number" min="0" step="any" inputmode="decimal" aria-label="Price of one ${esc(l.label)}" value="${price[l.label] || ''}"></td><td class="n"></td></tr>`).join('')}</tbody><tfoot><tr><td></td><td id="shop-n"></td><td></td><td></td><td class="n" id="shop-t"></td></tr></tfoot></table></div><p class="note">You also need a radio that matches the receiver, goggles that match the video system (for FPV), a balance charger, spare propellers, a soldering iron, hex drivers, a multimeter and a smoke stopper. Together these can cost as much as the drone.</p></div>`;
  }
  function bindShop(r) {
    const L = PL.shop(r), box = $('#shop'), rows = [...box.querySelectorAll('tr[data-l]')];
    const sum = () => { const price = PL.store.get('price', {}), t = PL.total(L, price); rows.forEach((q) => { const p = price[q.dataset.l]; q.lastElementChild.textContent = p ? money(p * q.dataset.q) : ''; q.classList.toggle('got', q.querySelector('[type=checkbox]').checked); }); $('#shop-n').textContent = t.priced < t.of ? `${t.priced} of ${t.of} parts have a price` : 'All parts priced'; $('#shop-t').textContent = t.priced ? money(t.sum) : ''; };
    box.oninput = (e) => {
      const q = e.target.closest('tr[data-l]');
      if (e.target.id === 'cur') PL.store.set('cur', e.target.value);
      else if (e.target.type === 'number') { const price = PL.store.get('price', {}), v = Number(e.target.value); if (v > 0) price[q.dataset.l] = v; else delete price[q.dataset.l]; PL.store.set('price', price); }
      else if (q) PL.store.set('got:' + cur.id, rows.filter((w) => w.querySelector('[type=checkbox]').checked).map((w) => w.dataset.l));
      sum();
    };
    $('#csv').onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + PL.csv(L, PL.store.get('price', {}), $('#cur').value)], { type: 'text/csv' })); a.href = u; a.download = cur.id + '-shopping-list.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
    sum();
  }

  // ---- goal finder ----
  const LOADS = [0, 100, 250, 500, 1000, 1500, 2000, 5000, 10000], CAPS = [[0, 'Any weight'], [1000, 'Under 1 kg'], [2000, 'Under 2 kg'], [4000, 'Under 4 kg'], [25000, 'Under 25 kg']];
  $('#ask').innerHTML = `<label>Carry <output id="a-load"></output><input type="range" id="f-load" min="0" max="${LOADS.length - 1}" value="3"></label><label>Hover for at least <output id="a-min"></output><input type="range" id="f-min" min="3" max="45" value="15"></label><label>Takeoff weight <select id="f-cap">${CAPS.map((c) => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label>`;
  let found = [], due = 0;
  function search() {
    const goal = { payload_g: LOADS[$('#f-load').value], minutes: +$('#f-min').value, max_g: +$('#f-cap').value, air: over.air }; $('#a-load').textContent = goal.payload_g ? kg(goal.payload_g) : 'nothing extra'; $('#a-min').textContent = goal.minutes + ' min'; $('#f-load').setAttribute('aria-valuetext', $('#a-load').textContent); clearTimeout(due);
    due = setTimeout(() => {
      const f = PL.find(A, builds, db, goal); found = f.hits.length ? f.hits : f.near ? [f.near] : [];
      const swaps = (h) => { const c = h.r.config, L = ['motor', 'prop', 'esc', 'battery'].filter((k) => h.parts[k]); return L.length ? 'Change: ' + L.map((k) => c[k].name).join(', ') : 'No changes needed'; }, warn = (h) => { const w = h.r.checks.filter((c) => c.status === 'warn').length, u = h.r.checks.filter((c) => c.status === 'unknown').length; return w || u ? `${w ? w + (w > 1 ? ' cautions' : ' caution') : ''}${w && u ? ', ' : ''}${u ? u + ' unknown' : ''}` : 'All checks OK'; };
      $('#found').innerHTML = `<p class="find-n">${f.hits.length ? `<b>${f.hits.length} aircraft can do it.</b> Lightest first` : f.near ? '<b>Nothing here can do that.</b> This one comes closest' : '<b>Nothing here can do that.</b> Try less payload or a higher weight limit'}${over.air ? `, at ${over.air.alt_m} m and ${over.air.temp_c} °C` : ''}. ${f.tried.toLocaleString()} combinations checked.</p><div class="hits">${found.map((h, i) => `<button data-i="${i}" style="--k:${HUE[h.build.id]}">${mini(h.build)}<b>${esc(h.build.name)}</b><span class="nums"><i>${mins(h.r, true).replace(' to ', '–')} min</i><i>${kg(h.r.auw_g)}</i></span><span>${esc(swaps(h))}</span><span>${warn(h)}</span><em>Open this build</em></button>`).join('')}</div>`;
    }, 140);
  }
  $('#ask').oninput = search;
  $('#found').onclick = (e) => { const t = e.target.closest('[data-i]'); if (!t) return; const h = found[t.dataset.i], load = LOADS[$('#f-load').value]; go(h.build.id); over.parts = { ...h.parts }; over.payload_g = load; if (stage) { stage.rebuild(cur, over.parts); stage.select(cur.id, true); } save(); render(); $('#build').scrollIntoView(); };

  const maker = window.AtlasMaker({
    A, P: PL, X, db, builds, HUE, esc, kg, mins, icon, mini, air: () => over.air, stage: () => stage,
    on(v) { making = v; if (v) { if (part) closePart(true); setFly(false); setExplode(false); if (fleet) setFleet(false); scrollTo({ top: 0, behavior: 'smooth' }); } $('#stage').classList.toggle('making', v); shown = -1; if (stage && stage.calm) { stage.state.nightT = v ? 1 : 0; $('#stage').classList.toggle('dark', v); } if (!v && stage) stage.ghost(null); shift(); },
    base(id) { if (cur.id !== id) { wipe(HUE[id]); pick(id); if (stage) stage.select(id); } else { over = { parts: {}, air: over.air }; if (stage) stage.rebuild(cur, {}); } },
    use(parts, payload, solid, pop) { over.parts = {}; Object.keys(parts).forEach((k) => { if (parts[k] !== (cur.parts[k] || null)) over.parts[k] = parts[k]; }); over.payload_g = payload; if (stage) { stage.ghost(solid); stage.rebuild(cur, over.parts); stage.ghost(solid, pop); } save(); render(); },
    fly() { setFly(true); },
  });
  document.querySelectorAll('[data-make]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); maker.open(); }; });

  function card() {
    const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), b = cur, F = 'system-ui,"Segoe UI",sans-serif';
    x.fillStyle = HUE[b.id]; x.fillRect(0, 0, W, H);
    const d = D.dims(b, db), parts = b.kind === 'parts', r = parts && A.analyse(b, db, over);
    const text = (s, px, py, size, col, wt) => { x.fillStyle = col; let z = size; do { x.font = `${wt || 400} ${z}px Archivo,${F}`; z--; } while (x.measureText(s).width > 690 && z > 14); x.fillText(s, px, py); };
    const K = '#101215'; x.font = `900 84px Archivo,${F}`; x.fillStyle = K; const words = b.name.split(' '), lines = ['']; words.forEach((q) => { const t = (lines[lines.length - 1] + ' ' + q).trim(); if (x.measureText(t).width > 560 && lines[lines.length - 1]) lines.push(q); else lines[lines.length - 1] = t; }); lines.slice(0, 2).forEach((l, i) => text(l, 56, 118 + i * 80, 84, K, 900));
    const y0 = 128 + Math.min(2, lines.length) * 80 - 40; text(b.tagline, 60, y0, 25, K, 550);
    const rows = parts ? [[kg(r.auw_g), 'ready to fly'], [mins(r), 'hover'], [r.twr.toFixed(1) + ':1', 'thrust-to-weight']] : (b.headline || []);
    rows.forEach((q, i) => { text(q[0], 60 + i * 182, y0 + 86, 40, K, 850); text(q[1], 60 + i * 182, y0 + 114, 19, K, 550); });
    x.fillStyle = K; x.fillRect(0, 492, W, 138);
    if (parts) [r.config.motor.name + ' + ' + r.config.prop.name, r.config.battery.name + ', ' + r.config.frame.name].forEach((s, i) => text(s, 60, 536 + i * 30, 22, '#fff', 600));
    text('Will It Hover · ' + (Object.keys(over.parts).length ? 'Calculated only' : proof[b.proof][0]) + ' · planning figures', 60, parts ? 604 : 566, 18, '#b9c0c7');
    const done = () => { const a = document.createElement('a'); a.download = b.id + '-spec-card.png'; a.href = cv.toDataURL('image/png'); a.click(); };
    if (stage) { setFleet(false); if (chapter) { const S = stage.state; if (told) stage.part(told = null); S.nightT = S.scanT = S.riseT = S.explodeT = 0; S.shift = innerWidth > 860 ? [.17, .02] : [0, -.08]; for (let i = 0; i < 30; i++) stage.frame(performance.now(), .1); } stage.frame(performance.now(), 0); const c = $('#gl'), cw = c.width, chh = c.height, wide = innerWidth > 860, sw = wide ? cw * .56 : cw, sh = Math.min(chh * .8, sw * 492 / 590), sx = wide ? cw * .44 : 0, sy = Math.max(0, chh * .5 - sh / 2 + chh * .02); x.save(); x.beginPath(); x.rect(600, 0, 600, 492); x.clip(); x.drawImage(c, sx, sy, sw, sh, 600, 0, 600, 492); x.restore(); return done(); }
    if (!d) return done();
    const s = Math.max(d.w, d.h) * 1.06, img = new Image();
    img.onload = () => { x.drawImage(img, 770, 115, 390, 390); done(); }; img.onerror = done;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="780" viewBox="${-s / 2} ${-s / 2} ${s} ${s}"><style>.arm{stroke:#e6eff5}.body,.motor{fill:#e6eff5}.prop{fill:#ff8a4c;fill-opacity:.2;stroke:#ff8a4c;stroke-width:${s / 200}}</style>${D.shape(d)}</svg>`);
  }

  const best = Math.max(...builds.map((b) => b.kind === 'parts' ? A.analyse(b, db).hover_min : 0));
  $('#wall').innerHTML = builds.map((b) => `<a href="#build=${b.id}" data-id="${b.id}" style="background:${HUE[b.id]}"><img src="assets/renders/${b.id}-art.jpg" width="1100" height="550" loading="lazy" alt=""><b>${esc(b.name)}</b><span>${esc(b.weight_label || 'Really flown')}</span></a>`).join('');
  $('#wall').onclick = (e) => { const t = e.target.closest('a'); if (t) { e.preventDefault(); go(t.dataset.id); scrollTo({ top: 0 }); } };
  $('#cmp').innerHTML = '<thead><tr><th>Build</th><th>Hover time</th><th class="n">Weight</th><th class="n">Thrust-to-weight</th><th>Level</th><th>Proof</th></tr></thead><tbody>' + builds.map((b) => {
    const r = b.kind === 'parts' && A.analyse(b, db);
    return `<tr data-id="${b.id}"><td><a href="#build=${b.id}">${esc(b.name)}</a></td><td>${r ? `<div class="bar" style="--k:${HUE[b.id]}"><i style="width:${(r.hover_min / best * 70).toFixed(1)}%"></i><span>${mins(r, true).replace(' to ', '–')} min</span></div>` : 'See build'}</td><td class="n">${esc(b.weight_label || 'Not recorded')}</td><td class="n">${r ? r.twr.toFixed(1) + ':1' : '-'}</td><td>${esc(b.level)}</td><td>${esc(proof[b.proof][0])}</td></tr>`;
  }).join('') + '</tbody>';
  $('#cmp').onclick = (e) => { const t = e.target.closest('tr[data-id]'); if (t) { e.preventDefault(); go(t.dataset.id); scrollTo({ top: 0 }); } };
  const RB = real.map((x) => A.real(x, db, builds)), RS = A.realSum(RB), two = (a, z) => a === z ? `${a}` : `${a} to ${z}`;
  $('#real-sum').textContent = `We set the calculator to the weight and battery of drones that other people built and timed. In ${RS.n} comparisons, ${RS.hit} match, ${RS.near} are within 15 %, and ${RS.off} is far off.`;
  $('#real-t').innerHTML = '<thead><tr><th>Drone</th><th class="n">Weight</th><th>They say</th><th>We calculate</th><th>Result</th></tr></thead><tbody>' + real.map((x, i) => {
    const q = RB[i], bad = Math.abs(q.gap) > 0.15;
    return `<tr><td><a href="${esc(x.link)}">${esc(x.name)}</a>${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td class="n" data-l="Weight">${x.auw_g ? `${x.auw_g} g` : 'Not given'}${q.own_g ? `<small>We estimate ${Math.round(q.own_g)} g</small>` : ''}</td><td data-l="They say">${two(...x.says)} min<small>${esc(x.how)}, from the ${esc(x.who)}</small></td><td data-l="We calculate">${two(Math.round(q.low), Math.round(q.high))} min</td><td data-l="Result" class="${bad ? 'off' : q.gap ? 'near' : 'hit'}">${q.gap ? `${Math.abs(q.gap * 100).toFixed(0)} % too ${q.gap > 0 ? 'high' : 'low'}` : 'Matches'}</td></tr>`;
  }).join('') + '</tbody>';
  $('#real-note').textContent = `Our own weight estimate was too high on all ${RS.heavy.length} drones where we could compare it, by ${RS.heavy[0]} to ${RS.heavy[RS.heavy.length - 1]} %. The result is measured from the nearest end of our range. ` + 'The motor and propeller are the closest size in our list, not always the same model. Makers do not say how empty their battery was at the end; we stop at 20 %. There is no tiny whoop here, because we have no thrust test for its motor. A few comparisons do not prove every build, so expect a difference of 15 % or more.';
  window.addEventListener('hashchange', () => { if (making) return; if (location.hash === '#make') return maker.open(); if (restore()) { render(); if (stage) { stage.rebuild(cur, over.parts); stage.select(cur.id); } const k = part; part = null; if (k) openPart(k); else closePart(true); scrollTo({ top: 0 }); } });
  if (Q.get('id')) cur = builds.find((b) => b.id === Q.get('id')) || cur;
  const wantMaker = location.hash === '#make'; restore(); search(); const way = window.AtlasFlight.route(() => mini(cur)); render(); way.build(); new MutationObserver(way.build).observe($('#build'), { childList: true }); boot().then(() => { if (wantMaker) maker.open(); });
})();
