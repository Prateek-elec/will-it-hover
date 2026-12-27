// Real-time 3D models, generated from the parts data. 1 unit = 100 mm, so every
// aircraft in the world is at true scale. Shapes are illustrative; sizes are data.
import * as THREE from './vendor/three.module.min.js';

const MM = 0.01, INK = 0x14171b;
// Outer motor diameter and body height in mm, battery L x W x H in mm (maker or shop listings).
const CAN = { 'oddity-2006-2150': [25.6, 15], 'tmotor-p2207v2-1950': [28.1, 19], 'thobby-bf-2207-1950': [28.1, 19], 'hw-2807-1300': [34, 20.5], 'tmotor-3115-900': [37.5, 29], 'air2216ii-920': [28, 26], 'mn5008-340': [55.6, 28], 'hw-x6-plus': [82, 46] };
const PACK = { 'cnhl-6s-1300': [76, 47, 35], 'gnb-6s-3000': [138, 44, 32], 'gnb-6s-3000-liion': [138, 44, 38], 'cnhl-6s-5000': [146, 56, 51], 'tattu-6s-10000': [182, 72, 52], 'hrb-4s-5000': [155, 48, 32], 'tattu-12s-16000': [224, 163, 90] };
export const COLORS = { 'whoop-75': '#ffd21f', 'cine-35': '#2fd3c0', 'freestyle-5': '#ff5b22', 'longrange-7': '#68b4ff', 'heavy-10': '#ff86ad', 'dev-500': '#b4e33d', 'endurance-17': '#bda0ff', 'agri-10l': '#4fd06a', 'foam-plane': '#ffb347', 'vtol-1200': '#ff7466' };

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

