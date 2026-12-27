// On-screen flight display with working transmitter sticks, and the waypoint route down the page.
(function () {
  const $ = (s) => document.querySelector(s), clamp = (v) => Math.max(-1, Math.min(1, v)), time = (t) => t.toFixed(1) + ' s';

  function flight(stage, land) {
    const box = $('#hud'), P = stage.pilot, keys = new Set(), held = [null, null], MAP = { KeyW: ['t', 1], KeyS: ['t', -1], KeyA: ['y', -1], KeyD: ['y', 1], ArrowUp: ['p', 1], ArrowDown: ['p', -1], ArrowLeft: ['r', -1], ArrowRight: ['r', 1] };
    box.innerHTML = `<div class="race"><div><b id="h-gate">1</b><span>gate of 8</span></div><div><b id="h-time">0.0 s</b><span>this lap</span></div><div><b id="h-best">None</b><span>best lap</span></div></div>
      <svg class="att" viewBox="-200 -120 400 240" aria-hidden="true"><g id="h-hor"><path d="M-170 0H-60M60 0H170M-40-40H40M-40 40H40M-26-80H26M-26 80H26"/></g><path class="me" d="M-46 0H-18L0 14 18 0H46"/></svg>
      <div class="aim" id="h-aim"><i></i><span></span></div><p class="say" id="h-say" role="status"></p>
      <div class="gauge l"><b id="h-speed">0</b><span>m/s</span></div><div class="gauge r"><b id="h-alt">0</b><span>m high</span></div>
      <div class="stick l" data-s="0"><div class="pad"><i></i></div><span class="k">W A S D</span><span>Climb and turn</span></div>
      <div class="stick r" data-s="1"><div class="pad"><i></i></div><span class="k">Arrow keys</span><span>Forward and sideways</span></div>
      <div class="hbtn"><button id="h-fpv" aria-pressed="false">Pilot view</button><button id="h-land">Land</button></div>`;
    const el = (id) => $('#h-' + id), sticks = [...box.querySelectorAll('.stick')], set = (e, v) => { if (e.textContent !== v) e.textContent = v; };
    let on = false, moved = false, sayT = 0, best = null; const say = (t, s = 2) => { el('say').textContent = t; el('say').classList.add('live'); sayT = performance.now() + s * 1000; };
    addEventListener('keydown', (e) => { if (!on) return; if (e.code === 'Escape') return land(); if (e.code === 'KeyC' && !e.repeat) return el('fpv').click(); if (MAP[e.code] && !e.ctrlKey && !e.metaKey) { keys.add(e.code); e.preventDefault(); } });
    addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
    sticks.forEach((s, i) => {
      const pad = s.firstChild, move = (e) => { const r = pad.getBoundingClientRect(); held[i] = [clamp((e.clientX - r.left - r.width / 2) / (r.width * .36)), clamp(-(e.clientY - r.top - r.height / 2) / (r.height * .36))]; };
      pad.onpointerdown = (e) => { pad.setPointerCapture(e.pointerId); move(e); e.preventDefault(); }; pad.onpointermove = (e) => { if (held[i]) move(e); }; pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = () => { held[i] = null; };
    });
    el('fpv').onclick = (e) => { const v = stage.fpv(); e.currentTarget.setAttribute('aria-pressed', !!v); e.currentTarget.textContent = v ? 'Chase view' : 'Pilot view'; e.currentTarget.blur(); }; el('land').onclick = land;
    let was = performance.now();
    return {
      set(v, touch) { on = v; moved = false; keys.clear(); held[0] = held[1] = null; if (v) { best = P.best = null; set(el('best'), 'None'); set(el('fpv'), 'Pilot view'); el('fpv').setAttribute('aria-pressed', false); say(touch ? 'Push the right stick up to go' : 'Hold the up arrow to go', 6); } },
      tick() {
        if (!on) return; const now = performance.now(), dt = Math.min(.05, (now - was) / 1000); was = now; const w = { t: 0, y: 0, p: 0, r: 0 };
        keys.forEach((k) => { w[MAP[k][0]] += MAP[k][1]; }); if (held[0]) [w.y, w.t] = held[0]; if (held[1]) [w.r, w.p] = held[1];
        const q = stage.stick; for (const k in w) q[k] += (w[k] - q[k]) * (1 - Math.exp(-dt * 11));
        sticks[0].querySelector('i').style.transform = `translate(${q.y * 34}px,${-q.t * 34}px)`; sticks[1].querySelector('i').style.transform = `translate(${q.r * 34}px,${-q.p * 34}px)`;
        set(el('gate'), String(P.next + 1)); set(el('time'), time(P.time)); set(el('speed'), (P.speed * stage.metres()).toFixed(1)); set(el('alt'), (P.y * stage.metres()).toFixed(1));
        el('hor').setAttribute('transform', `rotate(${(P.roll * 57.3).toFixed(1)}) translate(0 ${(P.pitch * -130).toFixed(1)})`);
        const i = stage.passed(); if (i >= 0) { if (P.next === 0) { set(el('best'), time(P.best)); say(best == null || P.best < best ? `Lap ${time(P.lap)}. Your best yet` : `Lap ${time(P.lap)}`, 3); best = P.best; } else say(`Gate ${i + 1}`, .8); }
        if (P.moved && !moved) { moved = true; sayT = 0; } if (now > sayT) el('say').classList.remove('live');
        // Marker for the next gate. It waits at the screen edge when the gate is out of view.
        const m = stage.marker(), out = m.behind || Math.abs(m.x) > .86 || Math.abs(m.y) > .62, k = out ? 1 / Math.max(Math.abs(m.x) / .86, Math.abs(m.y) / .62, .001) : 1, x = m.x * k, y = m.y * k, W = stage.state.w, H = stage.state.h, a = el('aim');
        a.style.transform = `translate(${((x + 1) / 2 * W).toFixed(1)}px,${((1 - y) / 2 * H).toFixed(1)}px)`; a.classList.toggle('out', out); a.firstChild.style.transform = `rotate(${Math.atan2(x * W, y * H).toFixed(2)}rad)`; set(a.lastChild, 'Gate ' + (P.next + 1));
      },
    };
  }

  // A drone that flies from section to section as the page scrolls. The stops are links.
  function route(icon) {
    const nav = $('#route'), main = $('main'); let stops = [], pos = 0, vel = 0, want = 0, busy = false, last = 0, mark = null;
    function build() {
      const H = [...main.querySelectorAll('h2')].filter((h) => h.offsetParent);
      nav.innerHTML = `<div class="line"><i></i></div><ol>${H.map((h, i) => `<li><button data-i="${i}"><span>${h.textContent.replace(/[&<>]/g, '')}</span></button></li>`).join('')}</ol><div class="me" aria-hidden="true">${icon()}</div>`;
      stops = H; mark = nav.querySelector('.me'); measure();
    }
    function measure() {
      if (!mark) return; const y = scrollY + innerHeight * .38, T = stops.map((h) => h.getBoundingClientRect().top + scrollY); let i = 0; while (i < T.length - 1 && y > T[i + 1]) i++;
      const end = i === T.length - 1 ? document.documentElement.scrollHeight - innerHeight * .62 : T[i + 1]; let f = Math.max(0, Math.min(1, (y - T[i]) / Math.max(1, end - T[i]))); if (i === T.length - 1) f = 0;
      want = T.length > 1 ? (i + f) / (T.length - 1) : 0; if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) want = 1; nav.classList.toggle('live', main.getBoundingClientRect().top < innerHeight * .55); nav.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === i)); if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(step); }
    }
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    function step(n) {
      const dt = Math.min(.033, (n - last) / 1000); last = n; if (still) { pos = want; vel = 0; } else { vel += ((want - pos) * 70 - vel * 13) * dt; pos += vel * dt; }
      const h = nav.clientHeight; mark.style.transform = `translateY(${(pos * h).toFixed(1)}px) scale(${(1 + Math.min(.3, Math.abs(vel) * .5)).toFixed(3)},${(1 - Math.min(.32, Math.abs(vel) * .7)).toFixed(3)})`; nav.querySelector('.line i').style.transform = `scaleY(${Math.max(0, pos).toFixed(4)})`;
      if (Math.abs(vel) > .0006 || Math.abs(want - pos) > .0006) requestAnimationFrame(step); else busy = false;
    }
    nav.onclick = (e) => { const b = e.target.closest('button'); if (b) stops[b.dataset.i].scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); };
    addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure); return { build };
  }
  window.AtlasFlight = { flight, route };
})();
