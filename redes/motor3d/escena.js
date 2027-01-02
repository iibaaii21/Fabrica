// Motor 3D (three.js) para Ocurrió de verdad / Motor para torpes.
// Estilo cartoon: MeshToonMaterial + contorno negro (casco invertido).
import * as THREE from './node_modules/three/build/three.module.js';

const W = 720, H = 1280;
const canvas = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.setPixelRatio(1); R.autoClear = false;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;

const grad = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 4;
  const x = c.getContext('2d'); [80, 160, 220, 255].forEach((v, i) => { x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 4); });
  const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();

const OUT = new THREE.MeshBasicMaterial({ color: 0x141414, side: THREE.BackSide });
function M(color, geo, outline = 0.035) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, gradientMap: grad }));
  m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (outline > 0) { const o = new THREE.Mesh(geo, OUT); o.scale.setScalar(1 + outline); g.add(o); }
  g.userData.mesh = m; return g;
}
const S = (r, ws = 32) => new THREE.SphereGeometry(r, ws, ws / 2);
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z, 2, 2, 2);
const C = (rt, rb, h, s = 32) => new THREE.CylinderGeometry(rt, rb, h, s);
function at(o, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; }
function rot(o, x = 0, y = 0, z = 0) { o.rotation.set(x, y, z); return o; }

