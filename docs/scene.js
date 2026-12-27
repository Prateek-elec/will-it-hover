// Real-time 3D models, generated from the parts data. 1 unit = 100 mm, so every
// aircraft in the world is at true scale. Shapes are illustrative; sizes are data.
import * as THREE from './vendor/three.module.min.js';
import { kit, bake } from './parts3d.js';
import { createWorld, createPilot, gateAt } from './world.js';

const MM = 0.01, INK = 0x14171b;
// Outer motor diameter and body height in mm, battery L x W x H in mm (maker or shop listings).
const CAN = { 'axisflying-c206-2100': [26, 18], 'oddity-2006-2150': [25.6, 15], 'tmotor-p2207v2-1950': [28.1, 19], 'thobby-bf-2207-1950': [28.1, 19], 'hw-2807-1300': [34, 20.5], 'tmotor-3115-900': [37.5, 29], 'air2216ii-920': [28, 26], 'mn5008-340': [55.6, 28], 'hw-x6-plus': [82, 46] };
const PACK = { 'cnhl-6s-1300': [76, 47, 35], 'tattu-6s-1400': [78, 39, 42], 'gnb-6s-3000': [138, 44, 32], 'gnb-6s-3000-liion': [138, 44, 38], 'cnhl-6s-5000': [146, 56, 51], 'tattu-6s-10000': [182, 72, 52], 'hrb-4s-5000': [155, 48, 32], 'tattu-12s-16000': [224, 163, 90], 'tattu-12s-16000-hv': [229, 163, 90] };
export const COLORS = { 'whoop-75': '#ffd21f', 'cine-35': '#2fd3c0', 'freestyle-5': '#ff5b22', 'longrange-7': '#68b4ff', 'heavy-10': '#ff86ad', 'dev-500': '#b4e33d', 'endurance-16': '#bda0ff', 'agri-10l': '#4fd06a', 'foam-plane': '#ffb347', 'vtol-1200': '#ff7466' };

const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;

