// The place the aircraft live in: sky, contour-map ground, landing pad, race gates and light trails.
// Lengths here are in "r", half the width of the current aircraft, so a whoop and a crop sprayer get the same course.
import * as THREE from './vendor/three.module.min.js';

const NOISE = `float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
float fb(vec2 p){ return n2(p) * .57 + n2(p * 2.03 + 7.1) * .28 + n2(p * 4.1 + 3.7) * .15; }`;

export const GATES = 8;
// Gate i: position, height and heading. The loop starts and ends over the landing pad.
export const gateAt = (i) => { const a = -(i + 1) / GATES * Math.PI * 2, R = 15 + (i === GATES - 1 ? 0 : Math.sin(i * 2.3) * 1.8); return { x: -15 + Math.cos(a) * R, z: Math.sin(a) * R, y: 2.6 + (i === GATES - 1 ? 0 : Math.sin(i * 1.7) * .7), yaw: -a }; };

export function createWorld(scene, sun) {
  const night = { value: 0 }, moon = new THREE.Color(), INK = new THREE.Color(0x101215), c = new THREE.Color(), haze = new THREE.Color(), white = new THREE.Color(0xffffff), dir = new THREE.Vector3(-.42, .2, -.88).normalize();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { n: night, c: { value: c }, z: { value: haze }, inv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, s: { value: dir }, t: { value: 0 } },
    vertexShader: 'uniform mat4 inv; uniform vec3 eye; varying vec3 d; void main(){ vec4 p = inv * vec4(position.xy, 1., 1.); d = p.xyz / p.w - eye; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `uniform vec3 c, z, s; uniform float t, n; varying vec3 d; ${NOISE}
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.), a = acos(clamp(dot(v, s), -1., 1.)), e = fwidth(a) + .0005;
        vec3 o = mix(z, c, smoothstep(0., .42, y)); vec2 q = v.xz / (y + .16);
        float k = fb(q * vec2(.55, 1.5) + vec2(t * .018, 0.)); o = mix(o, z, smoothstep(.5, .53, k) * .4 * smoothstep(.02, .16, y));
        o = mix(o, vec3(1), .16 * (1. - smoothstep(.17 - e, .17 + e, a))); o = mix(o, vec3(1), .55 * (1. - smoothstep(.105 - e, .105 + e, a)));
        if (n > .001) { // night: stars, a moon in the build's colour and a glow on the horizon
          vec3 b = mix(c * .13, vec3(.004, .005, .008), smoothstep(-.02, .34, y)); vec2 g = vec2(atan(v.x, v.z) * 80., v.y * 95.), f = fract(g) - .5; float r = h2(floor(g));
          b += step(.982, r) * smoothstep(.2, .0, length(f)) * (.45 + .4 * sin(t * 2. + r * 900.)) * smoothstep(.02, .2, y); b += c * .4 * exp(-a * 6.); b = mix(b, mix(c, vec3(1), .35), 1. - smoothstep(.105 - e, .105 + e, a)); o = mix(o, b, n); }
        gl_FragColor = vec4(o, 1.);
        #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const gg = new THREE.PlaneGeometry(300, 300, 200, 200); gg.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(gg, new THREE.ShaderMaterial({ fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    uniforms: { n: night, t: { value: 0 }, c: { value: c }, z: { value: haze }, o: { value: new THREE.Vector2() }, sc: { value: 1 } },
    vertexShader: `uniform vec2 o; uniform float sc; varying vec2 q; varying float d, h; varying vec3 w; ${NOISE}
      void main(){ vec3 p = position; q = p.xz; float m = smoothstep(33., 66., length(q - vec2(-10., 0.))), v = fb(q * .05 + o); h = m * (v * v * 30. + 1.5); p.y += h; w = p; vec4 mv = modelViewMatrix * vec4(p, 1.); d = length(mv.xyz) / sc; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 c, z; uniform float n, t; uniform vec2 o; varying vec2 q; varying float d, h; varying vec3 w; ${NOISE}
      void main(){ float m = smoothstep(.1, 2.5, h), k = mix(fb(q * .13 + o * 2.6) * 11., h * .62, m), e = fwidth(k), i = floor(k + .5), big = mod(i, 5.) < .5 ? 1.9 : 1.;
        float l = (1. - smoothstep(e * .45 * big, e * (.45 * big + .9), abs(k - i))) * (1. - smoothstep(.2, .55, e));
        vec3 a = mix(c * .9, mix(c, z, .42), clamp(fract(floor(k) * .37), 0., 1.) * .8); vec3 nm = normalize(cross(dFdy(w), dFdx(w))); if (nm.y < 0.) nm = -nm;
        a *= mix(1., .8 + .3 * clamp(dot(nm, normalize(vec3(-.6, .6, .5))), 0., 1.), m); a = mix(a, vec3(.005), l * (big > 1. ? .3 : .17));
        a = mix(a, z, 1. - exp(-d * d / 5200.));
        if (n > .001) { // night: contour lines glow, and a radar pulse runs out from the aircraft
          float R = mod(t * 7., 40.), pu = exp(-abs(length(q) - R) * .9) * (1. - R / 40.); vec3 b = vec3(.003, .004, .006) + c * (.01 + l * (big > 1. ? .75 : .2) + pu * (.05 + l * 2.)); a = mix(a, mix(b, c * .13, 1. - exp(-d * d / 5200.)), n); }
        gl_FragColor = vec4(a, 1.);
        #include <colorspace_fragment>
      }` })); ground.frustumCulled = false; ground.renderOrder = -5; scene.add(ground);

  // Landing pad: a compass ring with the true size of the aircraft written on it.
  const pc = document.createElement('canvas'); pc.width = pc.height = 1024; const px = pc.getContext('2d'), pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthWrite: false, toneMapped: false, fog: false })); pad.rotation.x = -Math.PI / 2; pad.renderOrder = -4; scene.add(pad);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.21, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false, fog: false })); disc.rotation.x = -Math.PI / 2; disc.renderOrder = -4.5; scene.add(disc);
  function drawPad(text) {
    const x = px; x.clearRect(0, 0, 1024, 1024); x.save(); x.translate(512, 512); x.strokeStyle = x.fillStyle = '#fff';
    x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 400, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 440, 0, 7); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 72; i++) { x.save(); x.rotate(i * Math.PI / 36); x.lineWidth = i % 6 ? 2 : 6; x.beginPath(); x.moveTo(0, -440); x.lineTo(0, i % 6 ? -455 : -466); x.stroke(); if (i % 6 === 0) { x.font = `${i % 18 ? 600 : 850} ${i % 18 ? 26 : 40}px Archivo`; x.fillText(i % 18 ? i * 5 : 'NESW'[i / 18], 0, -488); } x.restore(); }
    x.font = '750 34px Archivo'; for (const s of [0, Math.PI]) { x.save(); x.rotate(s); [...text].forEach((ch, i) => { x.save(); x.rotate((i - (text.length - 1) / 2) * -.058); x.fillText(ch, 0, 362); x.restore(); }); x.restore(); }
    x.restore(); pt.needsUpdate = true;
  }

  // Race gates.
  const course = new THREE.Group(), ink = new THREE.MeshStandardMaterial({ color: 0x14171b, roughness: .5 }), wh = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }), glow = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false });
  const gates = Array.from({ length: GATES }, (_, i) => {
    const q = gateAt(i), g = new THREE.Group(), H = 1.95, seg = 6, L = H * 2 / seg, bar = new THREE.BoxGeometry(L, .3, .3);
    for (let s = 0; s < 4; s++) for (let j = 0; j < seg; j++) { const m = new THREE.Mesh(bar, (j + s) % 2 ? wh : ink), t = -H + L * (j + .5); m.castShadow = true; if (s < 2) m.position.set(t, s ? H : -H, 0); else { m.position.set(s === 2 ? H : -H, t, 0); m.rotation.z = Math.PI / 2; } g.add(m); }
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 1, .12), ink), hh = Math.max(.05, q.y - H); p.scale.y = hh; p.position.set(s * H, -H - hh / 2, 0); g.add(p); }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(H * 2 - .3, H * 2 - .3), glow); g.add(f); g.userData = { f, pop: 0, ...q }; g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw; course.add(g); return g;
  });
  course.visible = false; scene.add(course);

  // Two ribbons of light from the outer edges of the aircraft.
  const N = 70, trails = [-1, 1].map((side) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), col = new Float32Array(N * 8), idx = []; for (let i = 0; i < N; i++) { const a = Math.pow(1 - i / (N - 1), 1.6); col.fill(1, i * 8, i * 8 + 8); col[i * 8 + 3] = col[i * 8 + 7] = a; if (i < N - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false })); m.frustumCulled = false; course.add(m); return { side, m, pos, pts: [] };
  });
  let due = 0;
  function trail(p, dt, power) {
    due += dt; const add = due > 1 / 60; if (add) due = 0;
    for (const t of trails) {
      const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), b = p.roll * t.side * .8, head = [p.x + cy * .82 * t.side, p.y + b, p.z - sy * .82 * t.side];
      if (!t.pts.length || Math.hypot(head[0] - t.pts[0][0], head[2] - t.pts[0][2]) > 4) t.pts = Array.from({ length: N }, () => head); else if (add) { t.pts.pop(); t.pts.unshift(head); } else t.pts[0] = head;
      t.pts.forEach((q, i) => { const w = .035 * (1 - i / N) + .004; t.pos.set([q[0], q[1] - w, q[2], q[0], q[1] + w, q[2]], i * 6); }); t.m.geometry.attributes.position.needsUpdate = true; t.m.material.opacity = power;
    }
  }
  const rim = new THREE.DirectionalLight(0xffffff, 1.5); scene.add(rim, rim.target);

  let sc = null; const hsl = {};
  return {
    haze, drawPad, trail, gates,
    pop(i) { gates[i].userData.pop = 1; },
    // color: current stage colour; x, r: where and how large the aircraft is; k: 0..1 how settled the camera is
    update({ cam, color, x, r, dt, clock, settle, fleet, fly, next, snap, look, dark = 0 }) {
      night.value = dark; ground.material.uniforms.t.value = clock;
      c.copy(color); color.getHSL(hsl, THREE.SRGBColorSpace); if (fleet) haze.copy(color).lerp(white, .5); else haze.setHSL(hsl.h + (hsl.h < .12 ? .035 : 0), hsl.s, Math.min(.86, hsl.l + (1 - hsl.l) * .4), THREE.SRGBColorSpace); haze.lerp(moon.copy(color).multiplyScalar(.13), dark); sc = sc == null || snap ? r : Math.exp(Math.log(sc) + (Math.log(r) - Math.log(sc)) * Math.min(1, dt * 3.2));
      sky.material.uniforms.t.value = clock; cam.updateMatrixWorld(); sky.material.uniforms.inv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld); sky.material.uniforms.eye.value.copy(cam.position);
      ground.position.set(look.x, -.004 * sc, 0); ground.scale.setScalar(sc); ground.material.uniforms.sc.value = sc; ground.material.uniforms.o.value.set(look.x * .012 + 1.7, 4.3);
      pad.position.set(x, -.002 * r, 0); pad.scale.setScalar(r); pad.material.opacity = fleet ? 0 : settle * .6; pad.visible = disc.visible = pad.material.opacity > .01; pad.material.color.copy(INK).lerp(color, dark); disc.position.set(x, -.003 * r, 0); disc.scale.setScalar(r); disc.material.opacity = pad.material.opacity * .2 * (1 - dark * .8); rim.intensity = 1.5 + dark * 7; rim.color.copy(white).lerp(color, dark * .8);
      rim.position.set(look.x + r * 3, r * 2.2, -r * 4); rim.target.position.copy(look);
      course.visible = fly > .02; course.position.set(x, 0, 0); course.scale.setScalar(r);
      if (course.visible) gates.forEach((g, i) => { const u = g.userData, on = i === next; u.pop = Math.max(0, u.pop - dt * 2.2); const grow = Math.max(.001, Math.min(1, fly * 1.7 - i * .06)); g.scale.setScalar(grow * (1 + (on ? .025 * Math.sin(clock * 5) : 0) + u.pop * .14)); u.f.visible = on || u.pop > 0; g.visible = i < GATES - 1 || next > 3 || u.pop > 0; });
      glow.opacity = .2 + .1 * Math.sin(clock * 5);
    },
  };
}