function textTex(txt, col = '#FFD400', bg = null, w = 1024, h = 256, fs = 150) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = `bold ${fs}px Poppins, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  while (x.measureText(txt).width > w * 0.9 && fs > 30) { fs -= 8; x.font = `bold ${fs}px Poppins, Arial Black, sans-serif`; }
  x.lineWidth = fs * 0.14; x.strokeStyle = '#141414'; if (!/^#(1|3B)/i.test(col)) x.strokeText(txt, w / 2, h / 2); x.fillStyle = col; x.fillText(txt, w / 2, h / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function label(txt, w = 2.2, col = '#3B2A1F', bg = '#F0E1BE') {
  const g = M(0xF0E1BE, B(w, w / 4, 0.08));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, w / 4 * 0.9), new THREE.MeshBasicMaterial({ map: textTex(txt, col, bg), transparent: true }));
  p.position.z = 0.05; g.add(p); return g;
}

// ------------------------------------------------------------- PEREZOSO 3D
const BROWN = 0xA07D5C, CREAM = 0xEAD5B3, DARK = 0x3B2A1F;
function sloth(canal) {
  const g = new THREE.Group(), odv = canal === 'odv';
  const body = at(M(odv ? 0xF6F4EC : 0x1c1c1c, C(0.75, 1.0, 1.3)), 0, -1.35, 0); g.add(body);
  if (odv) { const br = at(M(0xE8B630, C(0.14, 0.14, 0.06)), 0.42, -0.95, 0.78); rot(br, Math.PI / 2, 0, 0); g.add(br);
    const sash = at(M(0xD9D4C8, B(0.25, 1.4, 0.05), 0), 0.1, -1.3, 0.86); rot(sash, 0, 0, 0.6); g.add(sash); }
  else { const col = at(M(0xFF8A1F, C(0.55, 0.62, 0.18)), 0, -0.68, 0); g.add(col);
    const wr = new THREE.Group(); wr.add(at(M(0xAAB0BA, B(0.16, 1.6, 0.1)), 0, 0, 0));
    wr.add(at(M(0xAAB0BA, new THREE.TorusGeometry(0.22, 0.08, 12, 24, Math.PI * 1.5)), 0, 0.9, 0));
    at(wr, 0.85, -0.6, 0.3); rot(wr, 0, 0, -0.6); g.add(wr); }
  const head = new THREE.Group(); g.add(head); g.userData.head = head;
  head.add(at(M(BROWN, S(1)), 0, 0, 0, 1, 0.95, 0.9));
  for (let i = 0; i < 5; i++) head.add(rot(at(M(BROWN, new THREE.ConeGeometry(0.12, 0.35, 12)), -0.4 + i * 0.2, 0.95, 0.1), 0, 0, (i - 2) * -0.25));
  head.add(at(M(CREAM, S(0.82), 0.02), 0, -0.12, 0.3, 1, 0.82, 0.75));
  const eyes = [];
  for (const sx of [-1, 1]) {
    const patch = at(M(DARK, S(0.3), 0), sx * 0.36, 0.02, 0.78, 1.25, 0.8, 0.4); rot(patch, 0, 0, sx * 0.45); head.add(patch);
    const e = new THREE.Group(); at(e, sx * 0.35, 0.04, 0.88);
    e.add(at(M(0xffffff, S(0.13), 0.06), 0, 0, 0, 1, 1, 0.6));
    const pu = at(M(0x111111, S(0.06), 0), sx * 0.02, -0.02, 0.07); e.add(pu);
    const lid = at(M(DARK, S(0.14, 24), 0), 0, 0.07, 0.01, 1.05, 0.55, 0.7); e.add(lid);
    e.userData = { lid, pu }; head.add(e); eyes.push(e);
  }
  g.userData.eyes = eyes;
  const brL = rot(at(M(0x141414, B(0.28, 0.05, 0.05), 0), -0.35, 0.27, 0.9), 0, 0, 0.05); head.add(brL);
  const brR = rot(at(M(0x141414, B(0.28, 0.05, 0.05), 0), 0.36, 0.36, 0.88), 0, 0, -0.25); head.add(brR);
  g.userData.brows = [brL, brR];
  head.add(at(M(0x141414, S(0.12), 0.02), 0, -0.22, 1.0, 1.3, 0.8, 0.8));
  const mouth = at(M(0x2a0e0e, S(0.13), 0), 0.04, -0.47, 0.88, 1.4, 0.25, 0.5); head.add(mouth); g.userData.mouth = mouth;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24, Math.PI * 0.8), new THREE.MeshBasicMaterial({ color: 0x141414 }));
  at(smile, 0.05, -0.38, 0.9); rot(smile, 0, 0, Math.PI * 1.15); head.add(smile); g.userData.smile = smile;
  if (odv) {
    const gl = new THREE.Group();
    for (const sx of [-1, 1]) gl.add(at(M(0x111111, B(0.42, 0.26, 0.06), 0.06), sx * 0.34, 0.04, 1.0));
    gl.add(at(M(0x111111, B(0.3, 0.05, 0.05), 0), 0, 0.1, 1.0)); head.add(gl); g.userData.glasses = gl;
    const laurel = new THREE.Group();
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const l = at(M(0x5CA848, S(0.12, 12), 0.08), Math.cos(a) * 0.78, 0, Math.sin(a) * 0.7, 1.4, 0.6, 0.7); rot(l, 0, -a, 0.4); laurel.add(l); }
    at(laurel, 0.05, 0.7, 0); rot(laurel, 0.15, 0, 0.18); head.add(laurel);
  } else {
    const cap = at(M(0xD62828, new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)), 0, 0.35, -0.05, 1.02, 0.7, 0.95); head.add(cap);
    const brim = rot(at(M(0xB41C1C, C(0.45, 0.45, 0.06)), 0, 0.38, -1.0, 1, 1, 1.2), 0.15, 0, 0); head.add(brim);
    head.add(at(M(0x5a5652, S(0.12), 0), -0.55, -0.3, 0.72, 1.3, 0.8, 0.3));
    const pick = rot(at(M(0xDEBE82, C(0.02, 0.02, 0.6), 0.1), 0.42, -0.5, 0.9), 0, 0, 1.2); head.add(pick);
  }
  return g;
}
function poseSloth(s, mood, mouth, blink, t) {
  const shock = mood === 'shock';
  s.userData.head.rotation.set(Math.sin(t * 1.3) * 0.05, Math.sin(t * 0.9) * 0.12, Math.sin(t * 1.1) * 0.05);
  s.userData.head.position.y = Math.sin(t * 3) * 0.03;
  for (const e of s.userData.eyes) {
    const l = e.userData.lid; l.visible = !shock || blink;
    l.scale.y = blink ? 1.25 : 0.55; l.position.y = blink ? 0.0 : 0.07;
    e.scale.setScalar(shock ? 1.35 : 1);
  }
  s.userData.brows[0].position.y = shock ? 0.42 : 0.27; s.userData.brows[1].position.y = shock ? 0.44 : 0.36;
  const m = s.userData.mouth; m.scale.set(1.4, 0.25 + mouth * 1.3, 0.5); m.visible = mouth > 0.05 || shock;
  if (shock) m.scale.set(1.2, 0.9, 0.5);
  s.userData.smile.visible = !m.visible;
  if (s.userData.glasses) { s.userData.glasses.position.y = shock ? 0.42 : 0; s.userData.glasses.rotation.x = shock ? -0.5 : 0; }
}

// ------------------------------------------------------------- OBJETOS 3D
const MOL = 0x7A4216;
const ICONS = {
  tank: () => { const g = new THREE.Group(); g.add(at(M(0x6E625A, C(1.2, 1.2, 3.0)), 0, 0, 0));
    g.add(at(M(0x8C8076, C(1.25, 1.25, 0.12)), 0, 1.5, 0));
    for (let y = -1.2; y <= 1.2; y += 0.6) g.add(at(M(0x4e4640, C(1.22, 1.22, 0.05), 0), 0, y, 0));
    const l = label('MELAZA', 1.6); at(l, 0, 0.3, 1.22); g.add(l); return g; },
  leak: () => { const g = ICONS.tank(); for (let i = 0; i < 3; i++) g.add(at(M(MOL, S(0.18)), -0.4 + i * 0.4, -1.6 - i * 0.2, 1.0, 0.8, 1.3, 0.8));
    g.add(at(M(0x9A5A28, C(1.4, 1.4, 0.05)), 0, -1.55, 0.6)); return g; },
  paint: () => { const g = ICONS.tank(); g.add(at(M(0x7E4A22, C(1.23, 1.23, 0.9), 0), 0, 0.3, 0));
    const r = new THREE.Group(); r.add(rot(at(M(0xC8463C, C(0.25, 0.25, 1.0)), 0, 0, 0), 0, 0, Math.PI / 2)); r.add(at(M(0x333333, C(0.05, 0.05, 1.4)), 0.4, -0.7, 0));
    at(r, 1.5, 0.6, 1.0); g.add(r); return g; },
  wave: () => { const g = new THREE.Group(); const sh = new THREE.Shape();
    sh.moveTo(-2.4, -1); sh.lineTo(2.2, -1); sh.lineTo(2.2, -0.4); sh.quadraticCurveTo(1.9, 1.6, 0.6, 1.7);
    sh.quadraticCurveTo(-0.5, 1.75, -0.6, 1.0); sh.quadraticCurveTo(-0.3, 1.25, 0.2, 1.1); sh.quadraticCurveTo(-0.6, 0.4, -1.2, -0.2);
    sh.quadraticCurveTo(-1.8, -0.5, -2.4, -0.6); sh.lineTo(-2.4, -1);
    g.add(at(M(MOL, new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, curveSegments: 24 })), 0, 0, -1.1));
    for (let i = 0; i < 4; i++) g.add(at(M(0xE6B46E, S(0.12, 12), 0), -1.6 + i * 1.0, -0.5 + Math.sin(i) * 0.2, 1.2, 1.4, 0.6, 0.6));
    const h = new THREE.Group(); h.add(at(M(0xEDE3CF, B(0.6, 0.5, 0.5)), 0, 0, 0)); h.add(rot(at(M(0xC0392B, new THREE.ConeGeometry(0.5, 0.4, 4)), 0, 0.45, 0), 0, Math.PI / 4, 0));
    at(h, -1.0, 0.1, 1.3); rot(h, 0.2, 0.3, 0.5); g.add(h); return g; },
  pancakes: () => { const g = new THREE.Group(); g.add(at(M(0xF2F2F2, C(1.6, 1.6, 0.1)), 0, -0.9, 0));
    for (let i = 0; i < 4; i++) g.add(at(M(0xE2AC62, C(1.1, 1.1, 0.3)), 0, -0.65 + i * 0.32, 0));
    g.add(at(M(0x9A5A28, C(1.0, 1.05, 0.08), 0), 0, 0.68, 0)); g.add(at(M(0xFFE478, B(0.5, 0.25, 0.4)), 0, 0.85, 0));
    for (let i = 0; i < 5; i++) { const a = i * 1.25; g.add(at(M(0x9A5A28, C(0.08, 0.08, 0.6 + i % 2 * 0.3), 0), Math.cos(a) * 1.05, 0.35, Math.sin(a) * 1.05)); }
    return g; },
  clipboard: () => { const g = new THREE.Group(); g.add(at(M(0xC4965F, B(2.2, 3.0, 0.12)), 0, 0, 0)); g.add(at(M(0xffffff, B(1.9, 2.5, 0.05), 0), 0, -0.1, 0.08));
    g.add(at(M(0x999999, B(0.8, 0.3, 0.15)), 0, 1.5, 0.05));
    for (let i = 0; i < 4; i++) { const y = 0.8 - i * 0.55; for (const r of [0.7, -0.7]) g.add(rot(at(M(0xE02828, B(0.35, 0.08, 0.05), 0), -0.55, y, 0.14), 0, 0, r)); g.add(at(M(0xaaaaaa, B(0.9, 0.07, 0.03), 0), 0.3, y, 0.12)); }
    return g; },
  calendar: (sc) => { const g = new THREE.Group(); g.add(at(M(0xffffff, B(2.4, 2.6, 0.25)), 0, 0, 0)); g.add(at(M(0xDE3232, B(2.42, 0.7, 0.27)), 0, 1.0, 0));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), new THREE.MeshBasicMaterial({ map: textTex(sc.cal1 || '15', '#1e1e1e', '#ffffff', 512, 400, 330), transparent: true })); at(p, 0, -0.3, 0.14); g.add(p);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), new THREE.MeshBasicMaterial({ map: textTex(sc.cal2 || 'ENE', '#ffffff', '#DE3232', 1024, 256, 150), transparent: true })); at(q, 0, 1.0, 0.15); g.add(q);
    for (const x of [-0.7, 0.7]) g.add(at(M(0x999999, C(0.08, 0.08, 0.5)), x, 1.45, 0)); return g; },
  boom: () => { const g = new THREE.Group(); const cols = [0xE63C1E, 0xFF961E, 0xFFE650];
    cols.forEach((c, i) => g.add(at(M(c, new THREE.IcosahedronGeometry(1.5 - i * 0.4, 0), 0.03), 0, 0, i * 0.3)));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(rot(at(M(0xFF961E, new THREE.ConeGeometry(0.25, 1.0, 6)), Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0), 0, 0, a - Math.PI / 2)); }
    return g; },
  runner: () => { const g = new THREE.Group(); const k = 0x222222;
    g.add(at(M(0xffffff, S(0.35)), 0, 1.5, 0)); g.add(rot(at(M(k, C(0.1, 0.1, 1.3)), 0, 0.6, 0), 0, 0, 0.2));
    g.add(rot(at(M(k, C(0.08, 0.08, 1.0)), 0.45, 0.85, 0), 0, 0, 1.1)); g.add(rot(at(M(k, C(0.08, 0.08, 1.0)), -0.4, 0.8, 0), 0, 0, -1.2));
    g.add(rot(at(M(k, C(0.09, 0.09, 1.2)), 0.35, -0.4, 0), 0, 0, 0.6)); g.add(rot(at(M(k, C(0.09, 0.09, 1.2)), -0.4, -0.45, 0), 0, 0, -0.7));
    const w = ICONS.wave(); at(w, -2.6, -0.5, -1.5, 0.7); g.add(w); return g; },
  rails: () => { const g = new THREE.Group(); for (const x of [-1.6, 0, 1.6]) g.add(at(M(0x5A646E, B(0.25, 2.2, 0.25)), x, -0.6, 0));
    g.add(rot(at(M(0x7A848E, B(1.8, 0.3, 0.8)), -1.0, 0.6, 0), 0, 0, 0.1)); g.add(rot(at(M(0x7A848E, B(1.8, 0.3, 0.8)), 1.0, 0.3, 0), 0, 0, -0.55));
    g.add(at(M(MOL, B(5, 0.5, 2.5)), 0, -1.6, 0)); return g; },
  harbor: () => { const g = new THREE.Group(); g.add(at(M(0x8C5624, B(5, 0.4, 3)), 0, -1, 0));
    const b = new THREE.Group(); b.add(at(M(0xDC463C, B(1.6, 0.4, 0.7)), 0, 0, 0)); b.add(at(M(0x333333, C(0.04, 0.04, 1.6)), 0, 0.9, 0));
    b.add(rot(at(M(0xffffff, new THREE.ConeGeometry(0.5, 1.3, 3)), 0.25, 0.95, 0), 0, 0, 0)); at(b, 0, -0.6, 0); g.add(b);
    g.add(at(M(0xFFCD32, S(0.45)), 1.6, 1.4, -1)); return g; },
  gavel: () => { const g = new THREE.Group(); g.add(at(M(0x96603A, C(1.0, 1.1, 0.3)), -0.6, -1.0, 0));
    const h = new THREE.Group(); h.add(rot(at(M(0x96603A, C(0.3, 0.3, 1.1)), 0, 0, 0), 0, 0, Math.PI / 2)); h.add(at(M(0xBE824A, C(0.08, 0.08, 1.8)), 0, -0.9, 0));
    at(h, -0.6, 0.4, 0); rot(h, 0, 0, 0.5); g.add(h);
    const bag = new THREE.Group(); bag.add(at(M(0x78AA50, S(0.8)), 0, 0, 0, 1, 1.1, 1)); bag.add(at(M(0x78AA50, new THREE.ConeGeometry(0.3, 0.5, 16)), 0, 0.95, 0));
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: textTex('$', '#FFF078', null, 256, 256, 200), transparent: true })); at(t, 0, -0.05, 0.82); bag.add(t);
    at(bag, 1.1, -0.4, 0); g.add(bag); return g; },
  car: (sc, kind = 'A') => { const g = new THREE.Group(); const col = kind === 'A' ? 0xC8CED6 : 0xA4BEA8;
    if (kind === 'A') { g.add(at(M(col, B(3.6, 0.6, 1.5)), 0, 0, 0)); const cab = at(M(col, S(1)), -0.1, 0.35, 0, 1.5, 0.55, 0.72); g.add(cab);
      g.add(at(M(0x6EAADC, S(1), 0), 0.25, 0.42, 0, 0.9, 0.42, 0.66)); g.add(at(M(col, B(0.8, 0.45, 1.56), 0.02), 1.1, -0.1, 0)); }
    else { g.add(at(M(col, B(3.8, 0.7, 1.6)), 0, 0, 0)); g.add(at(M(col, B(2.0, 0.65, 1.5)), -0.1, 0.62, 0)); g.add(at(M(0x6EAADC, B(1.8, 0.45, 1.52), 0), -0.1, 0.65, 0)); }
    for (const [x, z] of [[-1.15, 0.78], [1.15, 0.78], [-1.15, -0.78], [1.15, -0.78]]) { if (kind === 'A' && x > 0 && z > 0) continue;
      g.add(rot(at(M(0x282828, C(0.42, 0.42, 0.3)), x, -0.35, z), Math.PI / 2, 0, 0)); }
    return g; },
  drop: () => { const g = new THREE.Group(); g.add(at(M(0x46B45A, S(1)), 0, -0.3, 0)); g.add(at(M(0x46B45A, new THREE.ConeGeometry(0.86, 1.4, 32)), 0, 0.85, 0)); return g; },
  alu: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(rot(at(M(0xC8CED6 + i * 0x0a0a0a, B(2.2, 1.5, 0.08)), -0.5 + i * 0.5, 0.4 - i * 0.4, -i * 0.3), 0, 0.3, 0)); return g; },
  scale: () => { const g = new THREE.Group(); g.add(at(M(0xDC463C, B(2.6, 0.9, 1.6)), 0, -0.6, 0)); g.add(at(M(0xC8C8C8, C(1.3, 1.3, 0.12)), 0, 0, 0));
    const f = rot(at(M(0xffffff, S(0.5)), 0, 0.9, 0, 0.35, 2.0, 0.12), 0, 0, 0.6); g.add(f); return g; },
  engine: () => { const g = new THREE.Group(); g.add(at(M(0x78808C, B(2.6, 1.6, 1.4)), 0, -0.4, 0));
    for (let i = 0; i < 3; i++) { g.add(at(M(0xA0A8B4, C(0.32, 0.32, 0.9)), -0.8 + i * 0.8, 0.8, 0)); g.add(at(M(0x5a5a5a, C(0.2, 0.2, 0.15)), -0.8 + i * 0.8, 1.3, 0)); }
    const bolt = new THREE.Shape([[0, 1], [-0.45, 0], [-0.05, 0], [-0.3, -1], [0.45, 0.2], [0.05, 0.2], [0.3, 1]].map(p => new THREE.Vector2(p[0], p[1])));
    g.add(at(M(0xFFD600, new THREE.ExtrudeGeometry(bolt, { depth: 0.2, bevelEnabled: false })), 1.6, 0.9, 0.3, 0.8)); return g; },
  wind: (sc) => { const g = ICONS.car(sc, 'A'); for (let i = 0; i < 3; i++) g.add(rot(at(M(0x4696DC, new THREE.TorusGeometry(2.2, 0.04, 6, 40, 1.4), 0), 0.2, -0.4 + i * 0.25, 0.9 - i * 0.6), 0, 0, 0.9)); return g; },
  trophy: () => { const g = new THREE.Group(); g.add(at(M(0xF0BE28, C(1.0, 0.5, 1.4)), 0, 0.6, 0)); g.add(at(M(0xF0BE28, C(0.15, 0.15, 0.7)), 0, -0.4, 0));
    g.add(at(M(0x96643C, B(1.4, 0.5, 1.0)), 0, -0.9, 0)); for (const x of [-1, 1]) g.add(rot(at(M(0xF0BE28, new THREE.TorusGeometry(0.35, 0.08, 8, 20)), x * 1.0, 0.7, 0), 0, 0, 0)); return g; },
  seats: () => { const g = new THREE.Group(); for (const x of [-0.75, 0.75]) { g.add(at(M(0x3C3C46, B(1.1, 0.35, 1.0)), x, -0.6, 0)); g.add(rot(at(M(0x3C3C46, B(1.0, 1.6, 0.3)), x, 0.3, -0.45), -0.15, 0, 0)); g.add(at(M(0x3C3C46, B(0.6, 0.35, 0.25)), x, 1.25, -0.55)); } return g; },
  tag: (sc = {}) => { const g = new THREE.Group(); const sh = new THREE.Shape([[-1.2, -0.8], [0.6, -0.8], [1.3, 0], [0.6, 0.8], [-1.2, 0.8]].map(p => new THREE.Vector2(p[0], p[1])));
    g.add(M(0xFFD600, new THREE.ExtrudeGeometry(sh, { depth: 0.15, bevelEnabled: false })));
    const t = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: textTex(sc.cur || '£', '#1e1e1e', null, 256, 256, 200), transparent: true })); at(t, 0, 0, 0.17); g.add(t); return g; },
  // --- cubo de madera (Guerra del Cubo)
  bucket: () => { const g = new THREE.Group(); g.add(at(M(0x9A6332, C(1.15, 0.85, 1.9, 14)), 0, 0, 0));
    for (const y of [-0.6, 0.55]) g.add(at(M(0x5A5F66, C(1.18 - (y + 0.95) * 0.08, 1.18 - (y + 0.95) * 0.08, 0.16, 32)), 0, y, 0));
    g.add(at(M(0x4A2E14, C(1.0, 1.0, 0.05, 32), 0), 0, 0.93, 0));
    g.add(rot(at(M(0x5A5F66, new THREE.TorusGeometry(1.1, 0.07, 8, 32, Math.PI)), 0, 0.95, 0), 0, 0, 0)); return g; },
  castle: () => { const g = new THREE.Group(); const st = 0xB9AE9C; g.add(at(M(st, B(3.0, 1.8, 1.2)), 0, -0.4, 0));
    for (const x of [-1.6, 1.6]) { g.add(at(M(st, C(0.6, 0.6, 2.8, 16)), x, 0.1, 0)); g.add(at(M(0xC0392B, new THREE.ConeGeometry(0.75, 1.0, 16)), x, 2.0, 0)); }
    for (let i = 0; i < 4; i++) g.add(at(M(st, B(0.35, 0.35, 1.2)), -0.9 + i * 0.6, 0.65, 0));
    g.add(at(M(0x4A2E14, B(0.8, 1.0, 0.1)), 0, -0.8, 0.62)); return g; },
  swords: () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Group();
      w.add(at(M(0xD6DCE4, B(0.28, 3.0, 0.1)), 0, 0.6, 0)); w.add(at(M(0xC8A040, B(1.2, 0.2, 0.25)), 0, -0.95, 0)); w.add(at(M(0x5A3A1E, C(0.12, 0.12, 0.7)), 0, -1.4, 0));
      rot(w, 0, 0, s * 0.6); at(w, s * 0.2, 0, s * 0.1); g.add(w); } return g; },
  flag: () => { const g = new THREE.Group(); g.add(at(M(0x5A3A1E, C(0.08, 0.08, 3.6)), -1.0, 0, 0));
    const sh = new THREE.Shape([[0, 0.7], [2.0, 0], [0, -0.7]].map(p => new THREE.Vector2(p[0], p[1])));
    g.add(at(M(0x466EC8, new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false })), -1.0, 1.0, 0)); g.add(at(M(0xffffff, S(0.18)), -0.4, 1.0, 0.08, 1, 1, 0.3)); return g; },
  book: () => { const g = new THREE.Group(); g.add(rot(at(M(0x8E2D2D, B(2.4, 0.35, 3.0)), 0, 0, 0), 0.5, 0, 0));
    g.add(rot(at(M(0xF5ECD6, B(2.2, 0.3, 2.85), 0), 0.08, 0.02, 0), 0.5, 0, 0)); return g; },
  f1: () => { const g = new THREE.Group(); const red = 0xD8262E, wh = 0xF2F2F2;
    g.add(at(M(wh, B(3.6, 0.5, 0.9)), 0, 0, 0)); g.add(at(M(red, B(2.0, 0.6, 1.7)), 0.3, 0, 0));
    g.add(rot(at(M(red, new THREE.ConeGeometry(0.42, 1.4, 4)), -2.3, 0, 0), 0, 0, Math.PI / 2));
    g.add(at(M(red, B(0.6, 0.12, 2.4)), -2.9, -0.2, 0)); g.add(at(M(0x1E1E1E, S(0.35)), -0.3, 0.5, 0));
    for (const [x, z] of [[-1.6, 1.1], [-1.6, -1.1], [1.3, 1.15], [1.3, -1.15]]) g.add(rot(at(M(0x222222, C(0.65, 0.65, 0.55)), x, 0, z), Math.PI / 2, 0, 0));
    const fan = ICONS.fan(); at(fan, 2.05, 0.35, 0, 0.6); rot(fan, 0, Math.PI / 2, 0); g.add(fan);
    const o = new THREE.Group(); o.add(g); rot(g, 0.55, -0.5, 0); return o; },
  fan: () => { const g = new THREE.Group(); g.add(at(M(0x3A3A3A, B(3.4, 3.4, 0.35)), 0, 0, -0.25));
    g.add(at(M(0x6A7078, C(1.5, 1.5, 0.4, 40), 0).rotateX(Math.PI / 2), 0, 0, -0.05));
    for (let i = 0; i < 10; i++) g.add(rot(at(M(0xC4CAD2, B(0.55, 1.25, 0.06), 0.02), Math.cos(i * Math.PI / 5) * 0.72, Math.sin(i * Math.PI / 5) * 0.72, 0.2), 0.5, 0, i * Math.PI / 5 - Math.PI / 2));
    g.add(at(M(0xD8262E, C(0.38, 0.38, 0.5)).rotateX(Math.PI / 2), 0, 0, 0.3)); return g; },
};
ICONS.flee = () => { const g = ICONS.runner(); g.remove(g.children[g.children.length - 1]); return g; };
ICONS.carA = (sc) => ICONS.car(sc, 'A'); ICONS.carB = (sc) => ICONS.car(sc, 'B');

// ---- maratón 1904 y Tyrrell P34
ICONS.p34 = () => { const g = new THREE.Group(); const bl = 0x1E46A0, wh = 0xF2F2F2;
  g.add(at(M(bl, B(3.8, 0.45, 0.9)), 0, 0, 0)); g.add(at(M(bl, B(1.8, 0.6, 1.7)), 0.7, 0, 0));
  g.add(rot(at(M(bl, new THREE.ConeGeometry(0.4, 1.4, 4)), -2.4, 0, 0), 0, 0, Math.PI / 2));
  g.add(at(M(wh, B(0.5, 0.1, 1.6)), -2.9, -0.15, 0)); g.add(at(M(wh, B(0.5, 0.1, 2.0)), 2.0, 0.9, 0)); g.add(at(M(0x333333, B(0.1, 0.8, 0.1)), 2.0, 0.5, 0));
  g.add(at(M(0xF0C828, S(0.33)), 0.1, 0.5, 0));
  for (const x of [-2.0, -1.2]) for (const z of [0.75, -0.75]) g.add(rot(at(M(0x222222, C(0.36, 0.36, 0.35)), x, -0.1, z), Math.PI / 2, 0, 0));
  for (const z of [1.15, -1.15]) g.add(rot(at(M(0x222222, C(0.7, 0.7, 0.6)), 1.4, 0, z), Math.PI / 2, 0, 0));
  const o = new THREE.Group(); o.add(g); rot(g, 0.55, -0.5, 0); return o; };
ICONS.p34air = (sc) => { const g = ICONS.p34(sc); for (let i = 0; i < 3; i++) g.add(rot(at(M(0x4696DC, new THREE.TorusGeometry(2.4, 0.04, 6, 40, 1.4), 0), 0.2, -0.2 + i * 0.25, 0.9 - i * 0.6), 0, 0, 0.9)); return g; };
ICONS.tyre = () => { const g = new THREE.Group(); g.add(rot(at(M(0x222222, new THREE.TorusGeometry(0.9, 0.42, 16, 40)), -1.0, 0, 0), 0, 0.3, 0));
  g.add(rot(at(M(0x999999, C(0.6, 0.6, 0.3)), -1.0, 0, 0), Math.PI / 2, 0.3, 0));
  for (const y of [0.7, -0.7]) { g.add(at(M(0x222222, new THREE.TorusGeometry(0.42, 0.2, 12, 30)), 1.3, y, 0)); g.add(rot(at(M(0x999999, C(0.26, 0.26, 0.2)), 1.3, y, 0), Math.PI / 2, 0, 0)); }
  return g; };
ICONS.oldcar = () => { const g = new THREE.Group(); g.add(at(M(0x284690, B(3.0, 0.9, 1.6)), 0, 0, 0)); g.add(at(M(0x284690, B(1.2, 0.8, 1.5)), -0.4, 0.8, 0));
  g.add(at(M(0x222222, B(2.6, 0.08, 1.7)), 0.1, 1.5, 0)); g.add(at(M(0xF0D2AA, S(0.28)), -0.3, 1.45, 0));
  for (const [x, z] of [[-1.0, 0.9], [-1.0, -0.9], [1.0, 0.9], [1.0, -0.9]]) g.add(rot(at(M(0x222222, C(0.6, 0.6, 0.2)), x, -0.5, z), Math.PI / 2, 0, 0));
  for (let i = 0; i < 4; i++) g.add(at(M(0xC8B496, S(0.5 + i * 0.1)), 2.0 + i * 0.6, -0.4 + i * 0.25, -0.2));
  const o = new THREE.Group(); o.add(g); rot(g, 0.3, -0.5, 0); return o; };
ICONS.poison = () => { const g = new THREE.Group(); g.add(at(M(0x5AAA50, C(0.9, 1.0, 2.2, 8)), 0, -0.3, 0)); g.add(at(M(0x5AAA50, C(0.3, 0.9, 0.6, 8)), 0, 1.1, 0));
  g.add(at(M(0x7A5030, C(0.3, 0.3, 0.5)), 0, 1.6, 0)); const l = label('VENENO', 1.6, '#141414'); at(l, 0, -0.3, 0.97); g.add(l); return g; };
ICONS.apple = () => { const g = new THREE.Group(); g.add(at(M(0xBE2828, S(1.3)), 0, 0, 0, 1, 0.9, 1));
  g.add(at(M(0x5A3A1E, C(0.07, 0.07, 0.6)), 0, 1.3, 0)); g.add(rot(at(M(0x5AAA50, S(0.3)), 0.3, 1.4, 0, 1, 0.4, 0.6), 0, 0, -0.5));
  for (const [x, y] of [[-0.6, 0.2], [0.4, -0.5], [0.1, 0.6]]) g.add(at(M(0x6E5028, S(0.28), 0), x, y, 1.05, 1, 1, 0.4)); return g; };
ICONS.thermo = () => { const g = new THREE.Group(); g.add(at(M(0xFFFFFF, C(0.35, 0.35, 3.0)), 0, 0.5, 0)); g.add(at(M(0xDE3232, S(0.7)), 0, -1.2, 0));
  g.add(at(M(0xDE3232, C(0.2, 0.2, 2.2), 0), 0, 0.1, 0.2)); g.add(at(M(0xFFCD32, S(0.5)), 1.6, 1.8, -0.5)); return g; };
ICONS.well = () => { const g = new THREE.Group(); g.add(at(M(0xB9AE9C, C(1.3, 1.3, 1.2)), 0, -0.8, 0)); g.add(at(M(0x285090, C(1.15, 1.15, 0.1), 0), 0, -0.15, 0));
  for (const x of [-1.1, 1.1]) g.add(at(M(0x6E4622, B(0.15, 2.0, 0.15)), x, 0.6, 0));
  g.add(at(M(0xC0392B, new THREE.ConeGeometry(1.8, 0.9, 4)), 0, 1.9, 0)); return g; };
ICONS.medal = () => { const g = new THREE.Group(); g.add(rot(at(M(0x3C6ED2, B(0.4, 1.8, 0.1)), -0.35, 1.2, 0), 0, 0, 0.3)); g.add(rot(at(M(0xDE3232, B(0.4, 1.8, 0.1)), 0.35, 1.2, 0), 0, 0, -0.3));
  g.add(rot(at(M(0xF0BE28, C(1.1, 1.1, 0.25)), 0, -0.4, 0), Math.PI / 2, 0, 0)); const l = label('1', 0.9, '#FFFFFF', '#F0BE28'); at(l, 0, -0.4, 0.15); g.add(l); return g; };
// ---- ballena de Oregón (1970) y Mercedes CLR (Le Mans 1999)
ICONS.whale = () => { const g = new THREE.Group(); const gr = 0x5A6E82;
  g.add(at(M(gr, S(1.3)), 0, 0, 0, 2.2, 0.85, 0.9)); g.add(at(M(gr, B(1.6, 1.7, 1.7)), -2.0, 0.05, 0));
  g.add(at(M(0xD7DCE2, S(1.0), 0.02), -0.2, -0.55, 0.15, 2.0, 0.4, 0.7));
  const tail = new THREE.Group(); tail.add(at(M(gr, C(0.35, 0.6, 1.4)), 0, 0, 0)); 
  for (const z of [0.6, -0.6]) tail.add(rot(at(M(gr, B(0.25, 0.9, 0.5)), 0, 0.75, z), z > 0 ? 0.6 : -0.6, 0, 0));
  rot(at(tail, 3.1, 0.3, 0), 0, 0, -1.2); g.add(tail);
  for (const z of [0.86, -0.86]) g.add(at(M(0xffffff, S(0.13), 0.06), -2.2, 0.35, z)); for (const z of [0.95, -0.95]) g.add(at(M(0x111111, S(0.06), 0), -2.25, 0.35, z));
  g.add(at(M(0xE6C88C, B(8.5, 0.3, 4.0)), 0, -1.25, 0));
  const o = new THREE.Group(); o.add(g); rot(g, 0.35, -0.45, 0); at(o, 0, 0, 0, 1.25); return o; };
ICONS.dynamite = () => { const g = new THREE.Group();
  for (let i = 0; i < 5; i++) { const x = -1.2 + i * 0.6; g.add(at(M(0xD2322D, C(0.28, 0.28, 2.6)), x, 0, (i % 2) * 0.25)); }
  g.add(at(M(0x3A3A3A, B(3.0, 0.25, 0.9)), 0, 0.5, 0.1)); g.add(at(M(0x3A3A3A, B(3.0, 0.25, 0.9)), 0, -0.6, 0.1));
  const l = label('TNT', 1.4, '#FFFFFF', '#141414'); at(l, 0, -0.05, 0.62); g.add(l);
  g.add(rot(at(M(0x222222, C(0.05, 0.05, 1.2), 0), 0, 1.8, 0), 0, 0, 0.4)); g.add(at(M(0xFFC832, S(0.22), 0.1), -0.3, 2.4, 0)); g.add(at(M(0xFF7A1E, S(0.12), 0), -0.3, 2.4, 0.15));
  return g; };
ICONS.blubber = () => { const g = new THREE.Group(); const cs = [0xF2D6CC, 0x5A6E82, 0xE0A890];
  for (let i = 0; i < 9; i++) { const a = i * 2.4; g.add(at(M(cs[i % 3], S(0.35 + (i % 3) * 0.15, 12)), Math.cos(a) * (0.6 + i * 0.25), -1.2 + i * 0.35, Math.sin(a) * 0.5, 1.2, 0.8, 1)); }
  return g; };
ICONS.crushed = () => { const g = new THREE.Group(); const col = 0x2C5E9E;
  g.add(at(M(col, B(4.2, 0.9, 1.9)), 0, -0.5, 0)); g.add(rot(at(M(col, B(2.2, 0.5, 1.8)), 0, 0.1, 0), 0, 0, 0.12));
  g.add(at(M(0xA9C8E6, B(0.05, 0.4, 1.5), 0), 1.12, 0.1, 0)); for (const x of [-1.4, 1.4]) for (const z of [1.0, -1.0]) g.add(rot(at(M(0x222222, C(0.5, 0.5, 0.3)), x, -0.95, z), Math.PI / 2, 0, 0));
  g.add(at(M(0xD9B89A, S(1.0, 16)), -0.2, 0.75, 0, 1.4, 0.7, 1.0)); g.add(at(M(0xC9A27E, S(0.4, 12)), 0.9, 0.5, 0.5));
  const o = new THREE.Group(); o.add(g); rot(g, 0.35, -0.5, 0); return o; };
ICONS.clr = () => { const g = new THREE.Group(); const sv = 0xC8CDD4, dk = 0x2A2A2E;
  g.add(at(M(sv, B(5.0, 0.55, 2.0)), 0, 0, 0)); g.add(at(M(sv, S(1.0)), -0.1, 0.35, 0, 1.2, 0.55, 0.75));
  g.add(at(M(dk, S(0.6), 0.02), -0.4, 0.55, 0, 1.1, 0.5, 0.7)); g.add(at(M(sv, B(1.2, 0.3, 2.0)), -2.7, -0.1, 0));
  g.add(at(M(dk, B(0.4, 0.08, 2.2)), 2.4, 0.75, 0)); for (const z of [0.9, -0.9]) g.add(at(M(dk, B(0.3, 0.5, 0.08)), 2.4, 0.45, z));
  for (const [x, z] of [[-1.6, 1.0], [-1.6, -1.0], [1.5, 1.0], [1.5, -1.0]]) g.add(rot(at(M(0x222222, C(0.5, 0.5, 0.4)), x, -0.3, z), Math.PI / 2, 0, 0));
  const n = label('5', 0.8, '#141414', '#FFFFFF'); at(n, 0.6, 0.05, 1.02); g.add(n);
  const o = new THREE.Group(); o.add(g); rot(g, 0.45, -0.5, 0); return o; };
ICONS.clrfly = (sc) => { const o = ICONS.clr(sc); const g = o.children[0]; rot(g, 0.3, -0.5, 0.85); at(o, 0, 0.4, 0, 0.9);
  for (let i = 0; i < 4; i++) o.add(at(M(0xffffff, B(0.08, 1.4 + i * 0.3, 0.08), 0), 1.6 + i * 0.45, -1.6 - i * 0.15, -0.5));
  return o; };
ICONS.clrair = (sc) => { const o = ICONS.clr(sc); for (let i = 0; i < 3; i++) o.add(rot(at(M(0x4696DC, new THREE.TorusGeometry(2.6, 0.05, 6, 40, 1.4), 0), 0.4, -0.6 + i * 0.3, 0.6 - i * 0.5), 0, 0, 0.9));
  const ar = new THREE.Group(); ar.add(at(M(0x4696DC, C(0.12, 0.12, 1.4)), 0, 0, 0)); ar.add(at(M(0x4696DC, new THREE.ConeGeometry(0.35, 0.6, 16)), 0, 0.95, 0)); at(ar, -1.8, 0.6, 1.2); rot(ar, 0, 0, Math.PI); o.add(ar); return o; };
ICONS.trees = () => { const g = new THREE.Group();
  for (const [x, z, s] of [[-1.8, -0.5, 1], [0, -1, 1.25], [1.8, -0.4, 0.95], [-0.9, 0.8, 0.8], [1.0, 0.9, 0.85]]) {
    g.add(at(M(0x6E4622, C(0.15, 0.2, 0.9)), x, -1.2 * s, z)); g.add(at(M(0x2E7D3A, new THREE.ConeGeometry(0.9 * s, 2.4 * s, 10)), x, 0.2 * s, z)); }
  g.add(at(M(0x5C9A48, B(6, 0.2, 3.5)), 0, -1.75, 0)); return g; };
ICONS.tv = () => { const g = new THREE.Group(); g.add(at(M(0x3A3A3A, B(3.6, 2.6, 0.6)), 0, 0, 0)); g.add(at(M(0x7EC8F0, B(3.0, 2.0, 0.05), 0), 0, 0, 0.32));
  for (const s of [-1, 1]) g.add(rot(at(M(0x222222, C(0.04, 0.04, 1.5), 0), s * 0.5, 1.9, 0), 0, 0, -s * 0.5));
  const l = label('EN DIRECTO', 2.2, '#FFFFFF', '#DE3232'); at(l, 0, -0.6, 0.36); g.add(l); return g; };

// ---- Zanzíbar 1896 y DeLorean
ICONS.clock = () => { const g = new THREE.Group(); g.add(rot(at(M(0xF2F2F2, C(1.6, 1.6, 0.35, 48)), 0, 0, 0), Math.PI / 2, 0, 0));
  g.add(rot(at(M(0xDE3232, new THREE.TorusGeometry(1.6, 0.16, 12, 48)), 0, 0, 0.05), 0, 0, 0));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(at(M(0x141414, B(0.1, 0.28, 0.05), 0), Math.sin(a) * 1.25, Math.cos(a) * 1.25, 0.2)); }
  g.add(rot(at(M(0x141414, B(0.12, 1.1, 0.06), 0), 0.0, 0.5, 0.24), 0, 0, 0)); g.add(rot(at(M(0x141414, B(0.12, 0.8, 0.06), 0), -0.3, -0.15, 0.26), 0, 0, -2.2));
  g.add(at(M(0xDE3232, S(0.14)), 0, 0, 0.28)); g.add(at(M(0xDE3232, C(0.25, 0.25, 0.3)), 0, 1.95, 0)); return g; };
ICONS.warship = () => { const g = new THREE.Group(); const hull = 0x6E4626, sail = 0xF5F0E1;
  g.add(at(M(hull, B(4.6, 0.9, 1.4)), 0, -0.8, 0)); g.add(rot(at(M(hull, new THREE.ConeGeometry(0.7, 1.2, 4)), 2.8, -0.8, 0), 0, 0, -Math.PI / 2));
  g.add(at(M(0xF0C83C, B(4.62, 0.12, 1.42), 0), 0, -0.55, 0)); for (let i = 0; i < 5; i++) g.add(at(M(0x141414, B(0.3, 0.22, 0.05), 0), -1.6 + i * 0.8, -0.85, 0.72));
  for (const [x, h] of [[-1.0, 3.0], [1.0, 2.5]]) { g.add(at(M(0x5A3A1E, C(0.07, 0.07, h)), x, -0.3 + h / 2, 0));
    g.add(at(M(sail, B(1.5, 0.9, 0.06)), x, 0.5, 0.05)); g.add(at(M(sail, B(1.2, 0.8, 0.06)), x, 1.5, 0.05)); }
  g.add(at(M(0xDE3232, B(0.5, 0.3, 0.04)), -0.75, 2.6, 0)); const o = new THREE.Group(); o.add(g); rot(g, 0, -0.35, 0); return o; };
ICONS.sunk = () => { const g = new THREE.Group(); g.add(at(M(0x3C78C8, B(5.4, 1.2, 3.0)), 0, -1.2, 0));
  for (const [x, h, r] of [[-0.8, 2.4, 0.25], [0.9, 1.9, -0.2]]) { const m = at(M(0x5A3A1E, C(0.08, 0.08, h)), x, -0.6 + h / 2, 0); rot(m, 0, 0, r); g.add(m); }
  g.add(rot(at(M(0xF5F0E1, B(0.8, 0.5, 0.05)), -1.05, 1.0, 0.05), 0, 0, 0.25));
  for (const [x, z] of [[-1.8, 0.8], [1.6, 0.9], [0.2, 1.1]]) g.add(at(M(0xBFE8F8, S(0.22), 0.02), x, -0.55, z)); return g; };
ICONS.delorean = (sc, open = false) => { const g = new THREE.Group(); const st = 0xB8BEC6, dk = 0x2A2A2E, gl = 0x5A7890;
  g.add(at(M(st, B(4.4, 0.7, 1.9)), 0, 0, 0)); g.add(rot(at(M(st, B(1.4, 0.35, 1.9)), -2.45, -0.08, 0), 0, 0, 0.12));
  const cab = new THREE.Shape([[-1.0, 0], [-0.2, 0.75], [0.9, 0.75], [1.5, 0]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(st, new THREE.ExtrudeGeometry(cab, { depth: 1.7, bevelEnabled: false })), -0.1, 0.35, -0.85));
  g.add(at(M(gl, B(0.9, 0.5, 1.72), 0), -0.15, 0.68, 0)); for (let i = 0; i < 5; i++) g.add(at(M(dk, B(0.08, 0.04, 1.6), 0), 1.45 + i * 0.12, 0.55 - i * 0.07, 0));
  g.add(at(M(dk, B(4.42, 0.12, 1.92), 0), 0, -0.25, 0)); g.add(at(M(dk, B(0.06, 0.3, 1.6), 0), -2.82, 0.0, 0));
  for (const [x, z] of [[-1.5, 0.95], [-1.5, -0.95], [1.4, 0.95], [1.4, -0.95]]) g.add(rot(at(M(0x222222, C(0.48, 0.48, 0.35)), x, -0.35, z), Math.PI / 2, 0, 0));
  if (open) for (const z of [1, -1]) { const d = new THREE.Group(); d.add(at(M(st, B(1.5, 0.07, 1.2)), 0, 0, z * 0.6)); d.add(at(M(gl, B(1.0, 0.08, 0.6), 0), 0, 0.01, z * 0.4));
    at(d, 0.2, 1.12, 0); rot(d, z * -0.85, 0, 0); g.add(d); }
  const o = new THREE.Group(); o.add(g); rot(g, 0.3, -0.6, 0); return o; };
ICONS.deloreanopen = (sc) => ICONS.delorean(sc, true);
ICONS.battery = () => { const g = new THREE.Group(); g.add(at(M(0x3A3A3E, B(2.6, 1.8, 1.4)), 0, 0, 0)); g.add(at(M(0x55555A, B(2.7, 0.25, 1.5)), 0, 0.95, 0));
  g.add(at(M(0xDE3232, C(0.2, 0.2, 0.35)), -0.8, 1.2, 0)); g.add(at(M(0x141414, C(0.2, 0.2, 0.35)), 0.8, 1.2, 0));
  const l = label('0 %', 1.6, '#FFFFFF', '#DE3232'); at(l, 0, -0.1, 0.72); g.add(l);
  const bolt = new THREE.Shape([[0, 0.6], [-0.35, -0.05], [-0.05, -0.05], [-0.2, -0.6], [0.35, 0.1], [0.05, 0.1]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(0xFFD400, new THREE.ExtrudeGeometry(bolt, { depth: 0.1, bevelEnabled: false })), 1.6, 1.4, 0.2, 1.2)); return g; };
// ---- oso Wojtek (1942-1947) y Peel P50 (1962)
ICONS.bear = (sc, o = {}) => { const g = new THREE.Group(); const br = o.col || 0x8A5A34, mu = o.col || 0xD9B482, dk = o.col ? 0x6E4A1E : 0x141414;
  g.add(at(M(br, S(1.1)), 0, -0.7, 0, 1, 1.2, 0.9)); g.add(at(M(mu, S(0.8), 0), 0, -0.75, 0.42, 0.95, 1.15, 0.75));
  for (const x of [-1, 1]) { g.add(at(M(br, S(0.45)), x * 0.65, -1.95, 0.25, 1, 0.8, 1.3)); g.add(at(M(br, S(0.3)), x * 0.68, 1.95, 0)); g.add(at(M(mu, S(0.17), 0), x * 0.68, 1.95, 0.22));
    const up = o.salute && x > 0; const a = new THREE.Group(); a.add(at(M(br, C(0.27, 0.33, 1.3)), 0, -0.55, 0)); a.add(at(M(br, S(0.34)), 0, -1.2, 0));
    if (o.hold) { at(a, x * 0.9, 0.05, 0.3); rot(a, -1.25, 0, 0); } else if (up) { at(a, 1.0, 0.15, 0.3); rot(a, -0.3, 0, 2.5); } else { at(a, x * 0.95, 0.15, 0.1); rot(a, 0, 0, x * 0.45); }
    g.add(a); g.add(at(M(dk, S(0.12), 0), x * 0.36, 1.45, 0.86)); if (!o.col) g.add(at(M(0xffffff, S(0.045), 0), x * 0.36 + 0.04, 1.5, 0.97)); }
  g.add(at(M(br, S(0.95)), 0, 1.25, 0)); g.add(at(M(mu, S(0.42), 0.04), 0, 1.02, 0.8, 1.1, 0.8, 0.8)); g.add(at(M(dk, S(0.15), 0), 0, 1.18, 1.12, 1.3, 0.9, 0.8));
  g.add(at(M(dk, B(0.3, 0.05, 0.05), 0), 0, 0.88, 1.12));
  return g; };
const helmet = () => { const h = at(M(0x5E6B3A, new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)), 0, 1.72, 0, 1.0, 0.75, 1.0); h.add(at(M(0x5E6B3A, C(1.15, 1.2, 0.1)), 0, 0, 0)); return h; };
const shell = (s = 1) => { const g = new THREE.Group(); g.add(at(M(0xD8A83A, C(0.3, 0.3, 1.2)), 0, -0.3, 0)); g.add(at(M(0x5E6B3A, C(0.28, 0.3, 0.5)), 0, 0.55, 0)); g.add(at(M(0x5E6B3A, new THREE.ConeGeometry(0.28, 0.6, 24)), 0, 1.08, 0)); g.scale.setScalar(s); return g; };
ICONS.bearsoldier = (sc) => { const g = ICONS.bear(sc, { salute: true }); g.add(helmet()); return g; };
ICONS.bearcrate = (sc) => { const g = ICONS.bear(sc, { hold: true }); g.add(helmet()); const c = new THREE.Group(); c.add(M(0xA87A42, B(2.3, 1.0, 1.0)));
  for (const y of [-0.35, 0.35]) c.add(at(M(0x7A5228, B(2.34, 0.12, 1.04), 0), 0, y, 0)); const l = label('MUNICIÓN', 1.7, '#141414', '#E2C58E'); at(l, 0, 0, 0.53); c.add(l);
  for (const x of [-0.6, 0, 0.6]) c.add(at(shell(0.38), x, 0.55, 0)); at(c, 0, -0.5, 1.65); g.add(c); return g; };
ICONS.bearshower = (sc) => { const g = ICONS.bear(sc, { salute: true }); g.add(at(M(0x9AA4AE, C(0.09, 0.09, 6.2)), -2.0, 0.6, -0.3)); g.add(rot(at(M(0x9AA4AE, C(0.09, 0.09, 2.0)), -1.0, 3.6, -0.3), 0, 0, Math.PI / 2));
  g.add(at(M(0xC8CED6, C(0.2, 0.75, 0.4)), 0, 3.4, -0.1)); for (let i = 0; i < 14; i++) g.add(at(M(0x4FA8E8, S(0.11, 10), 0.08), -0.9 + (i * 0.37) % 1.9, 3.0 - (i * 0.53) % 3.6, 0.6 + (i % 3) * 0.3, 0.7, 1.7, 0.7));
  g.add(at(M(0x5FB4EC, C(2.0, 2.0, 0.12)), 0, -2.3, 0)); return g; };
ICONS.beartruck = (sc) => { const g = new THREE.Group(); const gr = 0x5E6B3A; g.add(at(M(gr, B(2.6, 1.0, 1.9)), 1.5, 0, 0)); g.add(at(M(gr, B(1.4, 0.75, 1.7)), -1.9, -0.12, 0)); g.add(at(M(gr, B(1.3, 0.3, 1.9)), -0.5, -0.35, 0));
  g.add(at(M(0xB7A878, B(2.5, 1.3, 1.8)), 1.55, 1.1, 0)); g.add(at(M(gr, B(0.12, 1.0, 1.8)), -1.15, 0.6, 0)); g.add(at(M(0xA9D4F0, B(0.13, 0.65, 1.5), 0), -1.16, 0.7, 0));
  const b = ICONS.bear(sc); at(b, -0.45, 1.0, 0.1, 0.62); rot(b, 0, -0.35, 0); g.add(b);
  for (const x of [-1.9, 0.9, 2.2]) for (const z of [0.95, -0.95]) { g.add(rot(at(M(0x222222, C(0.55, 0.55, 0.4)), x, -0.65, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0x9AA4AE, C(0.22, 0.22, 0.42), 0), x, -0.65, z), Math.PI / 2, 0, 0)); }
  g.add(at(M(0xFFE478, S(0.2)), -2.65, -0.05, 0.55)); const o = new THREE.Group(); o.add(g); rot(g, 0.12, 0.35, 0); return o; };
ICONS.milkbottle = () => { const g = new THREE.Group(); g.add(at(M(0xFBF6E8, C(0.8, 0.8, 2.2)), 0, -0.5, 0)); g.add(at(M(0xFBF6E8, C(0.3, 0.8, 0.6)), 0, 0.9, 0)); g.add(at(M(0xCFE6EE, C(0.3, 0.3, 0.7)), 0, 1.5, 0)); g.add(at(M(0xE8A070, S(0.33)), 0, 1.95, 0, 1, 1.3, 1));
  const l = label('VODKA', 1.45, '#DE3232', '#FFFFFF'); at(l, 0, -0.2, 0.82); g.add(l); const x = rot(at(M(0xDE3232, B(1.5, 0.1, 0.04), 0), 0, -0.2, 0.9), 0, 0, 0.2); g.add(x);
  const m = label('LECHE', 1.3, '#141414', '#FFFFFF'); at(m, 0, -0.95, 0.85); g.add(m); return g; };
ICONS.troopship = () => { const g = new THREE.Group(); const gy = 0x7C8894; const sh = new THREE.Shape([[-2.9, 0.5], [2.6, 0.5], [2.3, -0.6], [-2.2, -0.6]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(gy, new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false })), 0, 0, -0.7)); g.add(at(M(0xDDE2E6, B(2.8, 0.6, 1.1)), 0.1, 0.8, 0)); g.add(at(M(0xDDE2E6, B(1.4, 0.5, 0.9)), -0.4, 1.35, 0));
  for (const x of [0.2, 1.0]) { g.add(at(M(0xC0392B, C(0.24, 0.24, 1.0)), x, 1.8, 0)); g.add(at(M(0x222222, C(0.25, 0.25, 0.2), 0.02), x, 2.3, 0)); }
  for (let i = 0; i < 6; i++) g.add(rot(at(M(0xA9D4F0, C(0.11, 0.11, 0.08)), -1.7 + i * 0.7, 0.1, 0.72), Math.PI / 2, 0, 0)); g.add(at(M(0x3C78C8, B(6.4, 0.4, 2.6)), 0, -0.75, 0)); const o = new THREE.Group(); o.add(g); rot(g, 0.1, 0.25, 0); return o; };
ICONS.paybook = (sc) => { const g = new THREE.Group(); g.add(M(0x5E6B3A, B(2.6, 3.3, 0.25))); g.add(at(M(0xF5ECD6, B(2.3, 3.0, 0.05), 0), 0, 0, 0.13)); const b = ICONS.bear(sc); at(b, 0, -0.45, 0.2, 0.36, 0.36, 0.1); g.add(b);
  const l = label('SOLDADO', 2.0, '#141414', '#F5ECD6'); at(l, 0, 1.15, 0.18); g.add(l); return g; };
ICONS.bearbadge = (sc) => { const g = new THREE.Group(); g.add(rot(at(M(0xDE3232, C(2.3, 2.3, 0.3, 48)), 0, 0, -0.3), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xF5F0E1, C(2.0, 2.0, 0.34, 48), 0), 0, 0, -0.28), Math.PI / 2, 0, 0));
  const b = ICONS.bear(sc, { hold: true }); at(b, 0, 0, 0.25, 0.68, 0.68, 0.4); g.add(b); const s = shell(0.85); at(s, 0.15, 0, 1.0); rot(s, 0, 0, -0.7); g.add(s); return g; };
ICONS.bearstatue = (sc) => { const g = new THREE.Group(); const b = ICONS.bear(sc, { col: 0xB98A3E }); at(b, 0, 0.9, 0); g.add(b); g.add(at(M(0xB9AE9C, B(3.0, 1.1, 2.2)), 0, -2.0, 0)); const l = label('WOJTEK', 2.2, '#141414', '#E8DFCB'); at(l, 0, -2.0, 1.14); g.add(l); return g; };
const peelCar = (front) => { const g = new THREE.Group(); const w = 0x3FA0E0, dk = 0x222222, gl = 0xCDEBFA;
  // morro hacia -x; largo 2.74, ancho 2, alto 2.4 (proporciones reales)
  const pr = new THREE.Shape(); pr.moveTo(-1.35, 0); pr.lineTo(-1.37, 0.75); pr.quadraticCurveTo(-1.3, 1.02, -0.95, 1.05); pr.lineTo(-0.62, 1.95); pr.quadraticCurveTo(-0.5, 2.15, -0.2, 2.15); pr.lineTo(0.75, 2.1); pr.quadraticCurveTo(1.0, 2.05, 1.08, 1.8); pr.lineTo(1.35, 0.5); pr.lineTo(1.2, 0); pr.lineTo(-1.35, 0);
  g.add(at(M(w, new THREE.ExtrudeGeometry(pr, { depth: 1.8, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, curveSegments: 16 })), 0, 0, -0.9));
  const win = new THREE.Shape([[-0.72, 1.1], [-0.45, 1.88], [0.72, 1.85], [0.95, 1.1]].map(p => new THREE.Vector2(p[0], p[1])));
  for (const z of [0.95, -1.0]) g.add(at(M(gl, new THREE.ExtrudeGeometry(win, { depth: 0.05, bevelEnabled: false }), 0), 0, 0, z));
  g.add(at(M(dk, B(0.04, 1.55, 0.03), 0), 0.98, 1.05, 0.98)); g.add(at(M(dk, B(0.04, 1.0, 0.03), 0), -0.72, 0.6, 0.98)); g.add(at(M(0xC8CED6, B(0.25, 0.08, 0.1)), -0.5, 0.85, 1.02));
  const ws = rot(at(M(gl, B(0.05, 0.85, 1.5), 0), -0.87, 1.52, 0), 0, 0, -0.35); g.add(ws); g.add(rot(at(M(dk, B(0.04, 0.65, 0.05), 0), -0.93, 1.45, 0.1), 0.5, 0, -0.35));
  g.add(rot(at(M(0xC8CED6, C(0.27, 0.27, 0.18)), -1.46, 0.66, 0), 0, 0, Math.PI / 2)); g.add(at(M(0xFFE88A, S(0.22), 0), -1.52, 0.66, 0, 0.5, 1, 1));
  for (const z of [0.82, -0.82]) { g.add(rot(at(M(dk, C(0.36, 0.36, 0.26)), -0.85, -0.05, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xC8CED6, C(0.15, 0.15, 0.3), 0), -0.85, -0.05, z), Math.PI / 2, 0, 0)); }
  g.add(rot(at(M(dk, C(0.36, 0.36, 0.26)), 1.0, -0.05, 0), Math.PI / 2, 0, 0));
  const h = rot(at(M(0xDE3232, new THREE.TorusGeometry(0.3, 0.07, 10, 24, Math.PI)), 1.28, 1.15, 0), Math.PI / 2, 0, -Math.PI / 2); g.add(h);
  const o = new THREE.Group(); o.add(g); at(g, 0, -1, 0); rot(g, 0.12, front ? 1.0 : 0.45, 0); return o; };
ICONS.peel = () => peelCar(false); ICONS.peelfront = () => peelCar(true);
ICONS.peelwind = () => { const g = peelCar(false); for (let i = 0; i < 4; i++) g.add(at(M(0xffffff, B(1.0 + (i % 2) * 0.5, 0.08, 0.08), 0), 2.2, -0.8 + i * 0.55, -0.9)); return g; };
ICONS.peelturn = () => { const g = new THREE.Group(); const c = peelCar(false); rot(c.children[0], 0.1, Math.PI + 0.75, 0.2); c.scale.setScalar(1.25); g.add(c);
  const r = new THREE.Group(); r.add(rot(at(M(0xFFD400, new THREE.TorusGeometry(2.0, 0.12, 10, 48, Math.PI * 1.3)), 0, 0, 0), 0, 0, 0.7));
  r.add(rot(at(M(0xFFD400, new THREE.ConeGeometry(0.36, 0.8, 16)), 2.0 * Math.cos(0.6), 2.0 * Math.sin(0.6), 0), 0, 0, 0.6 + Math.PI)); rot(at(r, 0, -1.5, 0), Math.PI / 2, 0, 0); g.add(r); return g; };
ICONS.peeldoor = () => { const g = new THREE.Group(); g.add(at(M(0xE8E2D4, B(5.0, 4.2, 0.2)), 0, 0.8, -1.9)); for (const x of [-1.6, 1.6]) { g.add(at(M(0x8A5A34, B(1.2, 2.6, 0.12)), x, 0.0, -1.75)); g.add(at(M(0xF0BE28, S(0.1)), x + 0.4, 0, -1.65)); }
  const l = label('REUNIONES', 1.8, '#FFFFFF', '#28406E'); at(l, 0, 2.2, -1.75); g.add(l); g.add(at(M(0xB03A48, B(5.0, 0.12, 4.0)), 0, -1.42, 0)); const c = peelCar(false); at(c, 0, 0, 0.3); g.add(c); return g; };
ICONS.gauge = () => { const g = new THREE.Group(); g.add(rot(at(M(0x222222, C(1.6, 1.6, 0.4, 48)), 0, 0, 0), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xF5F0E1, C(1.4, 1.4, 0.42, 48), 0), 0, 0, 0.01), Math.PI / 2, 0, 0));
  for (let i = 0; i < 9; i++) { const a = -2.1 + i * 0.525; g.add(rot(at(M(i > 6 ? 0xDE3232 : 0x141414, B(0.1, 0.32, 0.04), 0), Math.sin(a) * 1.12, Math.cos(a) * 1.12, 0.24), 0, 0, -a)); }
  g.add(rot(at(M(0xDE3232, B(0.12, 1.0, 0.06), 0), 0.3, 0.3, 0.27), 0, 0, -0.8)); g.add(at(M(0x141414, S(0.17), 0), 0, 0, 0.27)); const l = label('KM/H', 0.9, '#141414', '#F5F0E1'); at(l, 0, -0.75, 0.24); g.add(l); return g; };
ICONS.shopbag = () => { const g = new THREE.Group(); g.add(at(M(0xC89A5E, B(1.9, 2.3, 1.1)), 0, -0.4, 0)); g.add(rot(at(M(0xE2AC62, C(0.2, 0.2, 1.8)), 0.5, 1.1, 0), 0, 0, -0.25)); g.add(at(M(0xDE3232, S(0.38)), -0.5, 0.95, 0.15)); g.add(at(M(0x5AAA50, S(0.4)), 0.0, 1.0, -0.1)); g.add(at(M(0xFFFFFF, C(0.2, 0.2, 0.9)), -0.1, 1.1, 0.3));
  const l = label('SOLO UNA', 1.6, '#141414', '#F0E1BE'); at(l, 0, -0.4, 0.58); g.add(l); return g; };
// --- caza Harrier (Pepsi) y Senna 1991
ICONS.jet = () => { const g = new THREE.Group(); const gy = 0x8A949E, dk = 0x4A525A;
  g.add(rot(at(M(gy, C(0.45, 0.6, 4.2, 16)), 0, 0, 0), 0, 0, Math.PI / 2)); g.add(rot(at(M(gy, new THREE.ConeGeometry(0.45, 1.3, 16)), -2.75, 0, 0), 0, 0, Math.PI / 2));
  g.add(at(M(0x7EC8F0, S(0.42), 0.04), -1.5, 0.42, 0, 1.6, 0.7, 0.8));
  const wing = new THREE.Shape([[-0.6, 0], [0.9, 0], [0.5, 2.4], [0.1, 2.4]].map(p => new THREE.Vector2(p[0], p[1])));
  for (const sz of [1, -1]) { const w = at(M(dk, new THREE.ExtrudeGeometry(wing, { depth: 0.12, bevelEnabled: false })), 0.1, 0.25, 0); rot(w, sz * Math.PI / 2, 0, 0); g.add(w);
    g.add(rot(at(M(dk, C(0.3, 0.3, 0.5)), -0.9, -0.1, sz * 0.62), Math.PI / 2, 0, 0)); }
  g.add(rot(at(M(dk, B(0.9, 1.1, 0.1)), 1.9, 0.75, 0), 0, 0, -0.4)); g.add(at(M(dk, B(0.7, 0.08, 1.8)), 2.0, 0.1, 0));
  for (const x of [-0.3, 0.6]) g.add(at(M(0x2A2A2A, C(0.12, 0.12, 0.6)), x, -0.75, 0));
  const o = new THREE.Group(); o.add(g); rot(g, 0.35, -0.6, 0.1); return o; };
ICONS.soda = () => { const g = new THREE.Group(); g.add(at(M(0x2C5FC8, C(0.85, 0.85, 2.6)), 0, 0, 0)); g.add(at(M(0xC8CED6, C(0.7, 0.85, 0.25)), 0, 1.42, 0)); g.add(at(M(0xC8CED6, C(0.85, 0.7, 0.2)), 0, -1.4, 0));
  g.add(at(M(0xDE3232, C(0.86, 0.86, 0.5), 0), 0, 0.2, 0)); const l = label('PUNTOS', 1.4, '#141414', '#FFFFFF'); at(l, 0, -0.6, 0.86); g.add(l); return g; };
ICONS.cheque = () => { const g = new THREE.Group(); g.add(M(0xDDEFD8, B(4.2, 1.9, 0.08))); g.add(at(M(0x5AAA50, B(4.2, 0.25, 0.09), 0), 0, 0.82, 0));
  const l = label('$700.008,50', 2.8, '#1E5A28', '#FFFFFF'); at(l, 0.4, 0.05, 0.06); g.add(l);
  g.add(at(M(0x141414, B(1.4, 0.05, 0.02), 0), 1.0, -0.6, 0.06)); g.add(at(M(0x141414, B(1.8, 0.05, 0.02), 0), -1.0, -0.6, 0.06));
  const o = new THREE.Group(); o.add(g); rot(g, -0.15, 0.3, 0.08); return o; };
ICONS.moneybag = () => { const g = new THREE.Group(); const c = 0xC9A45C; for (const [x, z] of [[-1.3, 0.3], [0, -0.2], [1.3, 0.3]]) { g.add(at(M(c, S(0.8)), x, -0.6, z, 1, 1.05, 1)); g.add(at(M(c, C(0.22, 0.38, 0.4)), x, 0.3, z)); g.add(at(M(0x8A5A34, C(0.26, 0.26, 0.1)), x, 0.2, z));
  const d = label('$', 0.6, '#1E5A28', '#C9A45C'); at(d, x, -0.6, z + 0.82); g.add(d); } return g; };
const f1car = (body, wing) => { const g = new THREE.Group(); const wh = 0xF2F2F2;
  g.add(at(M(body, B(3.8, 0.45, 0.85)), 0, 0, 0)); g.add(at(M(wh, B(1.9, 0.55, 1.6)), 0.4, 0, 0));
  g.add(rot(at(M(body, new THREE.ConeGeometry(0.4, 1.3, 4)), -2.5, -0.05, 0), 0, 0, Math.PI / 2));
  g.add(at(M(wing, B(0.6, 0.1, 2.4)), -3.0, -0.2, 0)); g.add(at(M(wing, B(0.6, 0.1, 2.0)), 2.0, 1.0, 0));
  for (const z of [0.9, -0.9]) g.add(at(M(wing, B(0.6, 0.9, 0.08)), 2.0, 0.55, z));
  g.add(at(M(0xF0D020, S(0.32)), -0.5, 0.48, 0)); g.add(at(M(0x1E1E1E, B(0.6, 0.5, 0.4)), 0.5, 0.5, 0));
  for (const [x, z, r] of [[-1.7, 1.1, 0.55], [-1.7, -1.1, 0.55], [1.4, 1.15, 0.68], [1.4, -1.15, 0.68]]) g.add(rot(at(M(0x222222, C(r, r, 0.6)), x, 0.05, z), Math.PI / 2, 0, 0));
  const o = new THREE.Group(); o.add(g); rot(g, 0.5, -0.55, 0); return o; };
ICONS.f1red = () => f1car(0xD8262E, 0xD8262E); ICONS.f1blue = () => f1car(0x1E46A0, 0xF0D020);
ICONS.gearstick = (sc = {}) => { const g = new THREE.Group(); g.add(at(M(0x2A2A2E, B(3.2, 0.35, 2.4)), 0, -1.6, 0));
  g.add(at(M(0x141414, B(1.6, 0.1, 1.2), 0), 0, -1.4, 0)); g.add(rot(at(M(0xB0B6BE, C(0.12, 0.12, 2.4)), 0.25, -0.3, 0), 0, 0, -0.2));
  g.add(at(M(0x1E1E1E, S(0.55)), 0.5, 0.95, 0)); const t = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ map: textTex(sc.gear || '6', '#FFFFFF', null, 256, 256, 200), transparent: true }));
  at(t, 0.5, 0.95, 0.56); g.add(t); return g; };
ICONS.rain = () => { const g = new THREE.Group(); for (const [x, y, r] of [[-1.0, 1.0, 0.8], [0, 1.3, 1.0], [1.0, 1.0, 0.8], [0, 0.8, 0.8]]) g.add(at(M(0x8C96A0, S(r)), x, y, 0, 1, 0.8, 0.8));
  for (let i = 0; i < 9; i++) g.add(at(M(0x4FA8E8, S(0.13, 10), 0.08), -1.3 + (i % 5) * 0.65, -0.4 - Math.floor(i / 5) * 0.8 - (i % 2) * 0.3, 0.3, 0.7, 1.7, 0.7)); return g; };
ICONS.checkflag = () => { const g = new THREE.Group(); g.add(at(M(0x5A3A1E, C(0.08, 0.08, 4.0)), -1.6, -0.2, 0));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g.add(at(M((i + j) % 2 ? 0x141414 : 0xFFFFFF, B(0.6, 0.6, 0.06), 0.02), -1.2 + i * 0.6, 1.4 - j * 0.6, Math.sin(i * 0.9) * 0.15));
  return g; };
ICONS.medcar = () => { const g = new THREE.Group(); const wh = 0xF5F5F5; g.add(at(M(wh, B(3.4, 0.8, 1.6)), 0, 0, 0)); g.add(at(M(wh, B(1.8, 0.7, 1.5)), 0.2, 0.75, 0)); g.add(at(M(0x7EC8F0, B(1.6, 0.5, 1.52), 0), 0.2, 0.78, 0));
  for (const z of [0.81, -0.81]) { g.add(at(M(0xDE3232, B(0.7, 0.2, 0.04), 0), -1.0, 0.05, z)); g.add(at(M(0xDE3232, B(0.2, 0.7, 0.04), 0), -1.0, 0.05, z)); }
  g.add(at(M(0xDE3232, B(0.5, 0.2, 0.3)), 0.2, 1.2, 0)); g.add(at(M(0x3C78DC, S(0.12)), 0.2, 1.32, 0));
  for (const x of [-1.1, 1.1]) for (const z of [0.8, -0.8]) g.add(rot(at(M(0x222222, C(0.4, 0.4, 0.3)), x, -0.45, z), Math.PI / 2, 0, 0));
  const o = new THREE.Group(); o.add(g); rot(g, 0.25, 0.5, 0); return o; };
// --- Mike, el pollo sin cabeza (1945) y La Jamais Contente (1899)
const chickenBody = (headless) => { const g = new THREE.Group(); const wh = 0xF7F3EA, yl = 0xF0B428, rd = 0xD8262E;
  g.add(at(M(wh, S(1.2)), 0, 0, 0, 1.15, 1.0, 0.95));
  for (let i = 0; i < 4; i++) g.add(rot(at(M(wh, new THREE.ConeGeometry(0.32, 1.3, 16)), 1.25, 0.55 + i * 0.12, -0.45 + i * 0.3), 0, 0, -0.75 + i * 0.08));
  for (const z of [0.95, -0.95]) g.add(rot(at(M(0xE8E0CE, S(0.6)), 0.1, 0.05, z, 1.3, 0.75, 0.35), 0, 0, -0.2));
  for (const z of [0.4, -0.4]) { g.add(at(M(yl, C(0.08, 0.08, 1.0)), 0, -1.55, z)); g.add(at(M(yl, B(0.5, 0.08, 0.18)), -0.15, -2.05, z)); }
  const neck = at(M(wh, C(0.42, 0.55, 0.9)), -0.85, 0.9, 0); rot(neck, 0, 0, 0.35); g.add(neck);
  if (headless) { g.add(rot(at(M(0xC0393B, C(0.43, 0.43, 0.08), 0.06), -1.03, 1.34, 0), 0, 0, 0.35)); g.add(at(M(0xF7F3EA, S(0.14)), -1.1, 1.3, 0.3)); }
  else { const h = new THREE.Group(); h.add(M(wh, S(0.55))); h.add(rot(at(M(0xF0A020, new THREE.ConeGeometry(0.15, 0.45, 12)), -0.6, -0.05, 0), 0, 0, Math.PI / 2));
    for (let i = 0; i < 3; i++) h.add(at(M(rd, S(0.17)), -0.15 + i * 0.17, 0.55 - Math.abs(i - 1) * 0.05, 0));
    h.add(at(M(rd, S(0.12)), -0.45, -0.35, 0, 0.8, 1.3, 0.6));
    for (const z of [0.42, -0.42]) h.add(at(M(0x141414, S(0.08), 0), -0.25, 0.12, z)); at(h, -1.2, 1.55, 0); g.add(h); }
  const o = new THREE.Group(); o.add(g); at(g, 0, 0.3, 0); rot(g, 0.1, -0.45, 0); return o; };
ICONS.chicken = () => chickenBody(false); ICONS.chickenheadless = () => chickenBody(true);
ICONS.axe = () => { const g = new THREE.Group(); g.add(rot(at(M(0x9A6332, C(0.13, 0.16, 4.2)), 0, -0.3, 0), 0, 0, -0.35));
  const bl = new THREE.Shape([[0, -0.5], [1.4, -0.9], [1.5, 0.9], [0, 0.5]].map(p => new THREE.Vector2(p[0], p[1])));
  const b = at(M(0xB8BEC6, new THREE.ExtrudeGeometry(bl, { depth: 0.18, bevelEnabled: false })), 0.55, 1.45, -0.09); rot(b, 0, 0, -0.35); g.add(b);
  g.add(at(M(0x8A949E, B(3.6, 0.5, 2.0)), 0, -2.3, 0)); return g; };
ICONS.eyedropper = () => { const g = new THREE.Group(); g.add(at(M(0xCFEAF5, C(0.28, 0.28, 2.6)), 0, -0.3, 0)); g.add(at(M(0xCFEAF5, new THREE.ConeGeometry(0.28, 0.8, 16)), 0, -2.0, 0, 1, -1, 1));
  g.add(at(M(0xF5ECD6, C(0.24, 0.24, 1.4), 0), 0, -0.8, 0)); g.add(at(M(0xD8262E, S(0.55)), 0, 1.5, 0, 1, 1.3, 1)); g.add(at(M(0xD8262E, C(0.38, 0.38, 0.3)), 0, 1.0, 0));
  g.add(at(M(0xF5ECD6, S(0.16), 0.08), 0, -2.75, 0, 1, 1.4, 1)); const o = new THREE.Group(); o.add(g); rot(g, 0, 0, -0.5); return o; };
ICONS.syringe = () => { const g = new THREE.Group(); g.add(rot(at(M(0xE6F4FA, C(0.45, 0.45, 3.0)), 0, 0, 0), 0, 0, Math.PI / 2));
  g.add(rot(at(M(0x6FC3E0, C(0.38, 0.38, 1.6), 0), -0.6, 0, 0), 0, 0, Math.PI / 2)); for (let i = 0; i < 5; i++) g.add(at(M(0x141414, B(0.04, 0.3, 0.04), 0), -1.0 + i * 0.4, 0.3, 0.44));
  g.add(rot(at(M(0x9AA4AE, C(0.06, 0.06, 1.2)), 2.1, 0, 0), 0, 0, Math.PI / 2)); g.add(rot(at(M(0x9AA4AE, C(0.25, 0.25, 0.25)), 1.6, 0, 0), 0, 0, Math.PI / 2));
  g.add(rot(at(M(0x9AA4AE, C(0.1, 0.1, 1.3)), -2.1, 0, 0), 0, 0, Math.PI / 2)); g.add(rot(at(M(0x9AA4AE, C(0.6, 0.6, 0.12)), -2.75, 0, 0), 0, 0, Math.PI / 2));
  const o = new THREE.Group(); o.add(g); rot(g, 0.3, 0.3, 0.45); return o; };
ICONS.magazine = () => { const g = new THREE.Group(); g.add(at(M(0xDE3232, B(2.6, 3.4, 0.12)), 0, 0, 0)); g.add(at(M(0xF5F0E1, B(2.2, 2.2, 0.04), 0), 0, -0.4, 0.07));
  const l = label('REVISTA', 2.0, '#FFFFFF', '#DE3232'); at(l, 0, 1.25, 0.08); g.add(l); const c = chickenBody(true); at(c, 0, -0.55, 0.15, 0.45, 0.45, 0.1); g.add(c);
  const o = new THREE.Group(); o.add(g); rot(g, -0.1, 0.35, 0.08); return o; };
ICONS.motel = () => { const g = new THREE.Group(); g.add(at(M(0xE8C890, B(5.0, 2.0, 1.8)), 0, -1.0, 0)); g.add(at(M(0x9A5A3A, B(5.4, 0.25, 2.2)), 0, 0.1, 0));
  for (const x of [-1.8, -0.6, 0.6, 1.8]) { g.add(at(M(0x5A3A26, B(0.6, 1.2, 0.05)), x, -1.35, 0.92)); g.add(at(M(0x7EC8F0, B(0.3, 0.3, 0.05), 0), x, -0.4, 0.92)); }
  g.add(at(M(0x5A5A5A, C(0.08, 0.08, 2.2)), 2.0, 1.2, 0.3)); const l = label('MOTEL', 2.2, '#FF4040', '#141414'); at(l, 2.0, 2.4, 0.3); g.add(l);
  g.add(at(M(0xFFE88A, S(0.35), 0.06), -2.0, 1.9, -0.5)); return g; };
const jamaisCar = () => { const g = new THREE.Group(); const al = 0xB4BAC2, dk = 0x2A2A2E;
  g.add(rot(at(M(al, S(1.0, 40)), 0, 0.55, 0, 2.2, 0.75, 0.75), 0, 0, 0)); g.add(rot(at(M(al, new THREE.ConeGeometry(0.72, 1.6, 32)), 2.75, 0.55, 0), 0, 0, -Math.PI / 2));
  g.add(at(M(dk, B(4.6, 0.18, 1.3)), 0, -0.1, 0)); g.add(at(M(dk, B(0.6, 0.12, 1.9)), -1.5, -0.25, 0)); g.add(at(M(dk, B(0.6, 0.12, 1.9)), 1.5, -0.25, 0));
  for (const [x, z] of [[-1.5, 0.95], [-1.5, -0.95], [1.5, 0.95], [1.5, -0.95]]) { const w = new THREE.Group(); w.add(M(0x222222, new THREE.TorusGeometry(0.55, 0.12, 10, 32)));
    for (let i = 0; i < 6; i++) w.add(rot(M(0x8C5624, B(0.06, 1.05, 0.06), 0), 0, 0, i * Math.PI / 6)); w.add(M(0x8C5624, C(0.12, 0.12, 0.2), 0)); at(w, x, -0.35, z); g.add(w); }
  g.add(at(M(0x2C4E8C, C(0.32, 0.38, 0.6)), -0.5, 1.25, 0)); const hd = at(M(0xF0C8A0, S(0.3)), -0.5, 1.8, 0); g.add(hd);
  g.add(at(M(0xC8402A, S(0.24)), -0.68, 1.62, 0, 0.8, 1.2, 1.1)); g.add(at(M(0x3A2A1E, new THREE.SphereGeometry(0.31, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), -0.5, 1.85, 0));
  g.add(rot(at(M(0x222222, new THREE.TorusGeometry(0.28, 0.05, 8, 20)), -1.0, 1.35, 0), 0, Math.PI / 2, 0.4));
  const o = new THREE.Group(); o.add(g); at(g, 0, -0.2, 0, 0.95); rot(g, 0.25, -0.55, 0); return o; };
ICONS.jamais = () => jamaisCar();
ICONS.jamaisfast = () => { const g = jamaisCar(); for (let i = 0; i < 4; i++) g.add(at(M(0xffffff, B(1.0 + (i % 2) * 0.6, 0.08, 0.08), 0), -3.3, -0.6 + i * 0.5, -0.6)); return g; };
ICONS.redbeard = () => { const g = new THREE.Group(); g.add(at(M(0xF0C8A0, S(1.2)), 0, 0.3, 0));
  g.add(at(M(0xC8402A, S(1.0)), 0, -0.55, 0.35, 1.05, 1.15, 0.8)); g.add(at(M(0xC8402A, B(0.9, 0.18, 0.2)), 0, 0.0, 1.1));
  g.add(at(M(0xF0C8A0, S(0.35), 0.02), 0, 0.0, 1.05, 1.4, 0.6, 0.6)); g.add(at(M(0xE0A880, S(0.22)), 0, 0.35, 1.18));
  for (const x of [-0.42, 0.42]) { g.add(at(M(0x141414, S(0.12), 0), x, 0.65, 1.02)); g.add(rot(at(M(0x141414, B(0.4, 0.08, 0.06), 0), x, 0.9, 1.0), 0, 0, x > 0 ? 0.35 : -0.35));
    g.add(rot(at(M(0xD8262E, new THREE.ConeGeometry(0.22, 0.8, 16)), x * 1.6, 1.55, 0), 0, 0, x > 0 ? -0.4 : 0.4)); }
  g.add(at(M(0x3A2A1E, new THREE.SphereGeometry(1.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.6)), 0, 0.35, -0.05)); return g; };
ICONS.batteryfull = () => { const g = new THREE.Group(); for (const [x, z] of [[-1.1, 0], [0.0, 0.1], [1.1, 0]]) { g.add(at(M(0x3A3A3E, B(1.0, 1.8, 1.2)), x, -0.3, z));
    g.add(at(M(0xDE3232, C(0.14, 0.14, 0.25)), x - 0.25, 0.7, z)); g.add(at(M(0x141414, C(0.14, 0.14, 0.25)), x + 0.25, 0.7, z)); }
  const l = label('750 KG', 2.6, '#141414', '#FFD400'); at(l, 0, -0.4, 0.75); g.add(l); return g; };

// ---- Jaguar XJ220 (1988-1994) y Sínodo del Cadáver (897)
const xjCar = (v12 = false) => { const g = new THREE.Group(); const bd = 0x9FB4C8, dk = 0x24262A, gl = 0x34485C;
  const side = new THREE.Shape([[-2.9, -0.35], [-2.95, 0.1], [-2.2, 0.35], [-0.9, 0.55], [-0.2, 1.0], [0.9, 1.0], [1.9, 0.55], [2.9, 0.4], [3.0, -0.35]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(bd, new THREE.ExtrudeGeometry(side, { depth: 2.0, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 })), 0, 0, -1.0));
  g.add(at(M(gl, B(1.25, 0.42, 1.8), 0), 0.3, 0.8, 0)); g.add(rot(at(M(gl, B(0.9, 0.06, 1.7), 0), -0.6, 0.78, 0), 0, 0, 0.55));
  g.add(at(M(dk, B(6.0, 0.14, 2.12), 0), 0, -0.3, 0)); for (const z of [1.07, -1.07]) g.add(at(M(dk, B(1.6, 0.25, 0.05), 0), 0.9, 0.15, z));
  g.add(at(M(dk, B(0.12, 0.18, 2.1)), 2.95, 0.55, 0)); for (const z of [0.95, -0.95]) g.add(at(M(dk, C(0.06, 0.06, 0.35)), 2.85, 0.42, z));
  for (const z of [0.7, -0.7]) g.add(at(M(0xFFF2B0, B(0.06, 0.12, 0.45), 0), -2.98, 0.05, z));
  for (const [x, z] of [[-1.85, 1.0], [-1.85, -1.0], [1.95, 1.0], [1.95, -1.0]]) { g.add(rot(at(M(0x1C1C1C, C(0.52, 0.52, 0.32)), x, -0.38, z), Math.PI / 2, 0, 0));
    g.add(rot(at(M(0xB8BEC6, C(0.3, 0.3, 0.34), 0), x, -0.38, z), Math.PI / 2, 0, 0)); }
  if (v12) { const l = label('V12', 1.4, '#FFFFFF', '#2A6E3A'); at(l, 1.2, 1.7, 0); g.add(l); }
  const o = new THREE.Group(); o.add(g); rot(g, 0.28, -0.55, 0); return o; };
ICONS.xj220 = () => xjCar(); ICONS.xj220v12 = () => xjCar(true);
ICONS.wrench = () => { const g = new THREE.Group(); const st = 0xA8B0BA;
  g.add(at(M(st, B(0.45, 3.6, 0.22)), 0, 0, 0)); const head = new THREE.Shape(); head.absarc(0, 0, 0.7, 0.6, Math.PI * 2 - 0.6 + Math.PI * 2 * 0, false);
  head.lineTo(0.25, -0.22); head.lineTo(0.25, 0.22); g.add(at(M(st, new THREE.ExtrudeGeometry(head, { depth: 0.22, bevelEnabled: false })), 0, 2.05, -0.11));
  g.add(at(M(st, C(0.5, 0.5, 0.22)), 0, -2.0, 0)); g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  g.add(rot(at(M(0x2A2A2E, C(0.25, 0.25, 0.26), 0), 0, -2.0, 0), Math.PI / 2, 0, 0));
  const l = label('SÁBADO', 1.8, '#FFFFFF', '#C4540A'); at(l, 1.4, -0.2, 0.2); rot(l, 0, 0, 0.0); g.add(l);
  const o = new THREE.Group(); o.add(g); rot(g, 0, 0, -0.6); return o; };
ICONS.garage = () => { const g = new THREE.Group(); g.add(at(M(0xC9B79A, B(4.6, 3.0, 2.4)), 0, -0.5, 0)); g.add(at(M(0x7A4A2E, B(5.0, 0.3, 2.8)), 0, 1.1, 0));
  g.add(at(M(0x8C949E, B(3.4, 2.2, 0.06)), 0, -0.9, 1.22)); for (let i = 0; i < 5; i++) g.add(at(M(0x5A626C, B(3.4, 0.05, 0.07), 0), 0, -1.8 + i * 0.44, 1.25));
  for (const [x, y] of [[-1.2, 0.5], [0.9, 0.2], [0.2, -0.6]]) g.add(rot(at(M(0xE8E8E8, B(0.9, 0.04, 0.04), 0), x, y, 1.3), 0, 0, 0.6));
  const l = label('CARDIFF', 2.2, '#FFFFFF', '#3B2A1F'); at(l, 0, 0.55, 1.26); g.add(l);
  const cw = at(M(0xEEEEEE, new THREE.TorusGeometry(0.35, 0.02, 6, 24), 0), 2.0, 0.4, 1.25); g.add(cw); return g; };
ICONS.popecorpse = () => { const g = new THREE.Group(); const gold = 0xE0B030, red = 0xB02828, bone = 0xEDE6D2;
  g.add(at(M(red, B(2.6, 0.4, 2.0)), 0, -1.3, 0)); g.add(at(M(red, B(2.6, 3.4, 0.4)), 0, 0.4, -0.9)); g.add(at(M(gold, B(2.9, 0.3, 0.5)), 0, 2.15, -0.9));
  for (const x of [-1.35, 1.35]) { g.add(at(M(gold, B(0.25, 1.0, 2.0)), x, -0.8, 0)); g.add(at(M(gold, C(0.12, 0.12, 1.8)), x, -2.2, 0.8)); g.add(at(M(gold, C(0.12, 0.12, 1.8)), x, -2.2, -0.8)); }
  g.add(at(M(0xF5F0E1, C(0.75, 1.05, 1.8)), 0, -0.25, 0.1)); g.add(at(M(gold, B(0.25, 1.6, 0.05), 0), 0, -0.3, 0.98));
  g.add(at(M(bone, S(0.6)), 0, 1.15, 0.15, 0.9, 1.0, 0.95)); for (const x of [-0.22, 0.22]) g.add(at(M(0x141414, S(0.15), 0), x, 1.2, 0.68));
  g.add(at(M(0x141414, new THREE.ConeGeometry(0.08, 0.15, 3), 0), 0, 1.0, 0.72)); for (let i = -2; i <= 2; i++) g.add(at(M(bone, B(0.08, 0.12, 0.05), 0), i * 0.1, 0.82, 0.62));
  const mi = new THREE.Shape([[-0.5, 0], [0.5, 0], [0.35, 0.8], [0, 1.15], [-0.35, 0.8]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(0xF5F0E1, new THREE.ExtrudeGeometry(mi, { depth: 0.5, bevelEnabled: false })), 0, 1.55, -0.1)); g.add(at(M(gold, B(0.12, 1.0, 0.06), 0), 0, 2.05, 0.42));
  for (const x of [-1, 1]) g.add(rot(at(M(bone, C(0.08, 0.08, 1.1)), x * 0.85, -0.5, 0.5), 0.9, 0, x * 0.2));
  return g; };
ICONS.shovel = () => { const g = new THREE.Group(); g.add(at(M(0x9A6A3A, C(0.12, 0.12, 3.6)), 0, 0.6, 0)); g.add(at(M(0x9A6A3A, B(0.9, 0.18, 0.2)), 0, 2.45, 0));
  const bl = new THREE.Shape([[-0.6, 0.4], [0.6, 0.4], [0.55, -0.6], [0, -1.1], [-0.55, -0.6]].map(p => new THREE.Vector2(p[0], p[1])));
  g.add(at(M(0x8C949E, new THREE.ExtrudeGeometry(bl, { depth: 0.12, bevelEnabled: false })), 0, -1.55, -0.06));
  g.add(at(M(0x7A5230, S(1.2)), 1.6, -2.3, 0, 1.3, 0.45, 1)); for (const [x, y] of [[1.0, -1.6], [2.2, -1.8], [1.6, -1.2]]) g.add(at(M(0x6A4424, S(0.18)), x, y, 0.4));
  const o = new THREE.Group(); o.add(g); rot(g, 0, 0, 0.35); return o; };
ICONS.hand3 = () => { const g = new THREE.Group(); const sk = 0xEDE6D2; g.add(at(M(sk, B(1.8, 1.8, 0.6)), 0, -0.6, 0));
  g.add(rot(at(M(sk, C(0.22, 0.22, 1.1)), 1.15, -0.5, 0), 0, 0, -0.9)); for (const x of [-0.6, -0.15, 0.3]) g.add(at(M(sk, C(0.2, 0.2, 0.55)), x, 0.55, 0));
  g.add(at(M(sk, C(0.2, 0.2, 1.4)), 0.72, 0.95, 0)); g.add(at(M(sk, S(0.2)), 0.72, 1.65, 0));
  g.add(at(M(0xF5F0E1, C(1.0, 1.0, 0.8)), 0, -1.9, 0)); g.add(at(M(0xE0B030, C(1.05, 1.05, 0.15), 0), 0, -1.55, 0));
  return g; };
ICONS.river = () => { const g = new THREE.Group(); g.add(at(M(0x8FB860, B(5.4, 0.5, 3.4)), 0, -1.0, 0)); g.add(at(M(0x3C78C8, B(5.5, 0.52, 1.6), 0.02), 0, -0.96, 0));
  for (const x of [-1.8, 0, 1.8]) g.add(rot(at(M(0x7FB8F0, new THREE.TorusGeometry(0.4, 0.06, 6, 20, Math.PI), 0), x, -0.68, 0.3), 0, 0, 0));
  g.add(at(M(0xF5F0E1, B(1.4, 0.3, 0.6)), 0.4, -0.55, 0.0)); g.add(at(M(0xEDE6D2, S(0.3)), -0.45, -0.45, 0.0));
  g.add(at(M(0xC8B89A, B(1.6, 1.4, 1.0)), -1.6, 0.0, -1.2)); g.add(at(M(0xC8B89A, new THREE.ConeGeometry(0.5, 0.8, 4)), -1.6, 1.1, -1.2));
  for (const x of [-0.4, 1.6]) { g.add(at(M(0x5A3A1E, C(0.1, 0.1, 1.0)), x, -0.3, -1.4)); g.add(at(M(0x4C9A3A, S(0.5)), x, 0.5, -1.4)); }
  const l = label('TÍBER', 1.8, '#FFFFFF', '#14504F'); at(l, 1.2, 0.9, 0.6); g.add(l); return g; };
ICONS.prison = () => { const g = new THREE.Group(); g.add(at(M(0x8C8478, B(4.0, 3.6, 0.5)), 0, 0, -0.4)); g.add(at(M(0x5A5248, B(2.8, 2.4, 0.2), 0), 0, 0.1, -0.1));
  for (let i = 0; i < 6; i++) g.add(at(M(0x3A3A3E, C(0.08, 0.08, 2.4)), -1.25 + i * 0.5, 0.1, 0.1)); g.add(at(M(0x3A3A3E, B(2.8, 0.12, 0.15)), 0, 1.25, 0.1)); g.add(at(M(0x3A3A3E, B(2.8, 0.12, 0.15)), 0, -1.05, 0.1));
  for (const [x, y] of [[-1.6, 1.5], [1.4, -1.6], [1.7, 1.2]]) g.add(at(M(0x6E665A, B(0.6, 0.3, 0.05), 0), x, y, -0.13)); return g; };
ICONS.gavelonly = () => { const g = new THREE.Group(); g.add(at(M(0x965F32, C(1.6, 1.8, 0.35)), 0, -1.6, 0));
  const h = new THREE.Group(); h.add(rot(at(M(0x965F32, C(0.55, 0.55, 2.0)), 0, 0, 0), 0, 0, Math.PI / 2)); h.add(rot(at(M(0xE0B030, C(0.58, 0.58, 0.15), 0), -0.6, 0, 0), 0, 0, Math.PI / 2));
  h.add(rot(at(M(0xE0B030, C(0.58, 0.58, 0.15), 0), 0.6, 0, 0), 0, 0, Math.PI / 2)); h.add(at(M(0xBE8246, C(0.14, 0.14, 2.8)), 0, -1.6, 0));
  at(h, -0.2, 1.0, 0); rot(h, 0, 0, 0.6); g.add(h); return g; };
ICONS.scroll = () => { const g = new THREE.Group(); const pa = 0xF0E1BE; g.add(at(M(pa, B(2.6, 3.4, 0.08)), 0, 0, 0));
  for (const y of [1.75, -1.75]) { g.add(rot(at(M(0xE2CFA0, C(0.25, 0.25, 3.0)), 0, y, 0.1), 0, 0, Math.PI / 2)); for (const x of [-1.6, 1.6]) g.add(rot(at(M(0x8C5624, C(0.12, 0.12, 0.3)), x, y, 0.1), 0, 0, Math.PI / 2)); }
  for (let i = 0; i < 6; i++) g.add(at(M(0x8A7A60, B(1.8 - (i % 2) * 0.5, 0.07, 0.03), 0), -0.1, 1.1 - i * 0.38, 0.06));
  g.add(at(M(0xC02828, C(0.38, 0.38, 0.1)), 0.7, -1.2, 0.08)); g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  const o = new THREE.Group(); o.add(g); rot(g, -0.1, 0.25, 0.05); return o; };
function build(name, sc) { if (ICONS[name]) return ICONS[name](sc); return label((sc.cap || name || '').toUpperCase().slice(0, 18), 3); }

// ------------------------------------------------------------- MONTAJE
const CH = { odv: [0x3FB5B0, 0x14504F, 0xBFE8E4], mpt: [0xFF9628, 0xC4540A, 0xFFD9AE] };
let canal, scenes = [], mainCam, slothCam, world, slothBig, slothSmall, slothWorld, cur = -1, obj = null;
function bgTex(c1, c2) { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#' + c1.toString(16).padStart(6, '0')); g.addColorStop(1, '#' + c2.toString(16).padStart(6, '0'));
  x.fillStyle = g; x.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function lights(sc) { sc.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.6));
  const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(3, 6, 5); d.castShadow = true; d.shadow.mapSize.set(1024, 1024);
  Object.assign(d.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); sc.add(d); }

window.setup = (cfg) => {
  canal = cfg.canal; scenes = cfg.scenes; const [c1, c2, fl] = CH[canal];
  world = new THREE.Scene(); world.background = bgTex(c1, c2); lights(world);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshToonMaterial({ color: fl, gradientMap: grad }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.0; floor.receiveShadow = true; world.add(floor);
  mainCam = new THREE.PerspectiveCamera(35, W / H, 0.1, 100);
  slothBig = sloth(canal); world.add(slothBig);
  slothWorld = new THREE.Scene(); lights(slothWorld); slothSmall = sloth(canal); slothWorld.add(slothSmall);
  slothCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); slothCam.position.set(0, -0.3, 8.5); slothCam.lookAt(0, -0.5, 0);
  return true;
};
window.frame = (s) => {
  // s: {i, lt, t, zoom, ang, dx, dy, mouth, blink, mood, sloth}
  const sc = scenes[s.i];
  if (s.i !== cur) { cur = s.i; if (obj) world.remove(obj); obj = null;
    if (!s.sloth && sc.icon) { const inner = build(sc.icon, sc); const bb = new THREE.Box3().setFromObject(inner);
      const sz = bb.getSize(new THREE.Vector3()), ce = bb.getCenter(new THREE.Vector3()); inner.position.sub(ce);
      obj = new THREE.Group(); obj.add(inner); const bigS = sc.k === 'big' || sc.num != null;
      obj.userData.base = Math.min((bigS ? 2.0 : 2.9) / Math.max(sz.x, sz.z * 0.8), (bigS ? 1.9 : sc.cap ? 2.75 : 3.2) / sz.y); world.add(obj); } }
  const big = sc.k === 'big' || sc.num != null;
  if (obj) { obj.scale.setScalar(obj.userData.base * (1 + 0.25 * Math.exp(-s.lt / 0.12)));
    obj.position.set(0, big ? 2.75 : sc.cap ? 1.55 : 1.3, 0); obj.rotation.set(0.08, Math.sin(s.t * 0.6) * 0.45 + s.lt * 0.15, 0);
    obj.position.y += Math.sin(s.t * 2) * 0.06; }
  slothBig.visible = s.sloth;
  if (s.sloth) { poseSloth(slothBig, s.mood, s.mouth, s.blink, s.t); at(slothBig, 0, -0.2, 0); slothBig.scale.setScalar(1.1); }
  const z = s.sloth ? 11 : (big ? 12.5 : 10.5);
  mainCam.position.set(Math.sin(s.t * 0.25) * 1.2 + s.dx * 0.01, (s.sloth ? 0.6 : 0.8) - s.dy * 0.01, z / s.zoom);
  mainCam.lookAt(0, s.sloth ? -0.6 : (big ? 1.2 : 0.6), 0); mainCam.rotation.z += s.ang * Math.PI / 180;
  R.setViewport(0, 0, W, H); R.setScissorTest(false); R.clear(); R.render(world, mainCam);
  if (!s.sloth) { poseSloth(slothSmall, s.mood, s.mouth, s.blink, s.t);
    const sz = 250; R.setViewport(W - sz - 10, 10, sz, sz); R.setScissor(W - sz - 10, 10, sz, sz); R.setScissorTest(true); R.clearDepth(); R.render(slothWorld, slothCam); R.setScissorTest(false); }
  return canvas.toDataURL('image/jpeg', 0.9);
};
document.title = 'ready';
// ---- Chrysler Turbine Car (1963) y Emperador Norton (1859)
ICONS.turbinecar = () => { const g = new THREE.Group(); const bz = 0xB0703A;
  g.add(at(M(bz, B(5.4, 0.9, 2.1)), 0, -0.2, 0)); g.add(at(M(bz, B(2.6, 0.75, 1.9)), -0.1, 0.6, 0)); g.add(at(M(0x3C4650, B(2.3, 0.55, 1.95), 0), -0.1, 0.62, 0));
  g.add(at(M(0xC8CDD4, B(5.5, 0.12, 2.15), 0), 0, -0.25, 0));
  for (const [x, z] of [[-1.7, 1.0], [-1.7, -1.0], [1.7, 1.0], [1.7, -1.0]]) { g.add(rot(at(M(0x1C1C1C, C(0.5, 0.5, 0.3)), x, -0.65, z), Math.PI / 2, 0, 0));
    g.add(rot(at(M(0xCDD2D8, C(0.32, 0.32, 0.32), 0), x, -0.65, z), Math.PI / 2, 0, 0)); }
  const o = new THREE.Group(); o.add(g); rot(g, 0.2, -0.5, 0); return o; };
ICONS.turbine = () => { const g = new THREE.Group(); g.add(rot(at(M(0x969CA6, C(1.0, 0.8, 3.2)), 0, 0, 0), 0, 0, Math.PI / 2));
  g.add(rot(at(M(0xBEC4CE, C(1.2, 1.2, 0.3)), -1.7, 0, 0), 0, 0, Math.PI / 2)); g.add(rot(at(M(0xDC3232, S(0.3)), -1.9, 0, 0), 0, 0, 0));
  for (let i = 0; i < 10; i++) g.add(rot(at(M(0x1C1C1C, B(0.06, 1.0, 0.12), 0), -1.88, Math.sin(i * 0.628) * 0.55, Math.cos(i * 0.628) * 0.55), i * 0.628, 0, 0));
  g.add(rot(at(M(0xFF961E, new THREE.ConeGeometry(0.6, 1.4, 24)), 2.3, 0, 0), 0, 0, -Math.PI / 2));
  const o = new THREE.Group(); o.add(g); rot(g, 0, -0.5, 0); return o; };
ICONS.tequila = () => { const g = new THREE.Group(); g.add(at(M(0xE8C46E, B(1.6, 2.4, 1.0)), 0, -0.4, 0)); g.add(at(M(0xD2E6DC, C(0.3, 0.4, 0.8)), 0, 1.2, 0));
  g.add(at(M(0xC83C32, C(0.36, 0.36, 0.35)), 0, 1.75, 0)); const l = label('TEQUILA', 1.4, '#C83C32', '#F5F0E1'); at(l, 0, -0.3, 0.52); g.add(l);
  g.add(at(M(0xE8C46E, C(0.3, 0.22, 0.7)), 1.4, -1.25, 0.3)); g.add(at(M(0x8CC850, S(0.3)), 1.5, -0.75, 0.3)); return g; };
ICONS.perfume = () => { const g = new THREE.Group(); g.add(at(M(0xC8AAE6, B(1.8, 2.4, 0.9)), 0, -0.4, 0)); g.add(at(M(0xE0B030, C(0.2, 0.2, 0.5)), 0, 1.05, 0));
  g.add(at(M(0xE678AA, S(0.4)), 0, 1.5, 0, 1.2, 0.8, 1.2)); g.add(at(M(0xE6508C, S(0.3)), 0, -0.4, 0.5, 1, 1, 0.4));
  for (const [x, y] of [[1.2, 1.4], [1.5, 0.9], [1.0, 0.8]]) g.add(at(M(0xE678AA, S(0.12)), x, y, 0)); return g; };
ICONS.crown = () => { const g = new THREE.Group(); const go = 0xF0BE28; g.add(at(M(go, C(1.5, 1.5, 0.6, 32)), 0, -0.8, 0));
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; g.add(at(M(go, new THREE.ConeGeometry(0.4, 1.4, 4)), Math.sin(a) * 1.3, 0.2, Math.cos(a) * 1.3)); g.add(at(M(go, S(0.18)), Math.sin(a) * 1.3, 0.95, Math.cos(a) * 1.3)); }
  for (const [a, c] of [[0, 0xDC2828], [1.2, 0x2870DC], [-1.2, 0x28AA5A]]) g.add(at(M(c, S(0.2)), Math.sin(a) * 1.52, -0.8, Math.cos(a) * 1.52)); return g; };
ICONS.emperor = () => { const g = new THREE.Group(); const bl = 0x283C78, go = 0xF0BE28;
  g.add(at(M(bl, C(0.9, 1.1, 2.4)), 0, -1.0, 0)); for (const x of [-0.95, 0.95]) g.add(at(M(go, B(0.6, 0.15, 0.7)), x, 0.2, 0));
  for (let i = 0; i < 4; i++) g.add(at(M(go, S(0.08)), 0, -0.3 - i * 0.45, 0.95)); g.add(at(M(0xF0CDAA, S(0.75)), 0, 0.95, 0));
  g.add(at(M(0x6E6E74, S(0.6)), 0, 0.6, 0.25, 1.1, 0.8, 0.8)); for (const x of [-0.25, 0.25]) g.add(at(M(0x141414, S(0.09), 0), x, 1.1, 0.68));
  g.add(at(M(bl, B(1.9, 0.5, 0.8)), 0, 1.8, 0)); g.add(at(M(go, B(1.95, 0.1, 0.82), 0), 0, 1.58, 0)); g.add(at(M(0xDC2828, new THREE.ConeGeometry(0.15, 0.5, 4)), 0, 2.3, 0)); return g; };
ICONS.ricesack = () => { const g = new THREE.Group(); g.add(at(M(0xE2CFA0, C(1.0, 1.4, 2.8)), 0, -0.5, 0)); g.add(at(M(0xC8B482, C(0.6, 0.9, 0.5)), 0, 1.1, 0));
  const l = label('ARROZ', 1.6, '#8C5A32', '#E2CFA0'); at(l, 0, -0.5, 1.25); g.add(l);
  for (const [x, z] of [[-1.5, 0.5], [1.4, 0.8], [0.6, 1.4], [-0.8, 1.3]]) g.add(at(M(0xFAFAF5, S(0.1)), x, -1.85, z, 1.6, 0.8, 1)); return g; };
ICONS.newspaper = (sc = {}) => { const g = new THREE.Group(); g.add(at(M(0xF5F0E4, B(2.8, 3.4, 0.1)), 0, 0, 0));
  const l1 = label(sc.n1 || 'BULLETIN', 2.4, '#1E1E1E', '#F5F0E4'); at(l1, 0, 1.25, 0.07); g.add(l1); const l2 = label(sc.n2 || '¡EMPERADOR!', 2.4, '#C82828', '#F5F0E4'); at(l2, 0, 0.6, 0.07); g.add(l2);
  for (let i = 0; i < 5; i++) g.add(at(M(0x828282, B(2.2, 0.08, 0.02), 0), 0, -0.1 - i * 0.3, 0.07)); const o = new THREE.Group(); o.add(g); rot(g, 0, -0.3, 0.08); return o; };
ICONS.capitol = () => { const g = new THREE.Group(); const w = 0xF0EEE6; g.add(at(M(w, B(5, 1.4, 1.6)), 0, -1.2, 0)); g.add(at(M(0xC8C4BA, B(5.3, 0.3, 1.9)), 0, -2.0, 0));
  for (let i = 0; i < 8; i++) g.add(at(M(0xD7D4CD, C(0.12, 0.12, 1.2)), -2.1 + i * 0.6, -1.2, 0.85)); g.add(at(M(w, C(1.0, 1.0, 0.6)), 0, -0.2, 0));
  g.add(at(M(w, new THREE.SphereGeometry(1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)), 0, 0.1, 0)); g.add(at(M(w, C(0.12, 0.12, 0.6)), 0, 1.35, 0));
  g.add(at(M(0xDC2828, B(0.4, 0.22, 0.04)), 0.2, 1.65, 0)); return g; };
ICONS.badge = () => { const g = new THREE.Group(); const pts = []; for (let i = 0; i < 14; i++) { const r = i % 2 ? 1.2 : 1.6, a = i * Math.PI * 2 / 14; pts.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)); }
  g.add(M(0xE6BA32, new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.2, bevelEnabled: false }))); g.add(rot(at(M(0xF0D25A, C(0.8, 0.8, 0.12)), 0, 0, 0.22), Math.PI / 2, 0, 0));
  const l = label('SF', 1.0, '#6E5014', '#F0D25A'); at(l, 0, 0, 0.3); g.add(l); return g; };
ICONS.bridge = () => { const g = new THREE.Group(); g.add(at(M(0x3C78C8, B(6, 0.3, 2.2)), 0, -1.8, 0)); g.add(at(M(0xB45A32, B(6, 0.25, 0.8)), 0, -0.6, 0));
  for (const x of [-1.6, 1.6]) g.add(at(M(0xD26E3C, B(0.3, 3.2, 0.3)), x, 0, 0));
  for (let i = 0; i <= 12; i++) { const x = -1.6 + i * 3.2 / 12, y = 1.5 - 1.8 * (1 - Math.pow(x / 1.6, 2)); g.add(at(M(0x141414, S(0.07), 0), x, y, 0)); if (i % 2 === 0) g.add(at(M(0x141414, C(0.025, 0.025, y + 0.5), 0), x, (y - 0.5) / 2, 0)); }
  return g; };
ICONS.coins = () => { const g = new THREE.Group(); for (const [x, y, z, c] of [[-0.8, -0.6, 0, 0xC4C8D0], [0.7, -0.5, 0.2, 0xE6BA32], [0, 0.3, 0.4, 0xE6BA32], [-0.9, 0.7, -0.2, 0xC4C8D0], [0.9, 0.8, -0.1, 0xC4C8D0]])
  g.add(rot(at(M(c, C(0.65, 0.65, 0.18)), x, y, z), Math.PI / 2, 0, 0)); return g; };
// ---- Lamborghini (tractores, embrague, Miura) y Lord Timothy Dexter
ICONS.tractor = () => { const g = new THREE.Group(); const or = 0xE8782A;
  g.add(at(M(or, B(2.6, 1.0, 1.3)), 0.4, 0.2, 0)); g.add(at(M(or, B(1.3, 1.5, 1.4)), -0.9, 0.9, 0));
  g.add(at(M(0x9FD3EE, B(1.0, 0.8, 1.45), 0), -0.9, 1.25, 0)); g.add(at(M(0x2A2A2A, C(0.12, 0.12, 1.0)), 1.1, 1.1, 0));
  for (const z of [0.85, -0.85]) { g.add(rot(at(M(0x1C1C1C, C(1.1, 1.1, 0.5)), -0.9, -0.3, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xF0C83C, C(0.55, 0.55, 0.52), 0), -0.9, -0.3, z), Math.PI / 2, 0, 0));
    g.add(rot(at(M(0x1C1C1C, C(0.6, 0.6, 0.35)), 1.4, -0.6, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xF0C83C, C(0.3, 0.3, 0.37), 0), 1.4, -0.6, z), Math.PI / 2, 0, 0)); }
  const o = new THREE.Group(); o.add(g); rot(g, 0.25, -0.55, 0); return o; };
ICONS.clutch = () => { const g = new THREE.Group(); g.add(M(0xA8ADB6, C(1.7, 1.7, 0.25, 48))); g.add(at(M(0x6E5A46, C(1.55, 1.55, 0.27, 48), 0), 0, 0, 0));
  g.add(at(M(0xC8CDD4, C(1.0, 1.0, 0.3, 48)), 0, 0.02, 0)); g.add(at(M(0x5A5F68, C(0.35, 0.35, 0.5, 6)), 0, 0.1, 0));
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(at(M(0x8A9099, C(0.12, 0.12, 0.34)), Math.sin(a) * 0.68, 0.04, Math.cos(a) * 0.68)); }
  const o = new THREE.Group(); o.add(g); rot(g, 1.15, 0, 0.2); return o; };
const lowCar = (col, mid) => { const g = new THREE.Group();
  g.add(at(M(col, B(5.0, 0.75, 2.0)), 0, -0.2, 0)); g.add(at(M(col, S(1.0)), mid ? -0.2 : 0.4, 0.3, 0, 1.4, 0.5, 0.95));
  g.add(at(M(0x2E3640, S(0.85), 0.02), mid ? -0.4 : 0.2, 0.45, 0, 1.15, 0.42, 0.85));
  if (mid) for (let i = 0; i < 5; i++) g.add(at(M(0x141414, B(0.6, 0.04, 1.4), 0), 1.0 + i * 0.22, 0.25, 0));
  g.add(at(M(0xF5E6AA, S(0.18)), -2.45, -0.05, 0.65)); g.add(at(M(0xF5E6AA, S(0.18)), -2.45, -0.05, -0.65));
  for (const [x, z] of [[-1.6, 1.0], [-1.6, -1.0], [1.6, 1.0], [1.6, -1.0]]) { g.add(rot(at(M(0x1C1C1C, C(0.5, 0.5, 0.35)), x, -0.55, z), Math.PI / 2, 0, 0));
    g.add(rot(at(M(0xCDD2D8, C(0.3, 0.3, 0.37), 0), x, -0.55, z), Math.PI / 2, 0, 0)); }
  const o = new THREE.Group(); o.add(g); rot(g, 0.3, -0.5, 0); return o; };
ICONS.redcar = () => lowCar(0xD22323, false);
ICONS.miura = () => lowCar(0xF08A1E, true);
ICONS.banknote = () => { const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.add(M(0xCFE3C2, B(3.6, 1.7, 0.06))); b.add(at(M(0x5A8C50, C(0.5, 0.5, 0.07, 32), 0), 0, 0, 0.02));
    const l = label('$', 0.7, '#2E5A28', '#CFE3C2'); at(l, -1.2, 0.45, 0.05); b.add(l); rot(at(b, i * 0.25 - 0.25, i * 0.3 - 0.3, i * 0.2), 0, 0, -0.15 + i * 0.15); g.add(b); }
  return g; };
ICONS.lord = () => { const g = new THREE.Group(); const coat = 0x7A2E3A;
  g.add(at(M(coat, C(0.9, 1.2, 2.4)), 0, -1.0, 0)); g.add(at(M(0xF5F0E1, B(0.5, 1.2, 0.2), 0.02), 0, -0.4, 0.88));
  for (let i = 0; i < 3; i++) g.add(at(M(0xF0BE28, S(0.08)), 0.35, -0.3 - i * 0.4, 0.95));
  g.add(at(M(0xF0CDAA, S(0.75)), 0, 0.95, 0)); for (const x of [-0.25, 0.25]) g.add(at(M(0x141414, S(0.09), 0), x, 1.05, 0.68));
  g.add(at(M(0x141414, B(0.3, 0.05, 0.05), 0), 0, 0.7, 0.72));
  const hat = new THREE.Group(); hat.add(M(0x232323, C(1.2, 1.2, 0.15, 3))); hat.add(at(M(0x232323, C(0.55, 0.65, 0.55)), 0, 0.3, 0));
  at(hat, 0, 1.7, 0); rot(hat, 0, Math.PI / 6, 0); g.add(hat);
  const cane = rot(at(M(0x5A3A1E, C(0.07, 0.07, 2.6)), 1.3, -1.0, 0.3), 0, 0, -0.15); g.add(cane); g.add(at(M(0xF0BE28, S(0.18)), 1.12, 0.3, 0.3));
  return g; };
ICONS.warmingpan = () => { const g = new THREE.Group(); const cu = 0xC8782E;
  g.add(M(cu, C(1.3, 1.1, 0.55, 40))); g.add(at(M(0xE09A50, C(1.32, 1.32, 0.08, 40)), 0, 0.3, 0));
  for (let i = 0; i < 7; i++) { const a = i * 0.9; g.add(at(M(0x7A4216, S(0.1), 0), Math.sin(a) * 0.7, 0.36, Math.cos(a) * 0.7)); }
  g.add(rot(at(M(0x6E4622, C(0.1, 0.12, 3.4)), 2.4, 0.25, 0), 0, 0, Math.PI / 2 - 0.15));
  const o = new THREE.Group(); o.add(g); rot(g, 0.7, -0.4, 0.15); return o; };
ICONS.coal = () => { const g = new THREE.Group(); const k = 0x2C2C30;
  for (let i = 0; i < 16; i++) { const a = i * 2.39, r = 0.3 + (i % 5) * 0.35; g.add(rot(at(M(k, new THREE.DodecahedronGeometry(0.42 + (i % 3) * 0.12)), Math.cos(a) * r, -1.0 + (16 - i) * 0.04 + (i < 5 ? 0.9 : 0), Math.sin(a) * r * 0.6), i, i * 0.5, 0)); }
  g.add(at(M(0x6E5A46, C(1.9, 2.1, 0.3)), 0, -1.5, 0)); const l = label('CARBÓN', 2.0, '#F5F0E1', '#2C2C30'); at(l, 0, -2.0, 1.2); g.add(l); return g; };
ICONS.cat = () => { const g = new THREE.Group(); const c = 0xE89A3A;
  g.add(at(M(c, S(1.0)), 0, -0.9, 0, 1.2, 0.9, 0.9)); g.add(at(M(c, S(0.75)), 0, 0.45, 0.2));
  for (const x of [-0.45, 0.45]) g.add(rot(at(M(c, new THREE.ConeGeometry(0.25, 0.5, 4)), x, 1.1, 0.2), 0, 0, -x * 0.5));
  for (const x of [-0.28, 0.28]) { g.add(at(M(0xC8E650, S(0.14), 0.05), x, 0.55, 0.85)); g.add(at(M(0x141414, B(0.04, 0.2, 0.04), 0), x, 0.55, 0.98)); }
  g.add(at(M(0xE6788C, S(0.08), 0), 0, 0.35, 0.93)); for (let i = 0; i < 3; i++) g.add(at(M(0xC8781E, B(0.9, 0.12, 0.05), 0), 0, -0.4 - i * 0.35, 0.85));
  g.add(rot(at(M(c, C(0.12, 0.18, 1.8)), 1.3, -0.6, -0.2), 0, 0, -0.7)); return g; };
ICONS.statue = () => { const g = ICONS.lord(); g.traverse(o => { if (o.isMesh && o.material.color && o.material !== OUT && o.material.type === 'MeshToonMaterial') o.material = new THREE.MeshToonMaterial({ color: 0xB4895A, gradientMap: grad }); });
  const o = new THREE.Group(); at(g, 0, 0.3, 0, 0.85); o.add(g); o.add(at(M(0x8A8478, B(2.6, 0.8, 1.8)), 0, -2.2, 0)); return o; };
ICONS.coffin = () => { const g = new THREE.Group(); const sh = new THREE.Shape([[-0.7, -2.0], [0.7, -2.0], [1.1, 0.9], [0.6, 2.0], [-0.6, 2.0], [-1.1, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)));
  g.add(M(0x6E4626, new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false })));
  g.add(at(M(0xC8A050, B(0.2, 1.6, 0.05), 0), 0, 0.4, 0.83)); g.add(at(M(0xC8A050, B(1.0, 0.2, 0.05), 0), 0, 0.8, 0.83));
  const o = new THREE.Group(); at(g, 0, 0, -0.4); rot(g, -0.5, 0.3, 0.9); o.add(g); return o; };
// ---- Mazda 787B (Le Mans 1991), motor rotativo y cuadro de Hogarth (calendario de 1752)
ICONS.mazda787 = () => { const g = new THREE.Group(); const gr = 0x2FA05A, or = 0xF07828, dk = 0x2A2A2E;
  g.add(at(M(gr, B(5.6, 0.55, 2.2)), 0, -0.25, 0)); g.add(at(M(or, B(5.62, 0.2, 2.22), 0), 0, -0.05, 0));
  const nose = new THREE.Shape([[-2.8, -0.52], [-3.5, -0.52], [-3.3, -0.25], [-2.8, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
  g.add(at(M(gr, new THREE.ExtrudeGeometry(nose, { depth: 2.2, bevelEnabled: false })), 0, 0, -1.1));
  g.add(at(M(dk, S(0.75), 0.03), -0.5, 0.25, 0, 1.3, 0.55, 0.8)); g.add(at(M(gr, B(2.0, 0.55, 1.6)), 0.9, 0.2, 0));
  for (const x of [1.95, 3.0]) g.add(at(M(dk, B(0.12, 0.7, 0.12)), 2.4, 0.4, x - 2.47));
  g.add(at(M(or, B(0.7, 0.1, 2.4)), 2.5, 0.8, 0)); for (const z of [-1.2, 1.2]) g.add(at(M(gr, B(0.8, 0.5, 0.06)), 2.5, 0.6, z));
  for (const [x, z] of [[-1.9, 1.05], [-1.9, -1.05], [1.8, 1.05], [1.8, -1.05]]) { g.add(rot(at(M(0x1C1C1C, C(0.5, 0.5, 0.35)), x, -0.5, z), Math.PI / 2, 0, 0));
    g.add(rot(at(M(0xD8DCE2, C(0.3, 0.3, 0.37), 0), x, -0.5, z), Math.PI / 2, 0, 0)); }
  const l = label('55', 0.8, '#1E1E1E', '#FFFFFF'); at(l, -0.1, -0.2, 1.12); g.add(l);
  const o = new THREE.Group(); o.add(g); at(g, 0, 0, 0, 0.95); rot(g, 0.2, -0.5, 0); return o; };
ICONS.rotor = () => { const g = new THREE.Group();
  const hs = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; const r = 1.85 + 0.28 * Math.cos(2 * a); const x = Math.cos(a) * r * 1.08, y = Math.sin(a) * r * 0.92; i ? hs.lineTo(x, y) : hs.moveTo(x, y); }
  const hole = new THREE.Path(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; const r = 1.6 + 0.26 * Math.cos(2 * a); const x = Math.cos(a) * r * 1.08, y = Math.sin(a) * r * 0.92; i ? hole.lineTo(x, y) : hole.moveTo(x, y); }
  hs.holes.push(hole); g.add(at(M(0x9AA0AA, new THREE.ExtrudeGeometry(hs, { depth: 0.5, bevelEnabled: false })), 0, 0, -0.25));
  const tr = new THREE.Shape(); for (let i = 0; i < 3; i++) { const a0 = i * 2.094 + 1.571, a1 = a0 + 2.094; const p0 = [Math.cos(a0) * 1.25, Math.sin(a0) * 1.25], p1 = [Math.cos(a1) * 1.25, Math.sin(a1) * 1.25];
    const am = (a0 + a1) / 2; if (!i) tr.moveTo(p0[0], p0[1]); tr.quadraticCurveTo(Math.cos(am) * 0.85, Math.sin(am) * 0.85, p1[0], p1[1]); }
  const r = M(0xF07828, new THREE.ExtrudeGeometry(tr, { depth: 0.4, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 })); at(r, 0, 0, -0.1); g.add(r);
  g.add(at(rot(M(0x3A3A3E, C(0.3, 0.3, 0.6)), Math.PI / 2, 0, 0), 0, 0, 0));
  g.add(at(M(0xFFE650, S(0.18), 0.03), 0, 1.85, 0.3)); g.add(at(M(0x5A5A5E, B(0.3, 0.5, 0.3)), 0, 2.15, 0.1));
  const o = new THREE.Group(); o.add(g); rot(g, 0.12, -0.18, 0); return o; };
ICONS.painting = () => { const g = new THREE.Group(); g.add(at(M(0xC8963C, B(3.8, 3.0, 0.25)), 0, 0, 0)); g.add(at(M(0x5A4630, B(3.3, 2.5, 0.1), 0), 0, 0, 0.12));
  for (const [x, y, c] of [[-1.0, 0.1, 0xC0392B], [-0.2, 0.3, 0x2E5A8C], [0.7, 0.0, 0x3E7A3A], [1.3, 0.35, 0xB4895A]]) { g.add(at(M(c, B(0.45, 0.8, 0.1), 0.02), x, y - 0.2, 0.2)); g.add(at(M(0xF0C8A0, S(0.18), 0.02), x, y + 0.35, 0.22)); }
  const p = label('GIVE US OUR ELEVEN DAYS', 2.6, '#F0E1BE', '#1E1E1E'); at(p, 0.2, -0.85, 0.24); rot(p, 0, 0, -0.08); g.add(p);
  const o = new THREE.Group(); o.add(g); rot(g, 0.05, -0.25, 0); return o; };
// ---- 01-01-2027: Gran Engaño de la Luna (1835) y Citroën 2CV
const W3 = (g, rx = 0.15, ry = -0.35) => { const o = new THREE.Group(); o.add(g); rot(g, rx, ry, 0); return o; };
ICONS.moon = () => { const g = new THREE.Group(); g.add(M(0xECE6C8, S(2.0)));
  for (const [x, y, r] of [[-0.7, 0.6, 0.45], [0.6, 0.8, 0.3], [0.4, -0.6, 0.55], [-0.8, -0.7, 0.25]]) g.add(at(M(0xCDC6A5, S(r), 0.02), x, y, 1.75 - r * 0.4, 1, 1, 0.35));
  return W3(g, 0, 0); };
ICONS.telescope = () => { const g = new THREE.Group(); g.add(rot(at(M(0xA06E3C, C(0.35, 0.45, 3.6)), 0, 0.6, 0), 0, 0, -1.0));
  g.add(rot(at(M(0x96D2F0, C(0.5, 0.5, 0.15)), 1.55, 1.7, 0), 0, 0, -1.0));
  for (const [x, z] of [[-0.8, 0.5], [0.8, 0.5], [0, -0.8]]) { const l = M(0x1E1E1E, C(0.06, 0.06, 2.6), 0.02); at(l, x * 0.5, -1.2, z * 0.5); rot(l, z * 0.35, 0, -x * 0.35); g.add(l); }
  return W3(g); };
ICONS.batman = () => { const g = new THREE.Group(); g.add(at(M(0xAA7858, C(0.55, 0.6, 1.8)), 0, -0.4, 0)); g.add(at(M(0xF0C8A0, S(0.6)), 0, 0.9, 0));
  for (const s of [-1, 1]) { g.add(rot(at(M(0x6E4632, B(2.2, 1.4, 0.1)), s * 1.5, 0.1, -0.2), 0, 0, s * 0.35));
    g.add(rot(at(M(0xAA7858, C(0.01, 0.15, 0.4)), s * 0.35, 1.5, 0), 0, 0, -s * 0.4)); g.add(at(M(0x1E1E1E, S(0.08), 0), s * 0.2, 1.0, 0.55)); }
  return W3(g, 0.05, -0.2); };
ICONS.beaver = () => { const g = new THREE.Group(); g.add(at(M(0x965F32, S(1.0)), 0, -0.4, 0, 1, 1.3, 0.9)); g.add(at(M(0x965F32, S(0.7)), 0, 1.1, 0));
  for (const s of [-1, 1]) { g.add(at(M(0x965F32, S(0.2)), s * 0.5, 1.7, 0)); g.add(at(M(0x1E1E1E, S(0.08), 0), s * 0.25, 1.25, 0.62)); }
  g.add(at(M(0xFFFFFF, B(0.3, 0.3, 0.1)), 0, 0.75, 0.65)); return W3(g); };
ICONS.unicorn = () => { const g = new THREE.Group(); const bl = 0x5A96E6; g.add(at(M(bl, S(1.2)), 0, 0, 0, 1.6, 0.8, 0.8));
  for (const [x, z] of [[-1.2, 0.4], [-1.2, -0.4], [1.0, 0.4], [1.0, -0.4]]) g.add(at(M(bl, C(0.15, 0.15, 1.4)), x, -1.2, z));
  g.add(rot(at(M(bl, C(0.35, 0.45, 1.2)), 1.7, 0.8, 0), 0, 0, -0.6)); g.add(at(M(bl, S(0.5)), 2.2, 1.5, 0, 1.4, 1, 1));
  g.add(rot(at(M(0xFAD23C, C(0.01, 0.15, 1.0)), 2.2, 2.3, 0), 0, 0, -0.3)); return W3(g, 0.1, -0.5); };
ICONS.eggs = () => { const g = new THREE.Group(); g.add(at(M(0xBE8C46, C(1.9, 1.6, 1.3)), 0, -0.6, 0));
  g.add(rot(at(M(0xBE8C46, new THREE.TorusGeometry(1.6, 0.1, 8, 30, Math.PI)), 0, 0, 0), 0, 0.3, 0));
  for (const [x, z] of [[-0.9, 0.5], [0, 0.8], [0.9, 0.4], [-0.4, -0.3], [0.5, -0.4]]) g.add(at(M(0xFAF0DC, S(0.35)), x, 0.25, z, 1, 1.35, 1));
  return W3(g, 0.35, -0.3); };
ICONS.cv2 = () => { const g = new THREE.Group(); const gy = 0x78AAC8;
  g.add(at(M(gy, B(4.6, 0.7, 2.0)), 0, -0.2, 0)); g.add(at(M(gy, S(1.4)), 0.1, 0.45, 0, 1.5, 0.75, 0.75));
  g.add(at(M(0xAAD2F0, B(1.8, 0.5, 2.06), 0.02), 0.1, 0.6, 0));
  for (const z of [-0.7, 0.7]) g.add(at(M(0xFFF096, S(0.22)), -2.1, 0.35, z));
  for (const [x, z] of [[-1.5, 1.0], [-1.5, -1.0], [1.5, 1.0], [1.5, -1.0]]) { g.add(rot(at(M(0x202020, C(0.55, 0.55, 0.35)), x, -0.6, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xDCDCE2, C(0.28, 0.28, 0.37), 0), x, -0.6, z), Math.PI / 2, 0, 0)); }
  return W3(g, 0.2, -0.55); };
ICONS.hat = () => { const g = new THREE.Group(); g.add(at(M(0x3C373C, C(2.0, 2.0, 0.15)), 0, -0.8, 0)); g.add(at(M(0x3C373C, C(1.1, 1.15, 1.9)), 0, 0.2, 0));
  g.add(at(M(0xBE2828, C(1.17, 1.17, 0.35), 0.02), 0, -0.45, 0)); return W3(g, 0.3, 0); };
ICONS.umbrella = () => { const g = new THREE.Group(); g.add(at(M(0xC83232, new THREE.SphereGeometry(2.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), 0, 0.5, 0, 1, 0.55, 1));
  g.add(at(M(0x1E1E1E, C(0.06, 0.06, 1.4), 0.02), 0, -0.2, 0)); g.add(at(M(0x78AAC8, B(2.6, 0.5, 1.4)), 0, -1.0, 0));
  for (const [x, z] of [[-0.9, 0.75], [-0.9, -0.75], [0.9, 0.75], [0.9, -0.75]]) g.add(rot(at(M(0x202020, C(0.35, 0.35, 0.25)), x, -1.3, z), Math.PI / 2, 0, 0));
  return W3(g, 0.2, -0.4); };
ICONS.barrel = () => { const g = new THREE.Group(); g.add(M(0xAA6E3C, S(1.5), 0.035)); g.children[0].scale.set(1, 1.3, 1);
  for (const y of [-0.9, 0.9]) g.add(at(M(0x5A5A60, C(1.32, 1.32, 0.18), 0.02), 0, y, 0)); return W3(g, 0.2, 0); };
ICONS.barn = () => { const g = new THREE.Group(); g.add(at(M(0xB43228, B(3.2, 2.2, 2.4)), 0, -0.6, 0));
  const rf = new THREE.Shape([[-1.8, 0], [1.8, 0], [0, 1.4]].map(([x, y]) => new THREE.Vector2(x, y)));
  g.add(at(M(0x8C2820, new THREE.ExtrudeGeometry(rf, { depth: 2.5, bevelEnabled: false })), 0, 0.5, -1.25));
  g.add(at(M(0x78231E, B(1.3, 1.6, 0.1)), 0, -0.9, 1.22)); return W3(g, 0.15, -0.45); };
ICONS.nosign = () => { const g = new THREE.Group(); g.add(rot(M(0xDC2828, new THREE.TorusGeometry(1.6, 0.3, 12, 40)), 0, 0, 0));
  g.add(at(rot(M(0xDC2828, B(3.0, 0.45, 0.4)), 0, 0, -0.785), 0, 0, 0)); g.add(at(M(0xFFFFFF, C(1.35, 1.35, 0.1), 0.01), 0, 0, -0.1)); g.children[2].rotation.x = Math.PI / 2;
  return W3(g, 0, -0.2); };
// --- Tucker 48 y Frank Hayes (02-01-2027)
ICONS.tucker = () => { const g = new THREE.Group(); const mr = 0x8C1E2D;
  g.add(at(M(mr, S(1.0)), 0, -0.15, 0, 2.5, 0.55, 1.05)); g.add(at(M(mr, S(1.0)), 0.35, 0.35, 0, 1.35, 0.55, 0.85));
  g.add(at(M(0xAAD2F0, S(1.0), 0.02), 0.3, 0.42, 0, 1.2, 0.42, 0.88));
  g.add(at(M(0xDCDCE2, B(0.15, 0.35, 1.5), 0.02), -2.45, -0.3, 0));
  for (const z of [-0.6, 0, 0.6]) g.add(at(M(0xFFF096, S(z === 0 ? 0.26 : 0.22)), -2.35, z === 0 ? 0.05 : -0.05, z));
  for (const [x, z] of [[-1.5, 0.95], [-1.5, -0.95], [1.5, 0.95], [1.5, -0.95]]) { g.add(rot(at(M(0x202020, C(0.5, 0.5, 0.3)), x, -0.55, z), Math.PI / 2, 0, 0)); g.add(rot(at(M(0xF2F2F2, C(0.3, 0.3, 0.32), 0), x, -0.55, z), Math.PI / 2, 0, 0)); }
  return W3(g, 0.2, -0.55); };
const horseBody = (rider) => { const g = new THREE.Group(); const br = 0x8A5A32, dk = 0x3C2414;
  g.add(at(M(br, S(1.0)), 0, 0, 0, 1.7, 0.75, 0.7));
  g.add(rot(at(M(br, C(0.35, 0.5, 1.5)), -1.5, 0.75, 0), 0, 0, 0.7));
  g.add(rot(at(M(br, B(1.1, 0.5, 0.5)), -2.2, 1.35, 0), 0, 0, 0.35));
  for (const z of [0.15, -0.15]) g.add(rot(at(M(br, new THREE.ConeGeometry(0.1, 0.35, 8)), -1.95, 1.75, z), 0, 0, 0.2));
  for (const z of [0.24, -0.24]) g.add(at(M(0x141414, S(0.07), 0), -2.1, 1.5, z));
  g.add(rot(at(M(dk, B(1.2, 0.2, 0.25)), -1.3, 1.2, 0), 0, 0, 0.75));
  g.add(rot(at(M(dk, C(0.08, 0.25, 1.3)), 1.9, 0.0, 0), 0, 0, -0.9));
  for (const [x, z] of [[-1.0, 0.3], [-1.0, -0.3], [1.0, 0.3], [1.0, -0.3]]) g.add(at(M(br, C(0.16, 0.13, 1.5)), x, -1.1, z));
  for (const [x, z] of [[-1.0, 0.3], [-1.0, -0.3], [1.0, 0.3], [1.0, -0.3]]) g.add(at(M(dk, C(0.17, 0.17, 0.15)), x, -1.9, z));
  if (rider) { const sk = 0xFAD2A0, si = 0x2A9D4A, ye = 0xF0C828;
    g.add(at(M(si, S(0.5)), -0.1, 0.95, 0, 1.1, 0.9, 0.8)); g.add(at(M(sk, S(0.33)), -0.55, 1.6, 0));
    g.add(at(M(ye, S(0.35)), -0.5, 1.75, 0, 1, 0.6, 1)); g.add(at(M(ye, B(0.4, 0.06, 0.4)), -0.85, 1.65, 0));
    for (const z of [0.38, -0.38]) { g.add(rot(at(M(si, C(0.12, 0.12, 0.8)), -0.5, 0.8, z), 0, 0, 0.9)); g.add(rot(at(M(0xF2F2F2, C(0.13, 0.11, 0.8)), 0.1, 0.35, z), 0, 0, -0.5)); }
    for (const z of [0.15, -0.15]) g.add(at(M(0x141414, S(0.05), 0), -0.85, 1.6, z + (z > 0 ? 0.12 : -0.12))); }
  const o = new THREE.Group(); o.add(g); at(g, 0.2, 0.3, 0); rot(g, 0.1, -0.5, 0); return o; };
ICONS.horse = () => horseBody(false); ICONS.jockey = () => horseBody(true);
ICONS.heart = () => { const g = new THREE.Group(); const rd = 0xD8262E;
  for (const x of [-0.65, 0.65]) g.add(at(M(rd, S(1.0)), x, 0.45, 0, 1, 1, 0.7));
  g.add(rot(at(M(rd, new THREE.ConeGeometry(1.55, 2.2, 32)), 0, -0.85, 0, 1, 1, 0.45), Math.PI, 0, 0));
  g.add(at(M(0xFFFFFF, S(0.22), 0), -0.7, 0.85, 0.6, 1, 1, 0.5)); return W3(g, 0.1, -0.3); };