export function createStage(canvas, { builds, db, onPick, still, manual }) {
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
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0x667077, 0.9));

  const tex = weave();
  const std = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
  const M = {
    carbon: std(0xffffff, 0.35, 0.38, { map: tex }), dark: std(INK, 0.2, 0.5), steel: std(0xc9d0d6, 1, 0.25), pcb: std(0x10261d, 0.2, 0.55), pcb2: std(0x1b1f2e, 0.2, 0.5),
    chip: std(0x08090a, 0.3, 0.35), gold: std(0xe0a83a, 1, 0.3), pack: std(0x1d2126, 0.05, 0.45), white: std(0xf4f5f2, 0.02, 0.5), foam: std(0xf7f6f1, 0, 0.85), red: std(0xe32d1c, 0.05, 0.4), black: std(0x0b0c0e, 0.1, 0.6),
    duct: std(0x23272c, 0.05, 0.6), tank: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transparent: true, opacity: 0.62, depthWrite: false }), liquid: std(0x3aa0d8, 0, 0.2, { transparent: true, opacity: 0.85 }),
    lens: std(0x05060a, 0.9, 0.05), led: new THREE.MeshBasicMaterial({ color: 0xffffff }),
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
      for (let j = 0; j <= 4; j++) { const u = j / 4 - .42, cam = (0.25 - (j / 4 - .5) ** 2) * ch * .28; pos.push(r, u * ch * Math.sin(ang) * dir + cam, u * ch * Math.cos(ang)); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    const m = carbon ? std(0x1a1d21, 0.3, 0.3, { side: THREE.DoubleSide }) : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
    const spin = new THREE.Group(); for (let b = 0; b < blades; b++) { const o = mesh(bg, m); o.rotation.y = b * 2 * Math.PI / blades; spin.add(o); }
    spin.add(cyl(R * .1, R * .09, carbon ? M.dark : m), cyl(R * .045, R * .13, M.steel, 0, R * .02, 0, null, 6));
    const blur = new THREE.Mesh(new THREE.RingGeometry(R * .12, R, 64), new THREE.MeshBasicMaterial({ color: carbon ? 0x15181c : 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.x = -Math.PI / 2;
    g.add(spin, blur); g.userData = { spin, blur, blade: m, base: m.opacity, dir }; return g;
  }
  function motor(d, h, accent) {
    const g = new THREE.Group(), r = d / 2, a = std(accent, 0.75, 0.28);
    g.add(cyl(r * .92, h * .16, M.dark, 0, h * .08, 0), cyl(r * .78, h * .62, M.gold, 0, h * .42, 0), cyl(r, h * .5, a, 0, h * .56, 0), cyl(r * .94, h * .12, M.dark, 0, h * .87, 0, r * .72), cyl(r * .14, h * .5, M.steel, 0, h * 1.05, 0));
    for (let i = 0; i < 9; i++) { const s = box(r * .5, h * .03, r * .13, M.steel, 0, h * .935, 0), t = i * Math.PI * 2 / 9; s.position.x = Math.cos(t) * r * .48; s.position.z = Math.sin(t) * r * .48; s.rotation.y = -t; g.add(s); }
    return g;
  }
  function board(s, m, rot) {
    const g = new THREE.Group(); g.add(plate(s, s, s * .035, s * .12, m)); const y = s * .07;
    g.add(box(s * .26, s * .07, s * .26, M.chip, 0, y, 0));
    for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; g.add(box(s * .15, s * .08, s * .1, i % 2 ? M.white : M.chip, Math.cos(t) * s * .36, y, Math.sin(t) * s * .36)); for (let k = 0; k < 3; k++) { const p = box(s * .06, s * .05, s * .09, M.chip, 0, y, 0); p.position.x = Math.cos(t + .5 + k * .2) * s * .34; p.position.z = Math.sin(t + .5 + k * .2) * s * .34; g.add(p); } }
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => g.add(cyl(s * .055, s * .05, M.gold, a * s * .41, s * .02, b * s * .41, null, 16))); g.rotation.y = rot || 0; return g;
  }
  function label(text, sub, accent) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#16191d'; x.fillRect(0, 0, 512, 160); x.fillStyle = accent; x.fillRect(0, 0, 26, 160); x.fillStyle = '#fff'; x.font = '800 74px Archivo,sans-serif'; x.fillText(text, 76, 86, 360); x.fillStyle = '#b9c0c7'; x.font = '500 38px Archivo,sans-serif'; x.fillText(sub, 78, 136, 360);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return std(0xffffff, 0.05, 0.45, { map: t });
  }
  function battery(b, accent) {
    const [l, w, h] = (PACK[b.id] || [60, 14, 12]).map((v) => v * MM), g = new THREE.Group(), side = label(`${b.cells}S ${b.mah}`, 'mAh  ' + b.c + 'C', accent);
    g.add(mesh(new THREE.BoxGeometry(w, h, l), [side, side, side, M.pack, M.pack, M.pack]));
    if (b.id !== 'tattu-12s-16000') [-.41, .41].forEach((z) => g.add(box(w * 1.04, h * 1.04, l * .06, M.black, 0, 0, z * l)));
    const y = h * .2; [[-.12, M.red], [.12, M.black]].forEach(([x, m]) => g.add(tube(new THREE.Vector3(x * w * 2, y, l * .5), new THREE.Vector3(x * w * 2, y - h * .2, l * .5 + w * .55), w * .06, m)));
    g.add(box(w * .42, h * .3, w * .3, M.gold, 0, 0, l * .5 + w * .65)); g.userData.h = h; g.userData.l = l; return g;
  }

  function make(b, parts) {
    const G = new THREE.Group(), pieces = [], props = [], accent = COLORS[b.id], C = new THREE.Color(accent).multiplyScalar(.9);
    // piece: object, explode direction (in units of model radius), text for the callout
    const add = (o, y, name, info, dx = 0, dz = 0) => { G.add(o); pieces.push({ o, base: o.position.clone(), dir: new THREE.Vector3(dx, y, dz), name, info }); return o; };
    if (b.plane) { plane(b, G, add, props, C); return finish(); }
    const A = window.Atlas, c = b.kind === 'parts' ? A.resolve(b, db, { parts }) : null, n = b.motors;
    const wb = (c ? c.frame.wheelbase_mm : b.size_mm) * MM, R = wb / 2, PR = (c ? c.prop.diameter_in * 25.4 : b.prop_mm) * MM / 2;
    const can = c ? (CAN[c.motor.id] || [28, 20]) : [14, 12], md = can[0] * MM, mh = can[1] * MM, tubeFrame = c && c.esc.type !== '4in1', agri = n === 6, ducted = !c || c.frame.ducted;
    const big = tubeFrame, arm = agri ? .16 : big ? .08 : Math.max(.045, R * .062), th = big ? .02 : c ? .055 : .022;
    const ang = (i) => i * 2 * Math.PI / n + (n === 4 ? Math.PI / 4 : Math.PI / 6);
    const base = new THREE.Group(), hub = agri ? 2.1 : big ? .75 : c ? Math.max(.22, R * .24) : .15;
    for (let i = 0; i < n; i++) {
      const t = ang(i), x = Math.cos(t) * R, z = Math.sin(t) * R;
      if (big) { base.add(tube(new THREE.Vector3(Math.cos(t) * hub * .7, 0, Math.sin(t) * hub * .7), new THREE.Vector3(x, 0, z), arm, M.carbon)); base.add(cyl(md * .62, arm * 2.3, M.dark, x, 0, z)); const s = box(hub * .32, arm * 2.6, arm * 3, std(C, .5, .35), Math.cos(t) * hub * .85, 0, Math.sin(t) * hub * .85); s.rotation.y = -t; base.add(s); }
      else { const a = box(R, th, arm * 2, M.carbon, x / 2, 0, z / 2); a.rotation.y = -t; base.add(a, cyl(md * .62, th, M.carbon, x, 0, z)); }
      if (ducted) { const pts = [[1.04, -.16], [1.13, -.16], [1.13, .2], [1.09, .26], [1.04, .2], [1.04, -.16]].map((p) => new THREE.Vector2(p[0] * PR, p[1] * PR)); base.add(mesh(new THREE.LatheGeometry(pts, 56), c ? M.duct : std(C, .05, .45), x, th + mh * .75, z)); }
      const led = mesh(new THREE.SphereGeometry(Math.max(.02, arm * .32), 12, 8), i < n / 2 ? new THREE.MeshBasicMaterial({ color: 0xff2a1a }) : M.led, x * .8, -arm * .3 - th * .4, z * .8); led.castShadow = false; base.add(led);
    }
    let top;
    if (!big) {
      const len = hub * (c ? 3.4 : 2.6), w = hub * 1.75; base.add(plate(w, len, th * .6, hub * .35, M.carbon));
      const e = add(board(Math.min(w * .95, .44), M.pcb, 0), .32, c ? c.esc.name : 'Matrix 1S board', c ? `${c.esc.cont_a} A per motor` : 'Controller, ESC, radio and video in one'); e.position.y = th + .06; pieces.at(-1).base.copy(e.position);
      if (c && c.fc) { const f = add(board(.38, M.pcb2, 0), .62, c.fc.name, 'Flight controller'); f.position.y = th + .16; pieces.at(-1).base.copy(f.position); }
      top = c ? th + .3 : th + .15;
      if (c) { const g = new THREE.Group(); g.add(plate(w * .92, len, .025, hub * .3, M.carbon)); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, q]) => g.add(cyl(.026, top - th, std(C, .7, .3), a * w * .36, -(top - th) / 2, q * len * .4, null, 14))); g.position.y = top; add(g, .95, c.frame.name, `${c.frame.wheelbase_mm} mm motor to motor`); }
      const camG = new THREE.Group(), cs = c ? .1 : .07; camG.add(box(cs * 1.9, cs * 1.9, cs * 1.5, M.black), cyl(cs * .7, cs, M.dark, 0, 0, -cs * 1.1), cyl(cs * .5, cs * .1, M.lens, 0, 0, -cs * 1.62)); camG.children[1].rotation.x = camG.children[2].rotation.x = Math.PI / 2; camG.rotation.x = .35; camG.position.set(0, (th + top) / 2 + .02, -len * .5); add(camG, .5, 'Camera', 'Tilted for forward flight', 0, -.55);
      const ant = new THREE.Group(); ant.add(tube(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .32 * Math.min(1, R), .3 * Math.min(1, R)), .014, M.black), cyl(.055, .06, std(C, .1, .4), 0, .34 * Math.min(1, R), .32 * Math.min(1, R))); ant.position.set(0, top, len * .46); add(ant, .75, 'Video antenna', 'Never power up without it', 0, .5);
    } else {
      base.add(plate(hub * 2, hub * 2.2, th * 1.5, hub * .4, M.carbon)); top = agri ? .55 : .3;
      const g = new THREE.Group(); g.add(plate(hub * 1.9, hub * 2.1, th * 1.4, hub * .4, M.carbon)); for (const [a, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(cyl(.035, top, std(C, .7, .3), a * hub * .7, -top / 2, q * hub * .75, null, 14)); g.position.y = top; add(g, .42, c.frame.name, `${c.frame.wheelbase_mm} mm motor to motor`);
      const fc = new THREE.Group(), s = agri ? .5 : .44; fc.add(box(s, .17, s * 1.6, M.dark), box(s * .7, .02, s, std(C, .3, .4), 0, .095, 0)); fc.position.set(0, top + .13, agri ? -hub * .55 : -hub * .35); add(fc, .72, c.fc ? c.fc.name : 'Flight controller', 'Autopilot', 0, -.15);
      const gps = new THREE.Group(), mastH = agri ? 1.5 : .95; gps.add(cyl(.03, mastH, M.carbon, 0, mastH / 2, 0), cyl(agri ? .42 : .26, .12, M.white, 0, mastH, 0)); gps.position.set(hub * .6, top, hub * .75); add(gps, .8, 'GPS and compass', 'On a mast, away from power wires', .22, .3);
      const L = new THREE.Group(), H = agri ? 5.4 : b.id === 'dev-500' ? 2.15 : 2.6, sx = agri ? 3.1 : 1.2, sr = agri ? .13 : .075; for (const q of [1, -1]) { L.add(tube(new THREE.Vector3(q * hub * .6, 0, 0), new THREE.Vector3(q * sx, -H, 0), sr, M.carbon), tube(new THREE.Vector3(q * sx, -H, -sx * 1.1), new THREE.Vector3(q * sx, -H, sx * 1.1), sr, M.carbon)); for (const z of [-1, 1]) L.add(tube(new THREE.Vector3(q * sx, -H, z * sx * .9), new THREE.Vector3(q * sx, -H, z * sx * 1.12), sr * 1.7, M.black)); } add(L, -.32, 'Landing gear', 'Keeps props and payload clear');
      if (agri) {
        const t = new THREE.Group(); t.add(mesh(new THREE.SphereGeometry(1.55, 40, 28), M.tank)); t.children[0].scale.set(1, .82, 1.1); const q = mesh(new THREE.SphereGeometry(1.44, 40, 28, 0, Math.PI * 2, Math.PI * .42, Math.PI * .58), M.liquid); q.scale.copy(t.children[0].scale); t.add(q, cyl(.5, .25, std(C, .1, .4), 0, 1.3, 0)); t.position.y = -1.75; add(t, -.5, '10 L tank', '10 kg when full of water');
        for (let i = 0; i < n; i++) { const a = ang(i); base.add(tube(new THREE.Vector3(Math.cos(a) * R, -.1, Math.sin(a) * R), new THREE.Vector3(Math.cos(a) * R, -2, Math.sin(a) * R), .05, M.black), cyl(.14, .3, std(C, .2, .4), Math.cos(a) * R, -2.1, Math.sin(a) * R)); }
      } else if (c.payload || b.payload_g) { const g2 = new THREE.Group(); g2.add(box(.6, .5, .6, M.dark), cyl(.2, .3, M.black, 0, 0, -.42), cyl(.15, .02, M.lens, 0, 0, -.58)); g2.children[1].rotation.x = g2.children[2].rotation.x = Math.PI / 2; g2.position.y = -.5; add(g2, -.35, 'Payload', 'Camera or sensor'); }
    }
    add(base, 0, big ? 'Arms' : 'Arms and bottom plate', c && !big ? 'The part you will replace most' : big ? 'Carbon tubes' : 'One-piece ducted frame');
    if (b.payload_g && !big) { const g = new THREE.Group(); g.add(box(.62, .42, .55, M.dark), cyl(.19, .3, M.black, 0, 0, -.4), cyl(.15, .02, M.lens, 0, 0, -.56)); g.children[1].rotation.x = g.children[2].rotation.x = Math.PI / 2; g.position.y = -.32; add(g, -.4, 'Payload', '1 kg camera or sensor'); }
    const bat = battery(c ? c.battery : { cells: 1, mah: 580, c: '-' }, accent), lift = agri ? .75 : 0; bat.position.y = c ? top + bat.userData.h / 2 + .04 : -.09; if (big) bat.position.y += agri ? .1 : .02; if (big && !agri) bat.position.set(0, -bat.userData.h / 2 - .1, 0);
    if (agri) bat.position.z = hub * .25; if (b.id === 'endurance-17' || b.id === 'heavy-10') { const pay = pieces.find((p) => p.name === 'Payload'); if (pay && big) { pay.o.position.y = -.95; pay.base.copy(pay.o.position); } }
    add(bat, !c ? -.7 : big && !agri ? -.18 : 1.35 + lift * .1, c ? c.battery.name : '1S battery', c ? `${(c.battery.cells * 3.7 * c.battery.mah / 1000).toFixed(0)} Wh, ${c.battery.weight_g} g` : '550-580 mAh');
    for (let i = 0; i < n; i++) {
      const t = ang(i), x = Math.cos(t) * R, z = Math.sin(t) * R, y0 = big ? arm * 1.15 : th / 2, m = motor(md, mh, C); m.position.set(x, y0, z);
      add(m, .42, i === n - 1 ? (c ? c.motor.name : '1102 motor') : null, c ? `${c.motor.weight_g} g each` : '21000KV');
      const blades = !c || /3-blade|x3$|x3 /.test(c.prop.name) ? 3 : 2, pm = c && /[x ](\d+(\.\d+)?)(x3| 2-blade| folding| carbon|$)/.exec(c.prop.name), pitch = c ? (pm ? Math.min(+pm[1], c.prop.diameter_in * .8) : c.prop.diameter_in * .8) : 1.1;
      const p = prop(PR, blades, pitch, /carbon|MFP|C10/.test(c ? c.prop.name : ''), i % 2 ? 1 : -1); p.position.set(x, y0 + mh * 1.08, z); p.userData.spin.rotation.y = i * 1.1; props.push(p);
      add(p, .74, i === n - 1 ? (c ? c.prop.name : 'Gemfan 45 mm 3-blade') : null, c ? `${c.prop.diameter_in} inch` : '45 mm');
    }
    return finish();
    function finish() { const bb = new THREE.Box3().setFromObject(G), s = bb.getSize(new THREE.Vector3()); G.userData = { pieces, props, id: b.id, r: Math.max(s.x, s.z) / 2, min: bb.min.y, h: s.y, R: b.plane ? 3 : wbR() }; return G; }
    function wbR() { return b.plane ? 3 : (b.kind === 'parts' ? window.Atlas.resolve(b, db, { parts }).frame.wheelbase_mm : b.size_mm) * MM / 2; }
  }

  function plane(b, G, add, props, C) {
    const v = b.vtol, W = (v ? 1200 : 1000) * MM, body = v ? M.foam : M.foam, acc = std(C, .05, .5);
    const fus = new THREE.Group();
    if (v) { const pts = [[0, -4.2], [.28, -4], [.58, -3.2], [.7, -2], [.68, -.4], [.42, 1.2], [.2, 3], [.14, 6]].map((p) => new THREE.Vector2(p[0], p[1])); const f = mesh(new THREE.LatheGeometry(pts, 40), body); f.rotation.x = Math.PI / 2; f.scale.set(1, 1, 1.05); fus.add(f, box(.5, .06, 1.3, M.dark, 0, .62, -2.1)); }
    else { fus.add(box(.9, .9, 4.2, body, 0, 0, -.9), box(.45, .45, 3.2, body, 0, .1, 2.7), box(.92, .3, 1.4, acc, 0, .35, -2.2)); }
    add(fus, 0, 'Fuselage', v ? 'EPP foam' : 'Foam board, scratch-built');
    const half = (span, root, tip, sweep, t) => { const s = new THREE.Shape(); s.moveTo(0, -root / 2); s.lineTo(span, -tip / 2 + sweep); s.lineTo(span, tip / 2 + sweep); s.lineTo(0, root / 2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: t * .5, bevelThickness: t * .4, bevelSegments: 3 }); g.rotateX(Math.PI / 2); return g; };
    const wing = new THREE.Group(), hw = W / 2; for (const q of [1, -1]) { const w = mesh(half(hw, 2.1, v ? 1.35 : 2.1, v ? .3 : 0, .16), body); w.scale.x = q; w.material = body.clone(); w.material.side = THREE.DoubleSide; wing.add(w, box(hw * .5, .1, .42, acc, q * hw * .62, -.02, v ? .92 : .9), box(.5, .19, 1.5, acc, q * (hw - .35), -.02, v ? .28 : 0)); }
    wing.position.set(0, v ? .35 : .62, -1); add(wing, .55, 'Wing', v ? '1200 mm span' : 'High wing, for stability');
    const tail = new THREE.Group(); for (const q of [1, -1]) { const w = mesh(half(v ? 1.9 : 1.7, 1.1, .8, .15, .08), body.clone()); w.material.side = THREE.DoubleSide; w.scale.x = q; tail.add(w); } const fin = mesh(half(1.5, 1.2, .8, .35, .08), acc.clone()); fin.material.side = THREE.DoubleSide; fin.rotation.z = Math.PI / 2; tail.add(fin); tail.position.set(0, .2, v ? 5.2 : 3.8); add(tail, .25, 'Tail', 'Pitch and yaw control', 0, .5);
    const fc = new THREE.Group(); fc.add(box(.5, .16, .7, M.pcb2), box(.2, .06, .2, M.chip, 0, .1, 0)); fc.position.set(0, .2, -1.2); add(fc, .3, v ? 'HEEWING FX-405' : 'SpeedyBee F405 Wing', 'ArduPilot autopilot', 0, -.1);
    const bat = battery({ id: v ? 'cnhl-6s-5000' : 'none', cells: b.cells, mah: v ? '' : '', c: 'LiPo ' }, COLORS[b.id]); if (!v) bat.scale.setScalar(1.6); bat.position.set(0, 0, -2.4); add(bat, -.35, `${b.cells}S battery`, 'Position sets the centre of gravity', 0, -.25);
    const put = (x, y, z, r, tilt, name) => { const g = new THREE.Group(), m = motor(.34, .3, C), p = prop(r, 2, 6, true, x > 0 ? 1 : -1); p.position.y = .33; g.add(m, p); g.position.set(x, y, z); g.rotation.x = tilt; props.push(p); add(g, tilt ? 0 : .4, name, v ? '10x6 prop' : '2-blade prop', 0, tilt ? -.35 : 0); };
    if (v) { for (const q of [1, -1]) { wing.add(tube(new THREE.Vector3(q * 2.7, -.1, .6), new THREE.Vector3(q * 2.7, -.1, -1.9), .11, M.carbon)); put(q * 2.7, .35, -2.9, 1.27, 0, q > 0 ? 'Tilting front motor' : null); } put(0, .5, 2.9, 1.27, 0, 'Rear lift motor'); } else put(0, 0, -3.05, 1.2, -Math.PI / 2, '1000KV motor');
  }

  // World: everything stands on one floor, in order of size.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600), new THREE.ShadowMaterial({ opacity: 0.32 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grids = [1, 10].map((s) => { const g = new THREE.GridHelper(s * 160, 160, INK, INK); g.material.transparent = true; g.material.opacity = .13; g.position.y = -.002 * s; scene.add(g); return g; });
  const items = {}; let X = 0;
  builds.forEach((b) => { const g = make(b), r = g.userData.r; X += r; g.position.x = X; X += r + Math.max(.7, r * .55); place(g); scene.add(g); items[b.id] = g; });
  const total = X;
  function place(g) { g.userData.y0 = -g.userData.min; g.position.y = g.userData.y0; g.traverse((o) => { o.userData.id = g.userData.id; }); }
  function rebuild(b, parts) { const old = items[b.id], g = make(b, parts); g.position.x = old.position.x; place(g); scene.remove(old); old.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); scene.add(g); items[b.id] = g; }

  // Downwash particles for fly mode.
  const NP = 420, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), seed = Array.from({ length: NP }, () => [Math.random(), Math.random(), Math.random()]); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const wash = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0 })); wash.frustumCulled = false; scene.add(wash);

  const S = { id: null, mode: 'build', explode: 0, explodeT: 0, fly: 0, flyT: 0, yaw: .7, pitch: .42, vy: 0, vp: 0, from: null, t: 1, shift: [0, 0], fit: 1.08, w: 1, h: 1, spin: true, col: bg.clone() };
  const view = { p: new THREE.Vector3(), d: 10 };
  const goal = () => {
    const wide = S.w / S.h, half = Math.tan(cam.fov * Math.PI / 360);
    if (S.mode === 'fleet') return { p: new THREE.Vector3(total / 2, 6.5, 0), d: Math.max(total * .53 / (half * wide), 26) };
    const u = items[S.id].userData, room = S.w > 860 ? .54 : .9, room2 = S.w > 860 ? .72 : .44, e = S.explodeT, tall = u.h / 2 + u.R * e * (1.0);
    return { p: new THREE.Vector3(items[S.id].position.x, u.h * .5 + e * u.R * (u.id === 'agri-10l' ? .5 : .45) + S.flyT * u.r * .5, 0), d: Math.max(u.r * 1.08 / (half * wide * room), (tall + u.r * .42) / (half * room2)) / (e ? S.fit : 1) };
  };
  function fly() { S.from = { p: view.p.clone(), d: view.d, c: bg.clone() }; S.t = 0; S.col.set(S.mode === 'fleet' ? '#f3efe6' : COLORS[S.id]); if (still || matchMedia('(prefers-reduced-motion:reduce)').matches) S.t = 1; }
  function select(id, instant) { S.id = id; S.mode = 'build'; fly(); if (instant) { S.t = 1; } }

  const V = new THREE.Vector3();
  function callouts() {
    const g = items[S.id]; if (!g || S.mode !== 'build') return [];
    return g.userData.pieces.filter((p) => p.name).map((p) => { p.o.getWorldPosition(V); V.project(cam); return { name: p.name, info: p.info, x: (V.x + 1) / 2 * S.w, y: (1 - V.y) / 2 * S.h }; });
  }
  let last = 0, clock = 0;
  function frame(now, dtOver) {
    const dt = dtOver != null ? dtOver : Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
    S.explode += (S.explodeT - S.explode) * (still ? 1 : Math.min(1, dt * 5)); S.fly += (S.flyT - S.fly) * (still ? 1 : Math.min(1, dt * 2.4));
    if (S.spin && !drag && S.mode === 'build') S.yaw += dt * .16; S.yaw += S.vy; S.pitch = Math.max(.06, Math.min(1.45, S.pitch + S.vp)); S.vy *= .9; S.vp *= .9;
    S.face = lerp(S.face || 0, S.mode === 'fleet' ? 1 : 0, still ? 1 : Math.min(1, dt * 4));
    const g = goal();
    if (S.t < 1) { S.t = Math.min(1, S.t + dt / 1.7); const k = ease(S.t); view.p.lerpVectors(S.from.p, g.p, k); view.d = Math.exp(lerp(Math.log(S.from.d), Math.log(g.d), k)) * (1 + .5 * Math.sin(Math.PI * k)); bg.lerpColors(S.from.c, S.col, k); } else { view.p.lerp(g.p, still ? 1 : Math.min(1, dt * 6)); view.d = lerp(view.d, g.d, still ? 1 : Math.min(1, dt * 6)); bg.copy(S.col); }
    scene.fog.near = view.d * 1.25; scene.fog.far = view.d * (S.mode === 'fleet' ? 4 : 3.1);
    const yaw = S.mode === 'fleet' ? .22 : S.yaw, pitch = S.mode === 'fleet' ? .3 : S.pitch;
    cam.position.set(view.p.x + Math.sin(yaw) * Math.cos(pitch) * view.d, view.p.y + Math.sin(pitch) * view.d, view.p.z + Math.cos(yaw) * Math.cos(pitch) * view.d); cam.lookAt(view.p); cam.near = view.d * .02; cam.far = view.d * 8;
    if (S.mode === 'build') cam.setViewOffset(S.w, S.h, -S.shift[0] * S.w, -S.shift[1] * S.h, S.w, S.h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    const ext = S.mode === 'fleet' ? total * .55 : items[S.id].userData.r * 2.2; sun.target.position.copy(view.p); sun.position.set(view.p.x - ext * .5, view.p.y + ext * 1.7, view.p.z + ext * .6); const sc = sun.shadow.camera; sc.left = sc.bottom = -ext * 1.1; sc.right = sc.top = ext * 1.1; sc.near = .1; sc.far = ext * 5; sc.updateProjectionMatrix(); sun.shadow.normalBias = ext * .002;
    const lv = Math.log10(view.d / 14); grids[0].material.opacity = .15 * Math.max(0, Math.min(1, 1 - lv)); grids.forEach((q, i) => { const s = i ? 10 : 1; q.position.x = Math.round(view.p.x / s) * s; }); grids[1].material.opacity = .15;
    for (const id in items) {
      const u = items[id].userData, me = id === S.id && S.mode === 'build', e = me ? S.explode : 0, f = me ? S.fly : 0;
      { const want = me || S.mode === 'fleet' || S.t < .8 ? 1 : 0, g2 = items[id]; g2.userData.s = me ? 1 : lerp(g2.userData.s == null ? 1 : g2.userData.s, want, still ? 1 : Math.min(1, dt * 7)); g2.visible = g2.userData.s > .02; g2.scale.setScalar(Math.max(.02, g2.userData.s)); }
      u.pieces.forEach((p) => p.o.position.copy(p.base).addScaledVector(p.dir, e * u.R)); items[id].position.y = u.y0 + f * u.r * (.75 + .05 * Math.sin(clock * 2)); S.face = S.face || 0; items[id].rotation.set(f * .1 * Math.sin(clock * 1.3), S.face * 2.75, f * .12 * Math.sin(clock * .9 + 1));
      u.props.forEach((p) => { const q = p.userData; q.spin.rotation.y += dt * q.dir * (me ? .5 + f * 46 : .5); q.blur.material.opacity = f * .3; q.blade.transparent = true; q.blade.opacity = lerp(q.base, .3, f); });
    }
    const it = items[S.id]; wash.material.opacity = S.fly * .75; if (S.fly > .02 && it) { const u = it.userData, y = it.position.y; it.updateMatrixWorld(); const ps = u.props.map((p) => p.getWorldPosition(new THREE.Vector3())), pr = u.r * .3; for (let i = 0; i < NP; i++) { const q = seed[i], c = ps[i % ps.length], a = q[0] * 6.283, k = (q[2] + clock * (.7 + q[1] * .5)) % 1, r = pr * Math.sqrt(q[1]) * (1 + k * k * 1.6); pp[i * 3] = c.x + Math.cos(a) * r; pp[i * 3 + 1] = Math.max(.02, c.y * (1 - k)); pp[i * 3 + 2] = c.z + Math.sin(a) * r; } pg.attributes.position.needsUpdate = true; }
    renderer.render(scene, cam);
  }
  function resize() { const r = canvas.getBoundingClientRect(); S.w = r.width; S.h = r.height; renderer.setPixelRatio(still || manual ? 1 : Math.min(devicePixelRatio, S.w < 860 ? 1.5 : 2)); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; }

  let drag = null, moved = 0; const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); S.vy = -dx * .006; if (e.pointerType === 'mouse') S.vp = dy * .004; });
  const up = (e) => { if (drag && moved < 6 && e.type === 'pointerup') { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObjects(Object.values(items), true)[0]; if (h && h.object.userData.id && (S.mode === 'fleet' || h.object.userData.id !== S.id)) onPick(h.object.userData.id); } drag = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let visible = true, running = false; if (!still && !manual) new IntersectionObserver((e) => { visible = e[0].isIntersecting; loop(); }).observe(canvas); addEventListener('resize', resize); resize();
  let after = null;
  function loop() { if (running || !visible || still || manual) return; running = true; last = performance.now(); const tick = (n) => { if (!visible || document.hidden) { running = false; return; } frame(n); if (after) after(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  return { select, rebuild, callouts, resize, frame, state: S, start: (cb) => { after = cb; loop(); }, fleet: (on) => { S.mode = on ? 'fleet' : 'build'; fly(); }, explode: (on) => { S.explodeT = on ? 1 : 0; }, flight: (on) => { S.flyT = on ? 1 : 0; }, project: (id) => { const u = items[id]; V.set(u.position.x, u.userData.h * 1.05 + .4, 0).project(cam); return [(V.x + 1) / 2 * S.w, (1 - V.y) / 2 * S.h]; } };
}