// Arcade flight. Sticks follow a real transmitter (mode 2): left is climb and turn, right is forward and sideways.
export function createPilot() {
  const P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, w: 0, roll: 0, pitch: 0, speed: 0, next: 0, time: 0, lap: 0, best: null, going: false, moved: false, passed: -1, max: 14, grip: 2, plane: false };
  const stick = { t: 0, y: 0, p: 0, r: 0 }, lerp = (a, b, k) => a + (b - a) * k, eas = (r, dt) => 1 - Math.exp(-r * dt);
  function reset(o) { Object.assign(P, { x: 0, y: 1.2, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, w: 0, roll: 0, pitch: 0, speed: 0, next: 0, time: 0, lap: 0, going: false, moved: false, passed: -1 }, o); }
  function step(dt) {
    const { t, y, p, r } = stick, any = Math.abs(t) + Math.abs(y) + Math.abs(p) + Math.abs(r) > .05; if (any) P.moved = P.going = true; P.passed = -1; if (P.going) P.time += dt;
    const thr = P.plane ? .62 + .38 * p : p, turn = Math.max(-1, Math.min(1, y + r * (.35 + .65 * Math.min(1, P.speed / P.max * 2)))); // the right stick also turns you once you move
    P.w = lerp(P.w, P.plane && !P.moved ? 0 : -turn * 1.75, eas(6, dt)); P.yaw += P.w * dt;
    const go = P.plane && !P.moved ? 0 : 1, f = thr * P.max * go * (p < 0 && !P.plane ? .6 : 1), s = P.plane ? 0 : r * P.max * .28, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), g = eas(P.grip, dt);
    P.vx = lerp(P.vx, -sy * f + cy * s, g); P.vz = lerp(P.vz, -cy * f - sy * s, g); P.vy = lerp(P.vy, t * 6, eas(4, dt));
    const d = Math.hypot(P.x + 10, P.z); if (d > 36) { const k = (d - 36) * 1.6 * dt; P.vx -= (P.x + 10) / d * k * 6; P.vz -= P.z / d * k * 6; if (d > 42) { P.x = (P.x + 10) * 42 / d - 10; P.z *= 42 / d; } }
    const ox = P.x, oz = P.z, oy = P.y; P.x += P.vx * dt; P.z += P.vz * dt; P.y += P.vy * dt; if (P.y < .7) { P.y = .7; P.vy = Math.max(0, P.vy); } if (P.y > 12) { P.y = 12; P.vy = Math.min(0, P.vy); }
    P.speed = Math.hypot(P.vx, P.vz); const ahead = (-sy * P.vx - cy * P.vz) / P.max;
    P.pitch = lerp(P.pitch, P.plane ? P.vy * .07 : -ahead * .3 - (f / P.max - ahead) * .4, eas(7, dt)); P.roll = lerp(P.roll, P.w * .32 * Math.min(1, .3 + P.speed / P.max) - (P.plane ? 0 : r * .16), eas(7, dt));
    const q = gateAt(P.next), side = (x, z) => (x - q.x) * -Math.sin(q.yaw) + (z - q.z) * -Math.cos(q.yaw), a = side(ox, oz), b = side(P.x, P.z);
    if (a < 0 && b >= 0) { const k = a / (a - b), x = lerp(ox, P.x, k) - q.x, z = lerp(oz, P.z, k) - q.z, across = x * Math.cos(q.yaw) - z * Math.sin(q.yaw), up = lerp(oy, P.y, k) - q.y; if (Math.abs(across) < 2 && Math.abs(up) < 2) { P.passed = P.next; P.next = (P.next + 1) % GATES; if (P.next === 0) { P.lap = P.time; P.best = P.best == null ? P.time : Math.min(P.best, P.time); P.time = 0; } } }
  }
  return { P, stick, step, reset };
}