function weave() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const on = (i + j) % 4 < 2, g = x.createLinearGradient(i * 8, j * 8, on ? i * 8 + 8 : i * 8, on ? j * 8 : j * 8 + 8);
    g.addColorStop(0, on ? '#30353b' : '#17191d'); g.addColorStop(.5, on ? '#4a5058' : '#24282d'); g.addColorStop(1, on ? '#30353b' : '#17191d');
    x.fillStyle = g; x.fillRect(i * 8, j * 8, 8, 8);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createStage(canvas, { builds, db, onPick, onPart, onSub, onHover, still, manual }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!(still || manual), powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 2000);
  const bg = new THREE.Color(COLORS['freestyle-5']); scene.background = bg; scene.fog = new THREE.Fog(bg, 10, 100); scene.fog.color = bg;

  // Studio light panels, baked into an environment map for reflections.
  { const s = new THREE.Scene(); s.background = new THREE.Color(0x3a3f46);
    const panel = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(9, 4, 0, 8, 0, 7); panel(2, 8, -9, 2, 3, 6); panel(2, 8, 9, 3, -2, 4); panel(10, 1.2, 0, 1, -10, 5);
    const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(s, 0.03).texture; p.dispose(); }
  const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x667077, 0.9); scene.add(sun, sun.target, hemi);

  const tex = weave();
  const std = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  const M = {
    carbon: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: .4, roughness: .42, map: tex, clearcoat: .8, clearcoatRoughness: .18 }), dark: std(INK, 0.2, 0.5), steel: std(0xc9d0d6, 1, 0.25), pcb: std(0x10261d, 0.2, 0.55), pcb2: std(0x1b1f2e, 0.2, 0.5),
    chip: std(0x08090a, 0.3, 0.35), gold: std(0xe0a83a, 1, 0.3), pack: std(0x1d2126, 0.05, 0.45), white: std(0xf4f5f2, 0.02, 0.5), foam: std(0xf7f6f1, 0, 0.85), red: std(0xe32d1c, 0.05, 0.4), black: std(0x0b0c0e, 0.1, 0.6),
    duct: std(0x23272c, 0.05, 0.6), tank: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.62, depthWrite: false }), liquid: std(0x3aa0d8, 0, 0.2, { transparent: true, opacity: 0.85 }),
    lens: std(0x05060a, 0.9, 0.05), led: new THREE.MeshBasicMaterial({ color: 0xffffff }), copper: std(0xd0702c, .95, .3), rubber: std(0xb8443a, 0, .75), fet: std(0x15171a, .3, .4), tan: std(0xb08a5a, .2, .5), xt: std(0xf0b323, .05, .4), ceramic: std(0xd8c9a4, .05, .6), sensor: std(0x3a2f6b, .7, .12),
    imu: std(0x0b0d10, .3, .3, { emissive: new THREE.Color(0x35d0ff), emissiveIntensity: .4 }), glass: new THREE.MeshPhysicalMaterial({ color: 0x9fd4ff, metalness: 0, roughness: .03, transparent: true, opacity: .35, clearcoat: 1 }),
  };

  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (r, h, m, x, y, z, r2, seg = 40) => mesh(new THREE.CylinderGeometry(r2 == null ? r : r2, r, h, seg), m, x, y, z);
  const tube = (a, b, r, m) => { const v = new THREE.Vector3().subVectors(b, a), o = cyl(r, v.length(), m, 0, 0, 0, null, 20); o.position.addVectors(a, b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return o; };
  function plate(w, d, h, r, m) {
    const s = new THREE.Shape(), a = w / 2, b = d / 2; r = Math.min(r, a, b);
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.lineTo(a, -b + r); s.lineTo(a, b - r); s.lineTo(a - r, b); s.lineTo(-a + r, b); s.lineTo(-a, b - r); s.lineTo(-a, -b + r); s.closePath();
    const hole = new THREE.Path(); hole.absellipse(0, 0, a * .38, b * .3, 0, Math.PI * 2); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: h * .15, bevelThickness: h * .15, bevelSegments: 1, curveSegments: 20 }); g.rotateX(-Math.PI / 2);
    return mesh(g, m);
  }
  function prop(R, blades, pitchIn, carbon, dir) {
    const g = new THREE.Group(), N = 18, pos = [], idx = [], P = pitchIn * 25.4 * MM;
    for (let i = 0; i <= N; i++) {
      const f = i / N, r = R * (0.09 + 0.91 * f), ang = Math.min(0.75, Math.atan(P / (2 * Math.PI * r)));
      const ch = R * (carbon ? 0.15 : 0.24) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + f * 0.8)), .8) * (f > .93 ? 1 - (f - .93) * 9 : 1);
      for (let j = 0; j <= 4; j++) { const u = j / 4 - .42, cam = (0.25 - (j / 4 - .5) ** 2) * ch * .28; pos.push(r, -u * ch * Math.sin(ang) + cam, u * ch * Math.cos(ang) * dir); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    const m = carbon ? std(0x1a1d21, 0.3, 0.3, { side: THREE.DoubleSide }) : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    const spin = new THREE.Group(); for (let b = 0; b < blades; b++) { const o = mesh(bg, m); o.rotation.y = b * 2 * Math.PI / blades; spin.add(o); }
    spin.add(cyl(R * .1, R * .09, carbon ? M.dark : m), ...(R > .3 ? [cyl(R * .045, R * .13, M.steel, 0, R * .02, 0, null, 6)] : []));
    const blur = new THREE.Mesh(new THREE.RingGeometry(R * .12, R, 64), new THREE.MeshBasicMaterial({ color: carbon ? 0x15181c : 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.x = -Math.PI / 2;
    g.add(spin, blur); g.userData = { spin, blur, blade: m, base: m.opacity, dir }; return g;
  }
  function label(text, sub, accent) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#16191d'; x.fillRect(0, 0, 512, 160); x.fillStyle = accent; x.fillRect(0, 0, 26, 160); x.fillStyle = '#fff'; x.font = '800 74px Archivo,sans-serif'; x.fillText(text, 76, 86, 360); x.fillStyle = '#b9c0c7'; x.font = '500 38px Archivo,sans-serif'; x.fillText(sub, 78, 136, 360);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = std(0xffffff, 0.05, 0.45, { map: t }), u = t.clone(); u.center.set(.5, .5); u.rotation = Math.PI; m.userData.top = std(0xffffff, 0.05, 0.45, { map: u }); return m;
  }
  const P = kit({ M, mesh, box, cyl, tube, std, plate, prop, label });
  // Sizes not in the tables above are worked out: a motor from its stator size, a pack from its weight.
  const canOf = (m) => { if (CAN[m.id]) return CAN[m.id]; const q = /(?:^|\D)([1-8]\d)(\d\d)(\.5)?(?!\d)/.exec(m.name); return q ? [+q[1] + 6, +q[2] + 12] : [28, 20]; };
  const packDims = (b) => (PACK[b.id] || (b.weight_g && b.cells > 1 ? ((s) => [s * 2.6, s * 1.05, s * .95])(Math.cbrt(b.weight_g / 2.1 / 2.6) * 10) : b.cells > 1 ? [105, 36, 34] : [60, 14, 12])).map((v) => v * MM);
  const packLabel = (b, accent) => label(b.mah ? `${b.cells}S ${b.mah}` : `${b.cells}S LiPo`, b.mah ? 'mAh' + (b.c > 0 ? '  ' + b.c + 'C' : '') : `${(b.cells * 3.7).toFixed(1)} V`, accent);
  function battery(b, accent) { const [l, w, h] = packDims(b), g = P.battery(l, w, h, b.cells, packLabel(b, accent), !/^tattu-12s-16000/.test(b.id)); g.userData.h = h; g.userData.l = l; return g; }

  function propInfo(c) {
    const s = c ? c.prop.name : '', d = c ? c.prop.diameter_in : 45 / 25.4, q = /\d+(?:\.\d+)?x(\d+(?:\.\d+)?)/.exec(s), k = /(?:^|\D)\d\d(\d)(\d{1,2})(?!\d)/.exec(s), pitch = !c ? 1.1 : q ? +q[1] : k ? +(k[1] + '.' + k[2]) : d * .8;
    return { d, blades: /4-blade/.test(s) ? 4 : !c || /3-blade|x3$|x3 /.test(s) ? 3 : 2, pitch, carbon: /carbon|MFP|C10/.test(c ? c.prop.name : '') };
  }
  // One part, enlarged and ready to open. Scaled so its closed radius is 1.
  function closeUp(b, parts, kind) {
    const c = b.kind === 'parts' ? window.Atlas.resolve(b, db, { parts }) : null, C = new THREE.Color(COLORS[b.id]).multiplyScalar(.9), n = b.motors || 4;
    if (c) c.can = canOf(c.motor);
    const bat = c ? c.battery : { cells: b.cells || 1, mah: b.plane ? 0 : 580, c: 0 }, dims = packDims(bat), m = Math.max(...dims) / 3;
    const ctx = { c, C, n, legs: b.id === 'heavy-10', half: halfWing, vtol: !!b.vtol, info: b.plane ? { d: 10, blades: 2, pitch: 6, carbon: true } : propInfo(c), cells: bat.cells, dims: dims.map((v) => v / m), side: packLabel(bat, COLORS[b.id]), boxed: b.plane || !c || !c.fc || c.fc.id === 'pixhawk-6c', tubes: c && c.esc.type !== '4in1', whoop: !c, pin: b.id === 'whoop-75', ducted: !c || c.frame.ducted, PRr: c ? c.prop.diameter_in * 25.4 / c.frame.wheelbase_mm : .5575 };
    const L = P.LAB[kind === 'esc' && c && c.esc.type !== '4in1' ? 'escSingle' : kind](ctx), g = new THREE.Group(), inner = new THREE.Group(), box3 = new THREE.Box3(), size = new THREE.Vector3();
    L.subs.forEach((q, i) => { inner.add(q.o); q.base = q.o.position.clone(); q.x = q.xv = q.pop = 0; q.o.traverse((o) => { o.userData.sub = i; }); });
    const fit = (k) => { L.subs.forEach((q) => q.o.position.copy(q.base).addScaledVector(q.dir, k)); if (L.tick) L.tick(.3, k); inner.updateMatrixWorld(true); box3.makeEmpty(); L.subs.forEach((q) => { if (q.key !== 'pitch') box3.expandByObject(q.o); }); box3.getSize(size); return { c: box3.getCenter(new THREE.Vector3()), w: Math.hypot(size.x, size.z) / 2, h: size.y / 2 }; };
    const shut = fit(0), wide = fit(1), s = 1 / Math.max(shut.w, shut.h); if (L.extra) inner.add(L.extra);
    inner.scale.setScalar(s); g.add(inner); [shut, wide].forEach((q) => { q.c.multiplyScalar(s); q.w *= s; q.h *= s; });
    return Object.assign(L, { g, inner, shut, wide, kind, k: 0, v: 0, kT: 1 });
  }
  function make(b, parts) {
    const G = new THREE.Group(), pieces = [], props = [], accent = COLORS[b.id], C = new THREE.Color(accent).multiplyScalar(.9);
    // piece: object, explode direction (in units of model radius), text for the callout
    const add = (o, y, kind, name, info, dx = 0, dz = 0) => { G.add(o); pieces.push({ o, kind, base: o.position.clone(), dir: new THREE.Vector3(dx, y, dz), name, info, k: 0, v: 0, hv: 0 }); return o; };
    // Static groups are merged once built. The piece keeps its place in the list.
    const solid = (o) => { const p = o.position.clone(), q = o.rotation.clone(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); const g = bake(o); g.position.copy(p); g.rotation.copy(q); return g; };
    if (b.plane) { plane(b, G, add, props, C); return finish(); }
    const A = window.Atlas, c = b.kind === 'parts' ? A.resolve(b, db, { parts }) : null, n = b.motors;
    const wb = (c ? c.frame.wheelbase_mm : b.size_mm) * MM, R = wb / 2, PR = (c ? c.prop.diameter_in * 25.4 : b.prop_mm) * MM / 2;
    const can = c ? canOf(c.motor) : [14, 12], md = can[0] * MM, mh = can[1] * MM, tubeFrame = c && c.esc.type !== '4in1', agri = n === 6, ducted = !c || c.frame.ducted;
    const big = tubeFrame, split = !!c && !big && !ducted, bd = split && P.body(MM, P.stretch(c.frame.wheelbase_mm)), ax = split ? P.armAngle(c.frame) : Math.PI / 4, arm = agri ? .16 : big ? .08 : Math.max(.045, R * .062), th = big ? .02 : c ? .055 : .022;
    const ang = (i) => (n === 4 ? [ax, Math.PI - ax, Math.PI + ax, -ax][i] : i * 2 * Math.PI / n);
    const base = new THREE.Group(), hub = agri ? 2.1 : big ? .75 : c ? Math.max(.22, R * .24) : .15;
    for (let i = 0; i < n; i++) {
      const t = ang(i), x = Math.cos(t) * R, z = Math.sin(t) * R;
      if (big) { base.add(tube(new THREE.Vector3(Math.cos(t) * hub * .7, 0, Math.sin(t) * hub * .7), new THREE.Vector3(x, 0, z), arm, M.carbon)); base.add(cyl(md * .62, arm * 2.3, M.dark, x, 0, z)); const s = box(hub * .32, arm * 2.6, arm * 3, std(C, .5, .35), Math.cos(t) * hub * .85, 0, Math.sin(t) * hub * .85); s.rotation.y = -t; base.add(s); }
      else if (split) { const a = P.crossArm(R, .07, .06, Math.max(.18, md * .64), M.carbon, t), sx = Math.sign(x), sz = Math.sign(z), px = -Math.sin(t) * .02, pz = Math.cos(t) * .02; a.rotation.y = -t; base.add(a); [-1, 0, 1].forEach((q) => base.add(P.wire([[sx * .21, .105, sz * (.073 + q * .048)], [Math.cos(t) * .36 + q * px, .05, Math.sin(t) * .36 + q * pz], [Math.cos(t) * R * .6 + q * px, .043, Math.sin(t) * R * .6 + q * pz], [Math.cos(t) * (R - md * .55) + q * px, .045, Math.sin(t) * (R - md * .55) + q * pz]], .009, M.black))); }
      else { const a = P.arm(R, arm, th, md * .62, c ? M.carbon : std(C, .05, .45)); a.rotation.y = -t; base.add(a); [-1, 0, 1].forEach((q) => base.add(P.wire([[Math.cos(t) * hub * .8 - Math.sin(t) * q * arm * .5, th * .7, Math.sin(t) * hub * .8 + Math.cos(t) * q * arm * .5], [Math.cos(t) * R * .6 - Math.sin(t) * q * arm * .45, th * .8, Math.sin(t) * R * .6 + Math.cos(t) * q * arm * .45], [Math.cos(t) * (R - md * .55) - Math.sin(t) * q * arm * .3, th, Math.sin(t) * (R - md * .55) + Math.cos(t) * q * arm * .3]], c ? .013 : .006, q ? M.black : M.red))); }
      if (ducted) { const pts = [[1.04, -.16], [1.13, -.16], [1.13, .2], [1.09, .26], [1.04, .2], [1.04, -.16]].map((p) => new THREE.Vector2(p[0] * PR, p[1] * PR)); base.add(mesh(new THREE.LatheGeometry(pts, 56), c ? M.duct : std(C, .05, .45), x, th + mh * .75, z)); }
      const led = mesh(new THREE.SphereGeometry(Math.max(.02, arm * .32), 12, 8), z > .01 ? new THREE.MeshBasicMaterial({ color: 0xff2a1a }) : M.led, x * .8, -arm * .3 - th * .4, z * .8); led.castShadow = false; base.add(led);
    }
    let top;
    if (!big) {
      const len = hub * (c ? 3.4 : 2.6), w = hub * 1.75; if (split) base.add(bd.low, bd.deck); else base.add(plate(w, len, th * .6, hub * .35, c ? M.carbon : std(C, .05, .45)));
      const e = add(split && /30\.5/.test(c.esc.mount) ? P.escStack(.44, c.esc.id === 'sb-bls-60') : c ? P.esc(split ? .32 : Math.min(w * .95, .42)) : P.fc(Math.min(w * .95, .3)), .32, c ? 'esc' : 'aio', c ? c.esc.name : 'Matrix 1S board', c ? `${c.esc.cont_a} A per motor` : 'Controller, ESC, radio and video in one'); e.position.y = split ? .085 : th + .06; pieces.at(-1).base.copy(e.position);
      if (c && c.fc) { const f = add(split && c.fc.mount === '30.5x30.5' ? P.fcStack(.394) : P.fc(split ? .3 : .38), .62, 'fc', c.fc.name, 'Flight controller'); f.position.y = split ? .175 : th + .16; pieces.at(-1).base.copy(f.position); }
      top = split ? .27 : c ? th + .3 : th + .15;
      if (split) add(solid(P.G(bd.top, bd.posts, bd.screws)), .95, 'frame', c.frame.name, `${c.frame.wheelbase_mm} mm motor to motor`);
      else if (c) { const g = new THREE.Group(); g.add(plate(w * .92, len, .025, hub * .3, M.carbon)); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, q]) => g.add(cyl(.026, top - th, std(C, .7, .3), a * w * .36, -(top - th) / 2, q * len * .4, null, 14))); for (const [a, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(cyl(.04, .03, M.steel, a * w * .36, .04, q * len * .4, null, 6)); g.position.y = top; add(solid(g), .95, 'frame', c.frame.name, `${c.frame.wheelbase_mm} mm motor to motor`); }
      const camG = P.camera(c ? .1 : .055); camG.rotation.x = .35; const kz = (z) => .24 + (z - .24) * P.stretch(split ? c.frame.wheelbase_mm : 226); camG.position.set(0, split ? .12 : (th + top) / 2 + .02, split ? -kz(.58) : -len * .5); add(camG, .5, 'camera', 'Camera', 'Tilted for forward flight', 0, -.55);
      const al = .4 * Math.min(1, R), ant = new THREE.Group(); const a1 = P.antenna(al, C); a1.rotation.x = .75; ant.add(a1); ant.position.set(0, top, split ? kz(.79) : len * .46); add(ant, .75, 'antenna', 'Video antenna', 'Never power up without it', 0, .5);
      if (c) { const rx = P.receiver(.17); rx.rotation.y = -Math.PI / 2; rx.position.set(split ? 0 : w * .1, split ? .07 : th + .1, split ? kz(.64) : len * .4); add(rx, .28, 'receiver', 'Radio receiver', 'Hears your sticks', .1, .62); }
    } else {
      const low = plate(hub * 2, hub * 2.2, th * 1.5, hub * .4, M.carbon); low.position.y = -arm - th * 1.6; base.add(low); top = agri ? .55 : .3;
      const g = new THREE.Group(); g.add(plate(hub * 1.9, hub * 2.1, th * 1.4, hub * .4, M.carbon)); for (const [a, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(cyl(.035, top, std(C, .7, .3), a * hub * .7, -top / 2, q * hub * .75, null, 14)); for (const [a, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(cyl(.055, .05, M.steel, a * hub * .7, .05, q * hub * .75, null, 6)); g.position.y = top; add(solid(g), .42, 'frame', c.frame.name, `${c.frame.wheelbase_mm} mm motor to motor`);
      const fc = new THREE.Group(), s = agri ? .5 : .44; fc.add(box(s, .17, s * 1.6, M.dark), box(s * .7, .02, s, std(0xe8eaec, .3, .4), 0, .095, 0), box(s * .5, .022, s * .06, std(C, .1, .4), 0, .097, -s * .3)); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) fc.add(box(s * .16, .07, s * .06, M.white, (i - 2) * s * .19, .03, q * s * .8)); for (let i = 0; i < 4; i++) fc.add(P.wire([[(i - 1.5) * s * .19, .03, s * .82], [(i - 1.5) * s * .22, .02, s * 1.05], [(i - 1.5) * s * .3, -.12, s * 1.2]], .012, [M.black, M.red, M.white, M.gold][i])); fc.position.set(0, top + .13, agri ? -hub * .55 : -hub * .35); add(solid(fc), .72, 'fc', c.fc ? c.fc.name : 'Flight controller', 'Autopilot', 0, -.15);
      const gps = new THREE.Group(), mastH = agri ? 1.5 : .95; gps.add(cyl(.03, mastH, M.carbon, 0, mastH / 2, 0), P.at(P.gps(agri ? .42 : .26), 0, mastH, 0), cyl(.09, .06, M.dark, 0, .03, 0)); gps.position.set(hub * .6, top, hub * .75); add(solid(gps), .8, 'gps', 'GPS and compass', 'On a mast, away from power wires', .22, .3);
      const L = new THREE.Group(), H = agri ? 5.4 : b.id === 'dev-500' ? 2.15 : 2.6, sx = agri ? 3.1 : 1.2, sr = agri ? .13 : .075; for (const q of [1, -1]) { L.add(tube(new THREE.Vector3(q * hub * .6, 0, 0), new THREE.Vector3(q * sx, -H, 0), sr, M.carbon), tube(new THREE.Vector3(q * sx, -H, -sx * 1.1), new THREE.Vector3(q * sx, -H, sx * 1.1), sr, M.carbon)); for (const z of [-1, 1]) L.add(tube(new THREE.Vector3(q * sx, -H, z * sx * .9), new THREE.Vector3(q * sx, -H, z * sx * 1.12), sr * 1.7, M.black)); } const rx = P.receiver(agri ? .4 : .26); rx.position.set(-hub * .55, top + .06, hub * .5); add(rx, .6, 'receiver', 'Radio receiver', 'Hears your sticks', -.3, .2);
      for (const q of [1, -1]) L.add(box(sr * 3, sr * 4, sr * 4, M.dark, q * hub * .6, -sr, 0), box(sr * 3, sr * 3.4, sr * 4, M.dark, q * sx, -H, 0)); add(solid(L), -.32, 'gear', 'Landing gear', 'Keeps props and payload clear');
      if (agri) {
        const t = new THREE.Group(); t.add(mesh(new THREE.SphereGeometry(1.55, 40, 28), M.tank)); t.children[0].scale.set(1, .82, 1.1); const q = mesh(new THREE.SphereGeometry(1.44, 40, 28, 0, Math.PI * 2, Math.PI * .42, Math.PI * .58), M.liquid); q.scale.copy(t.children[0].scale); t.add(q, cyl(.5, .25, std(C, .1, .4), 0, 1.3, 0)); t.position.y = -1.75; t.add(cyl(.3, .5, M.dark, 0, -1.45, 0), P.wire([[.2, -1.5, 0], [.9, -1.2, .6], [1.2, .6, .9], [1.6, 1.5, .9]], .05, M.black)); add(t, -.5, 'tank', '10 L tank', '10 kg when full of water');
        for (let i = 0; i < n; i++) { const a = ang(i); base.add(tube(new THREE.Vector3(Math.cos(a) * R, -.1, Math.sin(a) * R), new THREE.Vector3(Math.cos(a) * R, -2, Math.sin(a) * R), .05, M.black), cyl(.14, .3, std(C, .2, .4), Math.cos(a) * R, -2.1, Math.sin(a) * R)); }
      } else if (c.payload || b.payload_g) { const g2 = new THREE.Group(); g2.add(box(.6, .5, .6, M.dark), cyl(.2, .3, M.black, 0, 0, -.42), cyl(.15, .02, M.lens, 0, 0, -.58)); g2.children[1].rotation.x = g2.children[2].rotation.x = Math.PI / 2; g2.position.y = -.5; const v = (x, y, z) => new THREE.Vector3(x, y, z); g2.add(box(1.1, .04, .5, M.carbon, 0, .4, 0)); for (const a of [1, -1]) { g2.add(tube(v(a * .5, .9, -1.2), v(a * .5, .9, 1.2), .05, M.carbon)); for (const q of [1, -1]) g2.add(cyl(.05, .14, M.rubber, a * .2, .32, q * .2), tube(v(a * .5, .4, q * .18), v(a * .5, .9, q * .18), .03, M.dark)); } add(solid(g2), -.35, 'payload', 'Payload', 'Camera or sensor'); }
    }
    if (!big && !split) for (const [a, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) base.add(cyl(.032, .03, M.steel, a * hub * .5, th * .9, q * hub * .5, null, 6));
    add(solid(base), 0, 'frame', big ? 'Arms' : 'Arms and bottom plate', c && !big ? 'The part you will replace most' : big ? 'Carbon tubes' : 'One-piece ducted frame');
    if (b.payload_g && !big) { const g = new THREE.Group(); g.add(box(.62, .42, .55, M.dark), cyl(.19, .3, M.black, 0, 0, -.4), cyl(.15, .02, M.lens, 0, 0, -.56)); g.children[1].rotation.x = g.children[2].rotation.x = Math.PI / 2; g.position.y = -.32; add(solid(g), -.4, 'payload', 'Payload', '1 kg camera or sensor'); const L = new THREE.Group(); for (let i = 0; i < n; i++) { const t = ang(i), v = (r, y) => new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r), f = v(R * .55, -.95); L.add(tube(v(R * .4, -.03), f, .045, M.carbon), mesh(new THREE.SphereGeometry(.07, 16, 12), M.black, f.x, f.y, f.z)); } add(solid(L), -.3, 'gear', 'Landing legs', 'Keep the payload off the ground'); }
    const bat = battery(c ? c.battery : { cells: 1, mah: 580, c: 0 }, accent), lift = agri ? .75 : 0; bat.position.y = c ? top + bat.userData.h / 2 + .04 : -.09; if (big) bat.position.y += agri ? .1 : .02; if (big && !agri) bat.position.set(0, -bat.userData.h / 2 - .1, 0);
    if (agri) bat.position.z = hub * .25; if (b.id === 'endurance-16' || b.id === 'heavy-10') { const pay = pieces.find((p) => p.kind === 'payload'); if (pay && big) { pay.o.position.y = -1.1; pay.base.copy(pay.o.position); } }
    add(bat, !c ? -.7 : big && !agri ? -.18 : 1.35 + lift * .1, 'battery', c ? c.battery.name : '1S battery', c ? `${(c.battery.cells * 3.7 * c.battery.mah / 1000).toFixed(0)} Wh, ${c.battery.weight_g} g` : '550-580 mAh');
    for (let i = 0; i < n; i++) {
      const t = ang(i), x = Math.cos(t) * R, z = Math.sin(t) * R, y0 = big ? arm * 1.15 : th / 2, m = P.motor(md, mh, C, { pin: !c, poles: c && c.motor.poles === 28 ? 28 : 14, slots: c && c.motor.poles === 28 ? 24 : 12 }); m.position.set(x, y0, z); m.rotation.y = -t + Math.PI;
      if (big) { const l = agri ? .75 : .44, e = P.escSingle(l); e.position.set(Math.cos(t) * (agri ? R - md * .9 : hub * 1.5), -arm - l * .1, Math.sin(t) * (agri ? R - md * .9 : hub * 1.5)); e.rotation.y = -t; add(e, -.12, 'esc', i === n - 1 ? c.esc.name : null, c.esc.type === 'integrated' ? 'Built into the motor unit' : `${c.esc.cont_a} A, one per motor`); }
      add(m, .42, 'motor', i === n - 1 ? (c ? c.motor.name : '1102 motor') : null, c ? `${c.motor.weight_g} g each` : '21000KV');
      const { blades, pitch, carbon } = propInfo(c);
      const p = prop(PR, blades, pitch, carbon, i % 2 ? 1 : -1); p.position.set(x, y0 + mh + PR * .045, z); p.userData.spin.rotation.y = i * 1.1; props.push(p); p.userData.bell = m.userData.bell;
      add(p, .74, 'prop', i === n - 1 ? (c ? c.prop.name : 'Gemfan 45 mm 3-blade') : null, c ? `${c.prop.diameter_in} inch` : '45 mm');
    }
    return finish();
    function finish() { const bb = new THREE.Box3().setFromObject(G), s = bb.getSize(new THREE.Vector3()); G.userData = { pieces, props, id: b.id, size: Math.round((b.plane ? 3 : wbR()) * 200), r: Math.max(s.x, s.z) / 2, min: bb.min.y, h: s.y, R: b.plane ? 3 : wbR() }; return G; }
    function wbR() { return b.plane ? 3 : (b.kind === 'parts' ? window.Atlas.resolve(b, db, { parts }).frame.wheelbase_mm : b.size_mm) * MM / 2; }
  }

  function halfWing(span, root, tip, sweep, t) { const s = new THREE.Shape(); s.moveTo(0, -root / 2); s.lineTo(span, -tip / 2 + sweep); s.lineTo(span, tip / 2 + sweep); s.lineTo(0, root / 2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: t * .5, bevelThickness: t * .4, bevelSegments: 4 }); g.rotateX(Math.PI / 2); return g; }
  function plane(b, G, add, props, C) {
    const v = b.vtol, W = (v ? 1200 : 1000) * MM, body = v ? M.foam : M.foam, acc = std(C, .05, .5);
    const fus = new THREE.Group();
    if (v) { const pts = [[0, -4.2], [.28, -4], [.58, -3.2], [.7, -2], [.68, -.4], [.42, 1.2], [.2, 3], [.14, 6]].map((p) => new THREE.Vector2(p[0], p[1])); const f = mesh(new THREE.LatheGeometry(pts, 40), body); f.rotation.x = Math.PI / 2; f.scale.set(1, 1, 1.05); fus.add(f, box(.5, .06, 1.3, M.dark, 0, .62, -2.1)); }
    else { fus.add(box(.9, .9, 4.2, body, 0, 0, -.9), box(.45, .45, 3.2, body, 0, .1, 2.7), box(.92, .3, 1.4, acc, 0, .35, -2.2)); }
    if (!v) fus.add(box(.93, .02, .04, M.dark, 0, .5, -1.5), box(.93, .02, .04, M.dark, 0, .5, -2.9)); else fus.add(P.at(P.gps(.24), 0, .5, 1.4)); add(fus, 0, 'fuselage', 'Fuselage', v ? 'EPP foam' : 'Foam board, scratch-built');
    const half = halfWing;
    const wing = new THREE.Group(), hw = W / 2; for (const q of [1, -1]) { const w = mesh(half(hw, 2.1, v ? 1.35 : 2.1, v ? .3 : 0, .16), body); w.scale.x = q; w.material = body.clone(); w.material.side = THREE.DoubleSide; wing.add(w, box(hw * .5, .1, .42, acc, q * hw * .62, -.02, v ? .92 : .9), box(.5, .19, 1.5, acc, q * (hw - .35), -.02, v ? .28 : 0)); }
    wing.position.set(0, v ? .35 : .62, -1); for (const q of [1, -1]) wing.add(box(.22, .1, .26, std(0x2456c8, .1, .4), q * hw * .5, -.2, .35), P.wire([[q * hw * .5, -.26, .4], [q * hw * .52, -.22, .65], [q * hw * .55, -.1, .9]], .012, M.steel)); add(wing, .55, 'wing', 'Wing', v ? '1200 mm span' : 'High wing, for stability');
    const tail = new THREE.Group(); for (const q of [1, -1]) { const w = mesh(half(v ? 1.9 : 1.7, 1.1, .8, .15, .08), body.clone()); w.material.side = THREE.DoubleSide; w.scale.x = q; tail.add(w); } const fin = mesh(half(1.5, 1.2, .8, .35, .08), acc.clone()); fin.material.side = THREE.DoubleSide; fin.rotation.z = Math.PI / 2; tail.add(fin); tail.position.set(0, .2, v ? 5.2 : 3.8); add(tail, .25, 'tail', 'Tail', 'Pitch and yaw control', 0, .5);
    const fc = new THREE.Group(); fc.add(P.at(P.fc(.55), 0, 0, 0)); fc.position.set(0, .2, -1.2); add(fc, .3, 'fc', v ? 'HEEWING FX-405' : 'SpeedyBee F405 Wing', 'ArduPilot autopilot', 0, -.1);
    const bat = battery({ id: v ? 'cnhl-6s-5000' : 'none', cells: b.cells, mah: 0, c: 0 }, COLORS[b.id]); bat.position.set(0, 0, -2.4); add(bat, -.35, 'battery', `${b.cells}S battery`, 'Position sets the centre of gravity', 0, -.25);
    const put = (x, y, z, r, tilt, name) => { const g = new THREE.Group(), m = P.motor(.34, .3, C), p = prop(r, 2, 6, true, x > 0 ? 1 : -1); p.position.y = .33; p.userData.bell = m.userData.bell; g.add(m, p); g.position.set(x, y, z); g.rotation.x = tilt; props.push(p); add(g, tilt ? 0 : .4, v && x ? 'tiltmotor' : 'motor', name, v ? '10x6 prop' : '2-blade prop', 0, tilt ? -.35 : 0); };
    if (v) { for (const q of [1, -1]) { wing.add(tube(new THREE.Vector3(q * 2.7, -.1, .6), new THREE.Vector3(q * 2.7, -.1, -1.9), .11, M.carbon)); put(q * 2.7, .35, -2.9, 1.27, 0, q > 0 ? 'Tilting front motor' : null); } put(0, .5, 2.9, 1.27, 0, 'Rear lift motor'); } else put(0, 0, -3.05, 1.2, -Math.PI / 2, '1000KV motor');
  }

  // World: everything stands on one floor, in order of size.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600), new THREE.ShadowMaterial({ opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const world = createWorld(scene), { P: pilot, stick, step: flyStep, reset: flyReset } = createPilot(); scene.fog.color = world.haze;

  const items = {}; let X = 0;
  builds.forEach((b) => { const g = make(b), r = g.userData.r; X += r; g.position.x = g.userData.home = X; g.userData.label = `${b.name}   ${b.plane ? 'about ' + (b.vtol ? 1200 : 1000) + ' mm wingspan' : g.userData.size + ' mm motor to motor'}`; X += r + Math.max(.7, r * .55); place(g); scene.add(g); items[b.id] = g; });
  const total = X;
  function place(g) { g.userData.y0 = -g.userData.min; g.position.y = g.userData.y0; g.traverse((o) => { o.userData.id = g.userData.id; }); g.userData.pieces.forEach((p) => p.o.traverse((o) => { o.userData.kind = p.kind; })); g.userData.props.forEach((p) => p.traverse((o) => { o.userData.kind = 'prop'; })); }
  function rebuild(b, parts) { parts0[b.id] = parts; const old = items[b.id], g = make(b, parts); g.position.x = g.userData.home = old.userData.home; g.userData.label = old.userData.label; place(g); scene.remove(old); old.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); scene.add(g); items[b.id] = g; if (todo && todo.it === old) todo = null; if (S.ghost && b.id === S.id) paint(); }
  // Builder: parts not chosen yet are drawn as a glowing blueprint. Their solid meshes move to a layer the camera does not see.
  function paint() { const it = items[S.id]; it.userData.pieces.forEach((p) => { const on = !S.ghost || S.ghost.has(p.kind); p.o.traverse((o) => { if (o.isMesh) o.layers.set(on ? 0 : 1); else if (o.isLineSegments) o.visible = !on; }); }); if (S.ghost) wires(S.id); }
  function ghost(set, pop) { const was = S.ghost; S.ghost = set ? new Set(set) : null; S.cool = !!set; if (!set && !was) return; paint(); if (pop && !calm) items[S.id].userData.pieces.forEach((p, i) => { if (pop === true || pop.includes(p.kind)) { p.k = 1.1 + (i % 4) * .12; p.v = 0; } }); }

  // Downwash particles for fly mode.
  const NP = 420, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), seed = Array.from({ length: NP }, () => [Math.random(), Math.random(), Math.random()]); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const wash = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0 })); wash.frustumCulled = false; scene.add(wash);

  // X-ray: a scan line moves down the aircraft. Above it only the edges of every part are drawn.
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6); renderer.clippingPlanes = [cut];
  const wireMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { y: { value: 0 }, r: { value: 1 }, c: { value: bg } }, vertexShader: 'varying float h; void main(){ vec4 w = modelMatrix * vec4(position, 1.); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform float y, r; uniform vec3 c; varying float h; void main(){ if (h < y) discard; float b = exp(-(h - y) / (r * .09)); gl_FragColor = vec4(mix(c, vec3(1), .25 + b * .75), .34 + b * .66);
    #include <colorspace_fragment>
    }` });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: bg } }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 c; varying vec2 q; void main(){ float d = length(q), e = fwidth(d); vec2 g = abs(fract(q * 9.) - .5), f = fwidth(q * 9.); float l = max(1. - smoothstep(0., f.x * 1.3, .5 - g.x), 1. - smoothstep(0., f.y * 1.3, .5 - g.y)), rim = 1. - smoothstep(0., e * 2.5, abs(d - .97)); float a = (.07 + l * .2) * smoothstep(1., .3, d) + rim * .9; if (d > 1.) discard; gl_FragColor = vec4(mix(c, vec3(1), .3), a);
    #include <colorspace_fragment>
    }` })); beam.rotation.x = -Math.PI / 2; beam.visible = false; beam.frustumCulled = false; scene.add(beam);
  // Edge lines are worked out a few parts per frame, ahead of time, so scrolling never stutters.
  let todo = null;
  function wires(id) { const it = items[id]; if (!it || it.userData.wires || todo && todo.it === it) return; const list = []; it.userData.pieces.forEach((p) => p.o.traverse((o) => { o.userData.kind = o.userData.kind || p.kind; })); it.traverse((o) => { if (o.isMesh && o.geometry.type !== 'RingGeometry') list.push(o); }); todo = { it, list, out: [] }; }
  function wireStep() {
    if (!todo) return; const end = performance.now() + (S.ghost ? 9 : 4);
    while (todo.list.length && performance.now() < end) { const o = todo.list.pop(), w = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 34), wireMat); w.raycast = () => {}; w.visible = !!S.ghost && todo.it === items[S.id] && !S.ghost.has(o.userData.kind); o.add(w); todo.out.push(w); }
    if (!todo.list.length) { todo.it.userData.wires = todo.out; todo.it.userData.wireOn = false; todo = null; }
  }

  const S = { night: 0, nightT: 0, scan: 0, scanT: 0, rise: 0, riseT: 0, id: null, mode: 'build', explode: 0, explodeT: 0, fly: 0, flyT: 0, yaw: .7, pitch: .19, yd: 0, pd: 0, land: 0, chase: 0, fpv: 0, fpvT: 0, ts: null, from: null, t: 1, shift: [0, 0], fit: 1.08, zoom: 1, zoomT: 1, w: 1, h: 1, spin: true, col: bg.clone(), part: null, burst: 0, burstV: 0, open: 0, openV: 0, openT: 0, sub: -1, hover: null, px: 0, py: 0, sx: 0, sy: 0 };
  let labs = [], parts0 = {};
  const calm = still || matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Damped spring: value and velocity live on the object.
  const spring = (o, k, v, to, dt, stiff = 90, damp = 13) => { if (calm) { o[k] = to; o[v] = 0; return; } const h = Math.min(dt, .033); for (let i = 0; i < 2; i++) { o[v] += ((to - o[k]) * stiff - o[v] * damp) * h / 2; o[k] += o[v] * h / 2; } };
  const view = { p: new THREE.Vector3(), d: 10 };
  const goal = () => {
    const wide = S.w / S.h, half = Math.tan(cam.fov * Math.PI / 360);
    if (S.mode === 'fleet') return { p: new THREE.Vector3(total / 2, 6.5, 0), d: Math.max(total * .53 / (half * wide), 26) };
    if (S.part && labs.length) {
      const q = labs.at(-1), x = items[S.id].userData.home, R = items[S.id].userData.r * .55, o = S.openT, w = lerp(q.shut.w, q.wide.w, o), h = lerp(q.shut.h, q.wide.h, o), big = S.w > 860;
      return { p: new THREE.Vector3(x + lerp(q.shut.c.x, q.wide.c.x, o) * R, R * 1.7 + lerp(q.shut.c.y, q.wide.c.y, o) * R, lerp(q.shut.c.z, q.wide.c.z, o) * R), d: R * Math.max(w * 1.12 / (half * wide * (big ? .5 : .86)), (h * 1.05 + w * .3) / (half * (big ? (S.h < 780 ? .44 : .54) : .25))) };
    }
    const u = items[S.id].userData, room = S.w > 860 ? .54 : .9, room2 = S.w > 860 ? .72 : .44, e = S.explodeT, tall = u.h / 2 + u.R * e * (1.0);
    return { p: new THREE.Vector3(u.home, u.h * .5 + e * u.R * (u.id === 'agri-10l' ? .5 : .45) + (calm ? S.flyT * u.r * .5 : 0), 0), d: Math.max(u.r * 1.08 / (half * wide * room), (tall + u.r * .42) / (half * room2)) / (e ? S.fit : 1) };
  };
  function fly() { S.from = { p: view.p.clone(), d: view.d, c: bg.clone() }; S.t = 0; S.col.set(S.mode === 'fleet' ? '#f3efe6' : COLORS[S.id]); if (still || matchMedia('(prefers-reduced-motion:reduce)').matches) S.t = 1; }
  function select(id, instant) { if (S.part) part(null); S.zoomT = 1; if (S.id !== id) { S.land = calm ? 0 : 1; world.drawPad(items[id].userData.label); } S.id = id; S.mode = 'build'; fly(); if (instant) { S.t = 1; } }

  const V = new THREE.Vector3(), LK = new THREE.Vector3(), SA = new THREE.Vector3(), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); let passed = -1, beat = 0;
  function part(kind) {
    labs.forEach((q) => { q.kT = 0; }); S.sub = -1; S.zoomT = 1;
    if (!kind) { S.part = null; S.openT = 0; return; }
    const it = items[S.id], p = it.userData.pieces.find((q) => q.kind === kind && q.name) || it.userData.pieces.find((q) => q.kind === kind) || it.userData.pieces.find((q) => q.kind === 'motor'); if (!p) return;
    const q = closeUp(builds.find((b) => b.id === S.id), parts0[S.id] || {}, kind); q.from = S.part ? new THREE.Vector3(it.position.x + it.userData.r * 1.4, it.userData.r * .6, 0) : p.o.getWorldPosition(new THREE.Vector3());
    q.to = new THREE.Vector3(it.userData.home, it.userData.r * .55 * 1.7, 0); q.R = it.userData.r * .55; S.part = kind; S.open = S.openV = S.openT = 0; labs.push(q); scene.add(q.g);
  }
  function anchors() { const q = labs.at(-1); if (!S.part || !q || q.k < .6) return []; return q.subs.map((s, i) => { V.copy(s.at); s.o.localToWorld(V); V.project(cam); return { i, key: s.key, x: (V.x + 1) / 2 * S.w, y: (1 - V.y) / 2 * S.h }; }); }
  function callouts() {
    const g = items[S.id]; if (!g || S.mode !== 'build') return [];
    return g.userData.pieces.filter((p) => p.name).map((p) => { p.o.getWorldPosition(V); V.project(cam); return { name: p.name, kind: p.kind, info: p.info, x: (V.x + 1) / 2 * S.w, y: (1 - V.y) / 2 * S.h }; });
  }
  let last = 0, clock = 0;
  function frame(now, dtOver) {
    const dt = dtOver != null ? dtOver : Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    S.explode += (S.explodeT - S.explode) * (still ? 1 : Math.min(1, dt * 5)); S.fly += (S.flyT - S.fly) * (still ? 1 : Math.min(1, dt * 2.4));
    if (S.spin && !drag && S.mode === 'build') S.yaw += dt * .16; { const k = 1 - Math.exp(-dt * 13), a = S.yd * k, b = S.pd * k; S.yaw += a; S.yd -= a; S.pitch = Math.max(.05, Math.min(1.45, S.pitch + b)); S.pd -= b; }
    S.land = S.land < .001 ? 0 : S.land * Math.exp(-dt * 2.6); const live = S.flyT && !calm && S.mode === 'build'; if (live) flyStep(dt);
    S.face = lerp(S.face || 0, S.mode === 'fleet' ? 1 : 0, still ? 1 : Math.min(1, dt * 4));
    S.zoom = lerp(S.zoom, S.zoomT, calm ? 1 : Math.min(1, dt * 8)); S.sx = lerp(S.sx, S.px, Math.min(1, dt * 4)); S.sy = lerp(S.sy, S.py, Math.min(1, dt * 4));
    spring(S, 'burst', 'burstV', S.part ? 1 : 0, dt, 60, 14); spring(S, 'open', 'openV', S.openT, dt, 55, 10.5);
    for (const [k, q] of [['night', 4], ['scan', 9], ['rise', 7]]) { S[k] = lerp(S[k], S[k + 'T'], still ? 1 : Math.min(1, dt * q)); if (Math.abs(S[k] - S[k + 'T']) < .0015) S[k] = S[k + 'T']; }
    sun.intensity = 1.8 - S.night * .5; hemi.intensity = .9 - S.night * .45; scene.environmentIntensity = 1 - S.night * .12;
    const g = goal(); g.d /= S.zoom;
    if (S.t < 1) { S.t = Math.min(1, S.t + dt / 1.7); const k = ease(S.t); view.p.lerpVectors(S.from.p, g.p, k); view.d = Math.exp(lerp(Math.log(S.from.d), Math.log(g.d), k)) * (1 + .5 * Math.sin(Math.PI * k)); bg.lerpColors(S.from.c, S.col, k); } else { view.p.lerp(g.p, still ? 1 : Math.min(1, dt * 6)); view.d = lerp(view.d, g.d, still ? 1 : Math.min(1, dt * 6)); bg.copy(S.col); }
    scene.fog.near = view.d * 2; scene.fog.far = view.d * 16;
    const yaw = S.mode === 'fleet' ? .22 : S.yaw, pitch = S.mode === 'fleet' ? .3 : S.pitch;
    const yw = calm ? yaw : yaw + S.sx * .09, pt = calm ? pitch : Math.max(.04, pitch - S.sy * .05);
    cam.position.set(view.p.x + Math.sin(yw) * Math.cos(pt) * view.d, Math.max(.05, view.p.y + Math.sin(pt) * view.d), view.p.z + Math.cos(yw) * Math.cos(pt) * view.d); cam.up.set(0, 1, 0); cam.fov = 30;
    const me0 = items[S.id], r0 = me0 ? me0.userData.r : 1, look = LK.copy(view.p), ch = calm ? 0 : ease(Math.min(1, Math.max(0, S.fly * 1.04)));
    if (ch > .001) { // chase camera, or the pilot's own view from the nose
      S.fpv = lerp(S.fpv, S.fpvT, Math.min(1, dt * 6)); S.cy = live ? S.cy + (pilot.yaw - S.cy) * (1 - Math.exp(-dt * lerp(4.5, 30, S.fpv))) : S.cy; const sy = Math.sin(S.cy), cy = Math.cos(S.cy), fast = Math.min(1, pilot.speed / pilot.max), x = me0.userData.home + pilot.x * r0, y = me0.userData.y0 + pilot.y * r0, z = pilot.z * r0, v = S.fpv, back = lerp(4.6 + fast * .9, -.75, v), up = lerp(1.5, .16, v), lp = lerp(1.2, 9, v);
      cam.position.lerp(V.set(x + sy * back * r0, y + up * r0, z + cy * back * r0), ch); look.lerp(V.set(x - sy * lp * r0, y + lerp(.35, .16 + pilot.pitch * 1.5, v) * r0, z - cy * lp * r0), ch); cam.up.set(-cy * Math.sin(pilot.roll * lerp(.22, 1, v)) * ch, 1, sy * Math.sin(pilot.roll * lerp(.22, 1, v)) * ch).normalize(); cam.fov = lerp(30, lerp(50, 78, v) + fast * 11, ch);
    }
    cam.lookAt(look); cam.near = Math.min(view.d * .03, lerp(1, .12, ch) * r0); cam.far = view.d * 60;
    S.off = S.off || [...S.shift]; [0, 1].forEach((i) => { S.off[i] = lerp(S.off[i], S.shift[i], calm ? 1 : Math.min(1, dt * 5)); });
    if (S.mode === 'build') cam.setViewOffset(S.w, S.h, -S.off[0] * S.w * (1 - ch), -S.off[1] * S.h * (1 - ch), S.w, S.h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    let ext = S.mode === 'fleet' ? total * .55 : items[S.id].userData.r * 2.2; const at = SA.copy(view.p); if (ch > .001) at.lerp(V.set(me0.userData.home + pilot.x * r0, pilot.y * r0 * .5, pilot.z * r0), ch); ext *= 1 + ch * 1.6; sun.target.position.copy(at); sun.position.set(at.x - ext * .5, at.y + ext * 1.7, at.z + ext * .6); const sc = sun.shadow.camera; sc.left = sc.bottom = -ext * 1.1; sc.right = sc.top = ext * 1.1; sc.near = .1; sc.far = ext * 5; sc.updateProjectionMatrix(); sun.shadow.normalBias = ext * .002;
    for (const id in items) {
      const u = items[id].userData, me = id === S.id && S.mode === 'build', e = me ? S.explode : 0, f = me ? S.fly : 0;
      { const want = me || S.mode === 'fleet' || S.t < .8 ? 1 : 0, g2 = items[id]; g2.userData.s = me ? 1 : lerp(g2.userData.s == null ? 1 : g2.userData.s, want, still ? 1 : Math.min(1, dt * 7)); g2.visible = g2.userData.s > .02; g2.scale.setScalar(Math.max(.02, g2.userData.s)); }
      const bu = me ? S.burst : 0; if (me && S.part && bu > .97) items[id].visible = false;
      if (items[id].visible) u.pieces.forEach((p, i) => { spring(p, 'k', 'v', me ? S.explodeT : 0, dt, 105 - (i % 7) * 9, 12 - (i % 5) * .6); const hv = me && !S.part && S.hover === p.kind ? 1 : 0; p.hv = lerp(p.hv, hv, calm ? 1 : Math.min(1, dt * 12)); p.o.position.copy(p.base).addScaledVector(p.dir, (p.k + p.hv * .07 + bu * .9) * u.R); p.o.scale.setScalar(Math.max(.001, (1 - Math.min(1, bu * 1.05)) * (1 + p.hv * .06))); }); const g3 = items[id], ld = me ? S.land : S.mode === 'fleet' ? 0 : 1 - g3.userData.s, bob = f * .05 * Math.sin(clock * 2), pl = me && !calm;
      g3.position.set(u.home + (pl ? pilot.x * u.r * f : 0), u.y0 + e * u.R * Math.max(0, ...u.pieces.map((p) => -p.dir.y)) + f * u.r * (pl ? pilot.y : .75) + (bob + ld * 1.5 + (me ? S.rise * S.rise * 5.5 : 0)) * u.r, pl ? pilot.z * u.r * f : 0); g3.rotation.order = 'YXZ';
      g3.rotation.set(f * (.04 * Math.sin(clock * 1.3) + (pl ? pilot.pitch : 0)) - ld * .3 - (me ? S.rise * .35 : 0), S.face * 2.75 + (pl ? wrap(pilot.yaw) * f : 0) + ld * .7, f * (.05 * Math.sin(clock * .9 + 1) + (pl ? pilot.roll : 0)) + ld * .22);
      u.props.forEach((p) => { const q = p.userData; const da = dt * q.dir * (me ? .5 + Math.max(f, Math.min(1, S.land * 1.6), Math.min(1, S.rise * 5)) * 46 : .5); q.spin.rotation.y += da; if (q.bell) q.bell.rotation.y += da; const bl = me ? Math.max(f, Math.min(1, S.land * 1.6), Math.min(1, S.rise * 5)) : 0; q.blur.material.opacity = bl * .3; q.blade.transparent = true; q.blade.opacity = lerp(q.base, .3, bl); });
    }
    { const it = items[S.id], u = it.userData, on = S.scan > .002 && S.mode === 'build' && !S.part, y = lerp(u.h * 1.12 + .02 * u.r, .001 * u.r, S.scan); if (on) wires(S.id); wireStep(); cut.constant = on ? y : 1e6; wireMat.uniforms.y.value = S.ghost ? -1e6 : y; wireMat.uniforms.r.value = u.r; if (u.wires && u.wireOn !== on) { u.wireOn = on; u.wires.forEach((w) => { w.visible = on; }); } beam.visible = on && S.scan < .985; beam.position.set(it.position.x, y, 0); beam.scale.setScalar(u.r * 1.25); }
    for (const q of labs) {
      spring(q, 'k', 'v', q.kT, dt, 48, 11.5); const k = Math.max(0, q.k), here = q === labs.at(-1), o = here ? Math.max(0, S.open) : 0; q.g.visible = k > .01;
      q.g.position.lerpVectors(q.kT ? q.from : V.copy(q.to).setX(q.to.x - q.R * 2.6), q.to, Math.min(1.2, k)); q.g.scale.setScalar(Math.max(.001, k * q.R)); q.g.rotation.y = calm ? 0 : (1 - k) * 2.4;
      q.subs.forEach((s, i) => { s.pop = lerp(s.pop, here && S.sub === i ? 1 : 0, calm ? 1 : Math.min(1, dt * 9)); s.o.position.copy(s.base).addScaledVector(s.dir, o); const z = s.base.lengthSq() < 1e-9 ? 1 + s.pop * .1 : 1; s.o.scale.setScalar(z); }); if (q.tick) q.tick(calm ? .3 : clock, o);
    }
    labs = labs.filter((q) => { if (q.kT || q.k > .02) return true; scene.remove(q.g); q.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); return false; });
    const it = items[S.id]; wash.material.opacity = S.id === 'foam-plane' ? 0 : S.fly * .75; if (S.fly > .02 && it) { const u = it.userData, y = it.position.y; it.updateMatrixWorld(); const ps = u.props.map((p) => p.getWorldPosition(new THREE.Vector3())), pr = u.r * .3; for (let i = 0; i < NP; i++) { const q = seed[i], c = ps[i % ps.length], a = q[0] * 6.283, k = (q[2] + clock * (.7 + q[1] * .5)) % 1, r = pr * Math.sqrt(q[1]) * (1 + k * k * 1.6); pp[i * 3] = c.x + Math.cos(a) * r; pp[i * 3 + 1] = Math.max(.02, c.y * (1 - k)); pp[i * 3 + 2] = c.z + Math.sin(a) * r; } pg.attributes.position.needsUpdate = true; }
    if (ch > .001) { if (pilot.passed >= 0) { world.pop(pilot.passed); passed = pilot.passed; } world.trail(pilot, dt, ch * Math.min(1, pilot.speed / pilot.max * 1.6) * (1 - S.fpv)); }
    world.update({ cam, color: bg, x: it ? it.userData.home : 0, r: S.mode === 'fleet' ? total / 46 : it.userData.r, dt, clock: calm ? 12 : clock, settle: Math.max(0, S.t * 3 - 2) * (S.part ? .5 : 1), fleet: S.mode === 'fleet', fly: calm ? 0 : S.fly, next: pilot.next, snap: still || S.land === 0 && S.ts == null, look: view.p, dark: S.night }); S.ts = 1;
    // Ten aircraft at once: their shadows barely change, so redraw them less often.
    renderer.shadowMap.autoUpdate = !(S.mode === 'fleet' && S.t >= 1 && !calm); if (!renderer.shadowMap.autoUpdate && ++beat % 6 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, cam);
  }
  // Slow frames lower the drawing size a little. When the computer has time again the sharpness comes back.
  // If that turns out to be too much, wait longer before the next try, so the picture does not keep changing.
  let quality = 1, slow = 0, seen = 0, good = 0, hold = 3, raised = false;
  const pace = (ms) => {
    if (ms > 100) return; seen++; if (ms > 21) slow++; if (seen < 90) return;
    if (slow > 50) { good = 0; if (raised) { hold = Math.min(40, hold * 2); raised = false; } if (quality > .7) { quality = Math.max(.64, quality * .8); resize(); } }
    else if (slow < 9 && quality < 1) { if (++good >= hold) { good = 0; quality = Math.min(1, quality * 1.25); raised = true; resize(); } }
    else { good = 0; if (quality === 1) raised = false; }
    seen = slow = 0;
  };
  function resize() { const r = canvas.getBoundingClientRect(); S.w = r.width; S.h = r.height; renderer.setPixelRatio(still || manual ? 1 : Math.min(devicePixelRatio, S.w < 860 ? 1.5 : 2) * quality); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; }

  let drag = null, moved = 0, pinch = 0; const ray = new THREE.Raycaster(), touches = new Map(), zoom = (f) => { S.zoomT = Math.max(.6, Math.min(3.2, S.zoomT * f)); };
  const hit = (e) => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const list = S.part ? labs.filter((q) => q.kT).map((q) => q.inner) : S.mode === 'fleet' ? Object.values(items) : [items[S.id]]; const h = ray.intersectObjects(list, true).find((q) => q.object.visible && (!S.part || q.object.userData.sub != null)); return h ? h.object.userData : null; };
  const hoverAt = (e) => { const h = hit(e), kind = h && !S.part && S.mode === 'build' ? h.kind : null; S.hover = kind; canvas.style.cursor = h ? 'pointer' : 'grab'; if (onHover) onHover(kind, h && S.mode === 'fleet' ? h.id : null, e); };
  let hoverDue = null;
  canvas.addEventListener('pointerdown', (e) => { touches.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(); S.px = (e.clientX - r.left) / r.width * 2 - 1; S.py = 1 - (e.clientY - r.top) / r.height * 2;
    if (touches.has(e.pointerId)) touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch); pinch = d; moved = 99; return; }
    if (!drag) { if (e.pointerType === 'mouse') hoverDue = e; return; }
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); S.yd -= dx * .0062; S.fling = -dx * .0062; if (e.pointerType === 'mouse') S.pd += dy * .0042; if (moved > 6 && onHover) onHover(null, null, e);
  });
  const up = (e) => { if (drag && moved > 6) S.yd += (S.fling || 0) * 6; S.fling = 0; touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; if (drag && moved < 6 && e.type === 'pointerup') { const h = hit(e); if (S.part) { if (onSub) onSub(h ? h.sub : -1); } else if (h && S.mode === 'fleet') onPick(h.id); else if (h && h.kind && onPart) onPart(h.kind); } drag = null; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', (e) => { S.hover = null; hoverDue = null; S.px = S.py = 0; if (onHover) onHover(null, null, e); });
  canvas.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * .006)); }, { passive: false });
  canvas.addEventListener('dblclick', () => { S.zoomT = S.zoomT > 1.2 ? 1 : 1.9; });
  let visible = true, running = false; if (!still && !manual) new IntersectionObserver((e) => { visible = e[0].isIntersecting; loop(); }).observe(canvas); addEventListener('resize', resize); resize();
  let after = null;
  function loop() { if (running || !visible || still || manual) return; running = true; last = performance.now(); const tick = (n) => { if (!visible || document.hidden) { running = false; return; } if (hoverDue && !drag) { hoverAt(hoverDue); hoverDue = null; } pace(n - last); frame(n); if (after) after(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  return { snap: () => { renderer.render(scene, cam); return canvas; }, ghost, wires, intro: () => { if (calm) return; S.explode = 1; S.night = 1; S.land = 0; items[S.id].userData.pieces.forEach((p, i) => { p.k = 1.5 + (i % 5) * .25; p.v = 0; }); }, select, rebuild, callouts, part, anchors, zoom, kinds: (id) => [...new Set(items[id].userData.pieces.map((p) => p.kind))], open: (on) => { S.openT = on ? 1 : 0; }, sub: (i) => { S.sub = i; }, resize, frame, state: S, start: (cb) => { after = cb; loop(); }, fleet: (on) => { if (!on && quality < 1) { quality = 1; seen = slow = 0; resize(); } S.mode = on ? 'fleet' : 'build'; fly(); }, explode: (on) => { S.explodeT = on ? 1 : 0; }, flight: (on, o) => { if (on) { if (S.fly < .05) { flyReset(o); S.cy = 0; } } else { S.fpvT = 0; stick.t = stick.y = stick.p = stick.r = 0; } S.flyT = on ? 1 : 0; }, pilot, stick, calm, fpv: () => (S.fpvT = S.fpvT ? 0 : 1),
    passed: () => { const p = passed; passed = -1; return p; }, marker: () => { const u = items[S.id].userData, q = gateAt(pilot.next); V.set(u.home + q.x * u.r, q.y * u.r, q.z * u.r).applyMatrix4(cam.matrixWorldInverse); const behind = V.z > 0; V.applyMatrix4(cam.projectionMatrix); return { x: behind ? -V.x : V.x, y: behind ? -V.y : V.y, behind }; }, metres: () => items[S.id].userData.r * .1, project: (id) => { const u = items[id]; V.set(u.position.x, u.userData.h * 1.05 + .4, 0).project(cam); return [(V.x + 1) / 2 * S.w, (1 - V.y) / 2 * S.h]; } };
}
