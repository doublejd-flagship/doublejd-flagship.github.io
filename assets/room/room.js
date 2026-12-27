// 작은 천호점(#/room): 매장 사진을 보고 만든 3D 미니 매장. index.html의 renderRoom()이 불러서 open()을 부름
// 배치는 사진을 보고 옮긴 것이라 실제 치수와는 다름. 단위: 1 = 약 1m, x 오른쪽 · z 앞쪽
import * as T from './three.min.js';

const C = (h) => new T.Color(h);
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function rep(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }

// ---- 무늬 ----
const texTerrazzo = () => rep(canvas(512, 512, (g, w, h) => {
  const r = rnd(7); g.fillStyle = '#a9a9ab'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, s = 2 + r() * r() * 17, n = 5 + (r() * 3 | 0), a0 = r() * 6; g.fillStyle = ['#e4e3e1', '#d3d2d0', '#8b8c90', '#c3bfb9', '#f1f0ee'][r() * 5 | 0]; g.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283, d = s * (.6 + r() * .5); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
}), 4, 3);
const texTread = () => rep(canvas(128, 128, (g) => {
  g.fillStyle = '#6d7076'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round';
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let k = 0; k < 4; k++) { const x = a * 64, y = b * 64, o = 14 + k * 12; [['#3d4046', 7, 2], ['#d9dce0', 4, 0]].forEach(([c, l, d]) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); if ((a + b) % 2) { g.moveTo(x + o, y + 12 + d); g.lineTo(x + o, y + 52 + d); } else { g.moveTo(x + 12, y + o + d); g.lineTo(x + 52, y + o + d); } g.stroke(); }); }
}), 5, 3);
const texRib = () => rep(canvas(64, 8, (g) => { const l = g.createLinearGradient(0, 0, 64, 0); [[0, '#6b7078'], [.25, '#dfe4ea'], [.5, '#9aa1aa'], [.75, '#4c5058'], [1, '#6b7078']].forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(0, 0, 64, 8); }), 22, 1);
const texBrick = () => rep(canvas(256, 256, (g) => { const r = rnd(3); g.fillStyle = '#8d8a85'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = 176 + r() * 26 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }), 2, 4);
const texStripe = (a, b) => rep(canvas(8, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 8, 64); g.fillStyle = b; g.fillRect(0, 0, 8, 26); }), 1, 11);
const texPlaid = (a, b) => rep(canvas(64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; g.globalAlpha = .62; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32); }), 7, 7);
const texScarf = () => rep(canvas(16, 64, (g) => { g.fillStyle = '#b8241c'; g.fillRect(0, 0, 16, 64); g.fillStyle = '#f3e6dc'; g.fillRect(0, 6, 16, 7); }), 1, 5);
// 천호: 핑크·보라·흰색 조각 무늬
const texPatch = () => canvas(512, 256, (g, w, h) => {
  const r = rnd(21), P = ['#ee7fb2', '#8258cc', '#fbf7f4', '#9a78d8', '#f19cc4', '#ffffff']; g.fillStyle = '#fbf7f4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 64; i++) { const x = r() * w, y = r() * h, s = 22 + r() * 34, c = P[i % 6]; for (const ox of [-w, 0, w]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, d = s * (.75 + ((i * 7 + k * 13) % 10) / 22); g.lineTo(x + ox + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); g.setLineDash([5, 4]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(70,40,90,.35)'; g.stroke(); } }
});

// ---- 옷 모양: 옷걸이에 걸린 앞모습을 얇게 부풀린 것 ----
function garment(kind) {
  const s = new T.Shape();
  if (kind === 'top') { s.moveTo(-.09, 0); s.quadraticCurveTo(0, .05, .09, 0); s.lineTo(.27, -.07); s.quadraticCurveTo(.36, -.12, .39, -.3); s.lineTo(.44, -.74); s.lineTo(.33, -.77); s.lineTo(.27, -.4); s.lineTo(.28, -.82); s.quadraticCurveTo(0, -.87, -.28, -.82); s.lineTo(-.27, -.4); s.lineTo(-.33, -.77); s.lineTo(-.44, -.74); s.lineTo(-.39, -.3); s.quadraticCurveTo(-.36, -.12, -.27, -.07); s.closePath(); }
  else { s.moveTo(-.2, 0); s.lineTo(.2, 0); s.quadraticCurveTo(.33, -.45, .29, -1.02); s.lineTo(.06, -1.02); s.lineTo(0, -.42); s.lineTo(-.06, -1.02); s.lineTo(-.29, -1.02); s.quadraticCurveTo(-.33, -.45, -.2, 0); }
  const g = new T.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelThickness: .028, bevelSize: .022, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -.022); g.computeVertexNormals(); return g;
}

export function open(el, opt) {
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.still });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120), ray = new T.Raycaster();
  S.add(new T.HemisphereLight('#ffffff', '#8f96a5', 1.55));
  const sun = new T.DirectionalLight('#fff4e4', 2.5); sun.position.set(-5, 11, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; S.add(sun);
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .85 }, o));
  const steel = std({ color: '#c3c7cc', roughness: .32, metalness: .55 }), dark = std({ color: '#1d1e21', roughness: .7 }), conc = std({ color: '#9d9b98' }), white = std({ color: '#f3f2f0', roughness: .5 });
  const blueL = new T.MeshBasicMaterial({ color: '#2440ff', toneMapped: false }), redL = new T.MeshBasicMaterial({ color: '#ff2230', toneMapped: false });
  const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const flat = (o) => { o.castShadow = o.receiveShadow = false; return o; };
  const solid = [];   // 천호가 못 지나가는 자리 [x0,z0,x1,z1]
  const block = (x, z, w, d) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

  // ---- 바닥과 벽 ----
  const RX = 6.6, RZ = 4.7;
  box(RX * 2, .3, RZ * 2, [conc, conc, std({ map: texTerrazzo(), roughness: .55 }), conc, conc, conc], 0, -.15, 0);
  flat(add(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .16 }), 0, -.31, 0)).rotation.x = -Math.PI / 2; S.children[S.children.length - 1].receiveShadow = true;
  const glow = canvas(128, 128, (g) => { const l = g.createRadialGradient(64, 64, 4, 64, 64, 64); l.addColorStop(0, 'rgba(36,64,255,.95)'); l.addColorStop(.45, 'rgba(36,64,255,.42)'); l.addColorStop(1, 'rgba(36,64,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); });
  const glowR = canvas(128, 128, (g) => { const l = g.createRadialGradient(64, 64, 4, 64, 64, 64); l.addColorStop(0, 'rgba(255,34,48,.8)'); l.addColorStop(1, 'rgba(255,34,48,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); });
  const under = (x, z, w, d, t = glow) => { const m = flat(add(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), x, .012, z)); m.rotation.x = -Math.PI / 2; return m; };
  const WALL = -RZ + .15;
  box(7.4, 2.5, .2, conc, 2.8, 1.25, WALL); block(2.8, WALL, 7.4, .9);
  const rib = std({ map: texRib(), roughness: .35, metalness: .35 });
  [[.75, 2.6], [3.55, 2.6]].forEach(([x, w], i) => {   // 골진 금속판 + 빨강·파랑 LED
    const bx = x + (i ? .35 : 0); box(w, 2.1, .06, rib, bx, 1.32, WALL + .14); box(w + .16, .09, .5, steel, bx, 2.42, WALL + .3); box(.08, 2.4, .08, steel, bx - w / 2 - .06, 1.2, WALL + .5); box(.08, 2.4, .08, steel, bx + w / 2 + .06, 1.2, WALL + .5);
    flat(box(.05, 2.05, .04, blueL, bx - w / 2 + .08, 1.32, WALL + .2)); flat(box(.05, 2.05, .04, redL, bx + w / 2 - .08, 1.32, WALL + .2));
    box(w, .55, .55, conc, bx, .28, WALL + .4); box(.01, .5, .01, dark, bx, .28, WALL + .68); under(bx - w / 2, WALL + 1, 1.7, 1.3); under(bx + w / 2, WALL + 1, 1.7, 1.3, glowR);
  });
  // 그래피티 벽 + 벽돌 기둥
  box(1.15, 3.1, .9, std({ map: texBrick() }), -1.9, 1.55, WALL - .1); const gw = new T.TextureLoader().load('assets/store/g3d.webp', () => { dirty = 3; }); gw.colorSpace = T.SRGBColorSpace; gw.anisotropy = 8;
  box(2.75, 2.12, .14, steel, -2.1, 1.08, WALL + .52); flat(add(new T.PlaneGeometry(2.62, 1.97), new T.MeshBasicMaterial({ map: gw, color: '#f0f0f0' }), -2.1, 1.09, WALL + .6)).receiveShadow = false; block(-2.1, WALL + .3, 2.9, 1);

  // ---- 옷 ----
  const gt = garment('top'), gp = garment('pants'), hook = new T.TorusGeometry(.045, .008, 5, 10, 4.4), hanger = new T.BoxGeometry(.44, .035, .03);
  const plain = new T.MeshStandardMaterial({ roughness: .92 }), pats = { gs: [texStripe('#a6d64a', '#3b4aa0')], ps: [texStripe('#e277b4', '#6c5cb4')], bp: [texPlaid('#1f6fd0', '#0d1430')], yp: [texPlaid('#e3b52c', '#1b1a18')] };
  Object.keys(pats).forEach((k) => { pats[k] = std({ map: pats[k][0], roughness: .92 }); });
  const inst = { top: [], pants: [] }, hooks = [], hangs = [], q = new T.Quaternion(), e3 = new T.Euler(), one = new T.Vector3(1, 1, 1);
  const place = (kind, col, x, y, z, ry, sc = 1) => {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), q.setFromEuler(e3.set(0, ry, 0)).clone(), new T.Vector3(sc, sc, sc));
    if (pats[col]) { const o = add(gt, pats[col]); o.applyMatrix4(m); } else inst[kind].push([m, col]);
    const up = new T.Matrix4().makeTranslation(0, .1, 0); hooks.push(m.clone().multiply(up)); hangs.push(m.clone().multiply(new T.Matrix4().makeTranslation(0, .03, 0)));
  };
  const rr = rnd(99);
  function rack(x, z, len, ry, list, h = 1.55) {   // 행거 하나: list = ['t#색' | 'p#색' | 't:무늬']
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
    const rail = add(new T.CylinderGeometry(.022, .022, len, 10), steel, 0, h, 0, g); rail.rotation.z = Math.PI / 2;
    [-1, 1].forEach((s) => { box(.05, h + .06, .05, steel, s * (len / 2 - .06), (h + .06) / 2, 0, g); box(.05, .05, .72, steel, s * (len / 2 - .06), .03, 0, g); }); box(len - .1, .03, .5, new T.MeshStandardMaterial({ color: '#2447d8', transparent: true, opacity: .75, roughness: .15 }), 0, .1, 0, g);
    const n = list.length, c = Math.cos(ry), s = Math.sin(ry);
    list.forEach((it, i) => { const u = (i - (n - 1) / 2) * ((len - .3) / Math.max(1, n - 1)), last = i === n - 1; place(it[0] === 'p' ? 'pants' : 'top', it[1] === ':' ? it.slice(2) : it.slice(1), x + u * c, h - .13, z - u * s, ry + Math.PI / 2 + (rr() - .5) * .16 - (last ? .35 : 0), .97 + rr() * .06); });
    const w = Math.abs(c) * len + Math.abs(s) * .9, d = Math.abs(s) * len + Math.abs(c) * .9; block(x, z, w, d); under(x, z, w + .7, d + .7).material.opacity = .55;
  }
  rack(-.75, -.35, 2.5, .12, ['t#c8102e', 'p#c8102e', 't#d6182f', 't#f2661f', 't#f7d92b', 't:yp', 't:gs', 'p#118a4c', 't:bp', 't#1b7fd6', 't:ps', 'p#e0568a', 't#e02a6a']);
  rack(2.1, .35, 2.5, .12, ['p#26272b', 'p#f0f0ee', 't#1e2a4c', 'p#1b1c20', 'p#c9cbce', 'p#2a2b2f', 'p#e9e9e7', 'p#7d7f83', 'p#18191c', 'p#b9babd', 't#c8102e', 't#f0e8d8', 't#f4eddf']);
  rack(4.9, -1.1, 2.3, Math.PI / 2 + .06, ['t#2f3a46', 't#1f2023', 't#a9aaac', 't#17181a', 't#f0efec', 't#b4152b', 't#1c2748', 't#3a2a22', 't#26262a', 't#9b9da1']);
  rack(-4.55, -.95, 2.3, Math.PI / 2 - .05, ['t#e8e6e2', 't#6b4128', 't#b6cbdc', 'p#77797d', 't#4a2c1e', 'p#5d5f63', 't#d0d2d4', 'p#2b2c30', 't#1d1e21', 'p#8c8e92']);
  // 벽에 건 니트
  [['#23409a', -.25, 1], ['#17181b', .15], ['#1f1f22', .33], ['#2b7fe0', .51], ['#c4c5c7', .69], ['#d3d4d5', .87], ['#1c1c1f', 1.05], ['#f0cf27', 1.23], ['#b98a54', 1.72, 1]].forEach(([c, x, f]) => place('top', c, x, 2.12, WALL + (f ? .5 : .42), f ? 0 : 1.35));
  [['#9dbdea', 2.95], ['#a8a9ab', 3.15], ['#1b1b1e', 3.35], ['#164a38', 3.55], ['#1e2a55', 3.75], ['#e2365f', 4.42, 1]].forEach(([c, x, f]) => place('top', c, x, 2.12, WALL + (f ? .5 : .42), f ? 0 : 1.35));

  // ---- 진열대와 마네킹 ----
  const tread = texTread(), top2 = std({ map: tread, roughness: .4, metalness: .45 });
  function stage(x, z, w, d) { box(w, .16, d, [steel, steel, top2, steel, steel, steel], x, .2, z); flat(box(w - .3, .12, d - .3, blueL, x, .07, z)); under(x, z, w + 1.7, d + 1.6); block(x, z, w + .1, d + .1); }
  const lathe = (pts) => new T.LatheGeometry(pts.map((p) => new T.Vector2(p[0], p[1])), 28);
  const torsoG = lathe([[.001, 0], [.2, 0], [.215, .05], [.235, .2], [.24, .42], [.21, .55], [.12, .62], [.07, .65], [.001, .65]]);
  const legG = lathe([[.001, 0], [.085, 0], [.11, .06], [.165, .35], [.17, .55], [.14, .84], [.001, .86]]);
  function decal(p, r, a, y, h, tex, back) { const m = flat(add(new T.CylinderGeometry(r, r, h, 20, 1, true, -a / 2 + (back ? Math.PI : 0), a), std({ map: tex, transparent: true, side: T.DoubleSide }), 0, y, 0, p)); m.scale.z = .95; m.scale.x = 1.36; return m; }
  function mannequin(x, z, ry, o) {
    const g = new T.Group(); g.position.set(x, .28, z); g.rotation.y = ry; S.add(g);
    [-1, 1].forEach((s) => { const l = add(legG, std({ color: o.pants, roughness: .95 }), s * .135, .06, 0, g); l.scale.z = .95; const f = add(new T.SphereGeometry(.075, 14, 10), std({ color: o.shoe || '#8fb4d6' }), s * .13, .045, .06, g); f.scale.set(.85, .62, 1.7); });
    const col = std({ color: o.top, roughness: o.shiny ? .42 : .95 }), t = add(torsoG, col, 0, .84, 0, g); t.scale.set(1.36, 1, .95);
    [-1, 1].forEach((s) => { const a = add(new T.CapsuleGeometry(.094, .46, 6, 14), col, s * .362, 1.13, .01, g); a.rotation.z = s * .17; const c = add(new T.CylinderGeometry(.062, .066, .06, 14), std({ color: o.cuff || o.top }), s * .42, .845, .01, g); c.rotation.z = s * .17; add(new T.SphereGeometry(.045, 10, 8), white, s * .43, .79, .02, g); });
    add(new T.CylinderGeometry(.05, .062, .16, 14), white, 0, 1.53, 0, g); const hd = add(new T.SphereGeometry(.115, 24, 18), white, 0, 1.7, .01, g); hd.scale.set(.88, 1.2, 1);
    if (o.hem) { const h = add(new T.CylinderGeometry(.226, .22, .05, 24), std({ color: o.hem }), 0, .83, 0, g); h.scale.set(1.36, 1, .95); }
    if (o.hat) { const hm = std({ color: o.hat, roughness: 1 }), h = add(new T.SphereGeometry(.13, 22, 12, 0, 6.283, 0, 1.75), hm, 0, 1.735, 0, g); h.scale.set(.93, 1.12, 1.02); const b = add(new T.TorusGeometry(.115, .024, 8, 26), hm, 0, 1.735, .004, g); b.rotation.x = Math.PI / 2; b.scale.set(.96, 1.05, 1.5); if (o.ear) [-1, 1].forEach((s) => { const e = add(new T.ConeGeometry(.05, .085, 12), hm, s * .085, 1.865, 0, g); e.rotation.z = -s * .5; }); if (o.cap) { const v = add(new T.CylinderGeometry(.095, .095, .014, 20), hm, 0, 1.735, o.cap * .11, g); v.scale.z = 1.1; } }
    if (o.hood) { const h = add(new T.TorusGeometry(.115, .062, 10, 22), std({ color: o.hood }), 0, 1.47, -.035, g); h.rotation.x = Math.PI / 2 - .35; }
    return g;
  }
  const bearFace = (bg, line) => canvas(256, 256, (g) => { if (bg) { const l = g.createRadialGradient(128, 135, 60, 128, 135, 124); l.addColorStop(0, 'rgba(255,225,225,1)'); l.addColorStop(.62, 'rgba(255,215,215,.75)'); l.addColorStop(1, 'rgba(255,200,200,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); g.fillStyle = bg; [[82, 76, 30], [174, 76, 30]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(128, 138, 76, 66, 0, 0, 7); g.fill(); } g.strokeStyle = g.fillStyle = line; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 104); g.lineTo(190, 156); g.moveTo(190, 104); g.lineTo(66, 156); g.stroke(); g.beginPath(); g.ellipse(128, 172, 11, 9, 0, 0, 7); g.fill(); });
  const openKnit = canvas(256, 256, (g) => { g.fillStyle = '#c9cacc'; g.beginPath(); g.moveTo(70, 0); g.lineTo(186, 0); g.lineTo(206, 256); g.lineTo(50, 256); g.fill(); g.fillStyle = '#16171a'; g.beginPath(); g.ellipse(128, 128, 58, 74, 0, 0, 7); g.fill(); g.fillStyle = '#2f7df0'; g.font = '900 52px sans-serif'; g.textAlign = 'center'; g.save(); g.translate(128, 118); g.rotate(-.08); g.fillText('JUMB', 0, 0); g.fillText('DIST', 0, 50); g.restore(); });
  const flower = canvas(256, 256, (g) => { g.fillStyle = '#17181a'; for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; g.beginPath(); g.ellipse(128 + Math.cos(a) * 46, 112 + Math.sin(a) * 46, 40, 27, a, 0, 7); g.fill(); } g.strokeStyle = '#d8d9dc'; g.lineWidth = 7; g.beginPath(); g.moveTo(54, 78); g.lineTo(204, 146); g.moveTo(202, 78); g.lineTo(54, 146); g.stroke(); });
  const inner = canvas(64, 64, (g) => { g.fillStyle = '#1b1c1f'; g.fillRect(8, 0, 48, 64); });
  stage(-4.1, 2.75, 2.5, 1.55);
  const mA = mannequin(-4.65, 2.75, .28, { top: '#2b2622', pants: '#6c6a67', shoe: '#5b5a58', hat: '#121315', hood: '#232427' }); decal(mA, .246, 1.05, 1.13, .56, inner);
  const sc = std({ map: texScarf(), roughness: 1 }), s1 = add(new T.TorusGeometry(.105, .062, 12, 24), sc, 0, 1.48, .03, mA); s1.rotation.x = Math.PI / 2 - .2; [-1, 1].forEach((s) => { const k = box(.1, .5, .045, sc, s * .085, 1.21 - (s > 0 ? .04 : 0), .262, mA); k.rotation.z = s * .05; });
  const mB = mannequin(-3.55, 2.8, .12, { top: '#c5101f', pants: '#48566a', hat: '#f1ece4', ear: 1, hem: '#f4f3f1' }); decal(mB, .249, 1.75, 1.12, .44, bearFace('#a50a18', '#ff7a1a'));
  stage(4.35, 2.75, 2.5, 1.5);
  const mC = mannequin(3.85, 2.75, .2 + Math.PI, { top: '#a3a4aa', pants: '#1e2127', shoe: '#dcdcda', hat: '#9cc6cc', hood: '#17181a', cap: 1, shiny: 1, hem: '#a6d64a' }); decal(mC, .25, 1.6, 1.15, .4, flower, true);
  const mD = mannequin(4.9, 2.72, -.22, { top: '#3f4954', pants: '#c4c1b7', shoe: '#f2f1ee', hat: '#22344c', hood: '#17181a', shiny: 1, cuff: '#25282c' }); decal(mD, .247, 1.15, 1.12, .58, openKnit);

  // 모자 선반
  { const x = -4.95, z = WALL + .35; box(2.2, 2.3, .08, conc, x, 1.15, z - .3); [-1, 1].forEach((s) => { box(.07, 2.35, .5, steel, x + s * 1.06, 1.17, z); flat(box(.04, 2.2, .04, s < 0 ? redL : blueL, x + s * 1.16, 1.15, z - .22)); }); [.5, 1.15, 1.8].forEach((y) => box(2.1, .05, .5, steel, x, y, z));
    [['#a87a35', '#7d5a2b', '#d3a92d', '#5b5f66'], ['#9db7cc', '#5a3c33', '#e0b41f', '#e87c1c'], ['#a5a7aa', '#74777b', '#1b1b1d', '#b8241c']].forEach((r0, k) => r0.forEach((c, i) => { const hx = x - .75 + i * .5, y = .53 + k * .65, m = std({ color: c, roughness: 1 }), h = add(new T.SphereGeometry(.15, 18, 10, 0, 6.283, 0, 1.57), m, hx, y, z + .03); h.scale.y = k === 1 ? 1.35 : 1.05; if (k !== 1) { const v = add(new T.CylinderGeometry(.13, .13, .015, 18), m, hx, y + .02, z + .14); v.scale.z = .95; } else if (i === 2) [-1, 1].forEach((s) => add(new T.ConeGeometry(.05, .09, 10), m, hx + s * .09, y + .2, z + .03)); }));
    block(x, z, 2.4, 1); under(x - 1, z + .7, 1.5, 1.2, glowR); under(x + 1, z + .7, 1.5, 1.2); }
  // 파란 유리 상자 + 가방 + 곰 입간판
  { const x = .35, z = 2.75, gl = new T.MeshStandardMaterial({ color: '#1f49e0', transparent: true, opacity: .62, roughness: .08 }); box(1.35, .5, .8, gl, x, .25, z); [['#17181a', -.36, -.1], ['#1c4fae', -.02, 0], ['#e33463', .33, .1]].forEach(([c, dx, dz]) => { const m = std({ color: c, roughness: .55 }); const b = add(new T.CylinderGeometry(.27, .22, .42, 4, 1), m, x + dx, .72, z + dz); b.rotation.y = Math.PI / 4; b.scale.set(1, 1, .5); const t = add(new T.TorusGeometry(.09, .014, 6, 18, Math.PI), m, x + dx, .92, z + dz + .02); t.scale.y = 1.4; });
    const st = new T.TextureLoader().load('assets/store/standee.webp', () => { dirty = 3; }); st.colorSpace = T.SRGBColorSpace; const p = add(new T.PlaneGeometry(.62, .957), new T.MeshStandardMaterial({ map: st, transparent: true, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), 1.25, .48, z + .1); p.rotation.y = -.18; block(x + .2, z, 1.9, 1); under(x, z, 2.3, 1.8).material.opacity = .7; }
  // 거울 · 벤치
  { const m = new T.Group(); m.position.set(-2.15, 0, 1.15); m.rotation.y = .75; S.add(m); const o = new T.Shape(); o.absarc(0, .62, .3, 0, Math.PI); o.absarc(0, -.62, .3, Math.PI, 0); const f = add(new T.ExtrudeGeometry(o, { depth: .04, bevelEnabled: true, bevelSize: .025, bevelThickness: .01, bevelSegments: 2, curveSegments: 20 }), steel, 0, 1, 0, m); f.rotation.x = -.05; const s = flat(add(new T.ShapeGeometry(o, 20), new T.MeshBasicMaterial({ map: canvas(64, 256, (g) => { const l = g.createLinearGradient(0, 0, 64, 256); l.addColorStop(0, '#dfe8f0'); l.addColorStop(.45, '#a9b7c6'); l.addColorStop(.5, '#edf3f8'); l.addColorStop(1, '#8e9cab'); g.fillStyle = l; g.fillRect(0, 0, 64, 256); }) }), 0, 1, .055, m)); const uv = s.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + .3) / .6, (uv.getY(i) + .92) / 1.84); s.rotation.x = -.05; box(.5, .04, .35, steel, 0, .04, 0, m); block(-2.15, 1.15, .7, .6); }
  box(1.25, .42, .62, std({ color: '#55565b', roughness: .6 }), 1.3, .21, -1.75); block(1.3, -1.75, 1.3, .7);

  // 인스턴스로 한 번에
  [['top', gt], ['pants', gp]].forEach(([k, g]) => { const L = inst[k], m = new T.InstancedMesh(g, plain, L.length); L.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, C(c)); }); m.castShadow = m.receiveShadow = true; S.add(m); });
  { const a = new T.InstancedMesh(hook, steel, hooks.length), b = new T.InstancedMesh(hanger, dark, hangs.length); hooks.forEach((m, i) => a.setMatrixAt(i, m)); hangs.forEach((m, i) => b.setMatrixAt(i, m)); S.add(a, b); }

  // ---- 천호 ----
  const bear = new T.Group(), pt = texPatch(), fur = std({ map: pt, roughness: 1 }), blk = std({ color: '#141416', roughness: .6 }); S.add(bear);
  const bod = new T.Group(); bear.add(bod);
  const ball = (r, sx, sy, sz, x, y, z, p = bod, m = fur) => { const o = add(new T.SphereGeometry(r, 28, 20), m, x, y, z, p); o.scale.set(sx, sy, sz); return o; };
  ball(.21, 1, 1.12, .9, 0, .43, 0); const head = new T.Group(); head.position.y = .84; bod.add(head); ball(.27, 1.08, .95, .95, 0, 0, 0, head).geometry.rotateY(1.1); [-1, 1].forEach((s) => ball(.1, 1, 1, .62, s * .22, .22, -.02, head));
  const onFace = (x, y) => { const a = .27 * 1.08, b = .27 * .95; return new T.Vector3(x, y, b * Math.sqrt(Math.max(0, 1 - (x * x) / (a * a) - (y * y) / (b * b))) + .008); };
  [1, -1].forEach((s) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; pts.push(onFace(u * .215, .045 + s * u * .105)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .017, 8), blk, 0, 0, 0, head); });   // 얼굴을 가로지르는 큰 X 하나
  const ns = onFace(0, -.075); ball(.032, 1.2, .9, .7, 0, -.075, ns.z, head, blk);
  const arm = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .19, .54, 0); bod.add(p); ball(.075, 1, 1.75, 1, s * .035, -.1, 0, p); p.rotation.z = s * .35; return p; }), leg = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .105, .27, 0); bod.add(p); ball(.095, 1, 1.4, 1.08, 0, -.12, .01, p); return p; });
  bear.position.set(-1.6, 0, 3.75); bear.rotation.y = .3;
  const ring = flat(add(new T.RingGeometry(.16, .2, 36), new T.MeshBasicMaterial({ color: '#0a0a0a', transparent: true, opacity: 0, depthWrite: false }), 0, .02, 0)); ring.rotation.x = -Math.PI / 2;

  // ---- 길찾기 ----
  const CS = .25, NX = Math.floor(RX * 2 / CS), NZ = Math.floor(RZ * 2 / CS), free = new Uint8Array(NX * NZ);
  const cx = (i) => -RX + (i + .5) * CS, cz = (j) => -RZ + (j + .5) * CS;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = cx(i), z = cz(j), p = .2; free[j * NX + i] = Math.abs(x) < RX - .25 && Math.abs(z) < RZ - .25 && !solid.some((s) => x > s[0] - p && x < s[2] + p && z > s[1] - p && z < s[3] + p) ? 1 : 0; }
  const near = (x, z) => { let b = -1, bd = 1e9; for (let k = 0; k < free.length; k++) if (free[k]) { const d = (cx(k % NX) - x) ** 2 + (cz(k / NX | 0) - z) ** 2; if (d < bd) { bd = d; b = k; } } return b; };
  function path(tx, tz) {
    const a = near(bear.position.x, bear.position.z), b = near(tx, tz), D = new Float32Array(NX * NZ).fill(1e9), P = new Int32Array(NX * NZ).fill(-1), Q = [a]; D[a] = 0;
    while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (D[Q[i]] < D[Q[m]]) m = i; const c = Q.splice(m, 1)[0]; if (c === b) break; const x = c % NX, y = c / NX | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const nx = x + dx, ny = y + dy, n = ny * NX + nx; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= NX || ny >= NZ || !free[n] || (dx && dy && (!free[y * NX + nx] || !free[ny * NX + x]))) continue; const d = D[c] + (dx && dy ? 1.414 : 1); if (d < D[n]) { D[n] = d; P[n] = c; Q.push(n); } } }
    if (P[b] < 0 && b !== a) return []; const o = []; for (let k = b; k !== a && k >= 0; k = P[k]) o.push([cx(k % NX), cz(k / NX | 0)]); o.reverse();
    const cl = (p, r) => { const n = Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]) / .1); for (let i = 1; i < n; i++) { const x = p[0] + (r[0] - p[0]) * i / n, z = p[1] + (r[1] - p[1]) * i / n; if (!free[Math.floor((z + RZ) / CS) * NX + Math.floor((x + RX) / CS)]) return false; } return true; };
    const s = []; let cur = [bear.position.x, bear.position.z], i = 0; while (i < o.length) { let k = o.length - 1; while (k > i && !cl(cur, o[k])) k--; s.push(o[k]); cur = o[k]; i = k + 1; } return s;
  }
  let way = [], then = null, face = null;
  function go(x, z, cb, look) { way = path(x, z); then = cb || null; face = look || null; const e = way[way.length - 1]; if (e) { ring.position.set(e[0], .02, e[1]); ring.material.opacity = .8; } else if (then) { const f = then; then = null; f(); } dirty = 2; }

  // ---- 카메라 · 손짓 ----
  const V = { yaw: .5, pit: .5, d: 1, tx: 0, tz: .15, ty: .7 }, G = Object.assign({}, V);
  const fit = () => { const a = W() / H(), hf = Math.tan(cam.fov * Math.PI / 360); return Math.max(5.3 / hf / Math.min(a, 2) * (a < 1 ? .92 : 1), 4.35 / hf); };
  function size() { const w = W(), h = H(); if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = 3; }
  const home = () => { G.yaw = .5; G.pit = .5; G.d = 1; G.tx = 0; G.tz = .15; G.ty = .7; }; 
  const pins = opt.spots.map((s) => { const b = document.createElement('button'); b.className = 'rpin'; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = s.t; b.onclick = () => pick(s); el.appendChild(b); return { s, b, v: new T.Vector3(...s.at) }; });
  function pick(s) { focus(s); go(s.go[0], s.go[1], () => { cheer = 1; opt.onSpot(s); }, [s.at[0], s.at[2]]); }
  function focus(s) { G.tx = s.at[0] * .8; G.tz = s.at[2] * .7 + .3; G.d = W() < 760 ? .5 : .6; G.ty = .95; G.pit = .4; G.yaw = s.yaw == null ? .25 : s.yaw; }
  const pt2 = new Map(); let mv = 0, pd = 0; const cvs = R.domElement;
  cvs.addEventListener('pointerdown', (e) => { cvs.setPointerCapture(e.pointerId); pt2.set(e.pointerId, [e.clientX, e.clientY]); if (pt2.size === 1) mv = 0; pd = 0; cvs.style.cursor = 'grabbing'; });
  cvs.addEventListener('pointermove', (e) => { const p = pt2.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pt2.set(e.pointerId, [e.clientX, e.clientY]); mv += Math.abs(dx) + Math.abs(dy);
    if (pt2.size === 1) { if (mv > 6) { G.yaw = Math.max(-1.1, Math.min(1.35, G.yaw - dx * .006)); G.pit = Math.max(.14, Math.min(1.2, G.pit + dy * .005)); } } else { const a = [...pt2.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) G.d = Math.max(.34, Math.min(1.25, G.d * pd / d)); pd = d; mv = 99; } dirty = 2; });
  const upx = (e) => { const had = pt2.delete(e.pointerId); pd = 0; cvs.style.cursor = 'grab'; if (!had || mv > 8 || pt2.size || e.type !== 'pointerup') return; const r = cvs.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const t = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), t) && Math.abs(t.x) < RX + .6 && Math.abs(t.z) < RZ + .6) { opt.onWalk && opt.onWalk(); go(t.x, t.z); } };
  cvs.addEventListener('pointerup', upx); cvs.addEventListener('pointercancel', upx);
  cvs.addEventListener('wheel', (e) => { e.preventDefault(); G.d = Math.max(.34, Math.min(1.25, G.d * Math.exp(e.deltaY * .001))); dirty = 2; }, { passive: false });

  let dirty = 3, on = true, last = 0, step = 0, cheer = 0, idle = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tmp = new T.Vector3();
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; idle += dt;
    let walk = 0;
    if (way.length) { const w = way[0], dx = w[0] - bear.position.x, dz = w[1] - bear.position.z, d = Math.hypot(dx, dz), v = 2.1 * dt; walk = 1; let a = Math.atan2(dx, dz) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 12); if (d <= v) { bear.position.x = w[0]; bear.position.z = w[1]; way.shift(); if (!way.length) { ring.material.opacity = 0; const f = then; then = null; if (f) f(); } } else { bear.position.x += dx / d * v; bear.position.z += dz / d * v; } }
    else if (face) { let a = Math.atan2(face[0] - bear.position.x, face[1] - bear.position.z) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 7); if (Math.abs(a) < .02) face = null; }
    if (walk && V.d < 1.01 && W() < H()) { G.tx = bear.position.x * .75; G.tz = bear.position.z * .6; }
    step += dt * 11 * walk; const sw = Math.sin(step) * walk; leg[0].rotation.x = sw * .65; leg[1].rotation.x = -sw * .65; arm[0].rotation.x = -sw * .7; arm[1].rotation.x = sw * .7; bod.position.y = Math.abs(sw) * .035 + (cheer > 0 ? Math.abs(Math.sin(cheer * 9)) * .16 * cheer : 0); bod.rotation.z = sw * .05; if (cheer > 0) { cheer = Math.max(0, cheer - dt); arm[0].rotation.z = -.35 - cheer * 1.9; arm[1].rotation.z = .35 + cheer * 1.9; } head.rotation.z = calm ? 0 : Math.sin(idle * 1.6) * .045; head.rotation.y = calm ? 0 : Math.sin(idle * .7) * .16 * (1 - walk);
    let mvd = 0; for (const k in V) { const d = G[k] - V[k]; V[k] += d * (calm ? 1 : Math.min(1, dt * 6)); mvd += Math.abs(d); }
    if (calm && !walk && mvd < .001 && dirty <= 0 && !cheer) return; dirty--;
    const D = fit() * V.d; cam.position.set(V.tx + Math.sin(V.yaw) * Math.cos(V.pit) * D, V.ty + Math.sin(V.pit) * D, V.tz + Math.cos(V.yaw) * Math.cos(V.pit) * D); cam.lookAt(V.tx, V.ty, V.tz); R.render(S, cam);
    const w = W(), h = H(); pins.forEach((p) => { tmp.copy(p.v).project(cam); const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; p.b.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; p.b.style.visibility = tmp.z < 1 && x > 8 && x < w - 8 && y > 40 ? 'visible' : 'hidden'; });
  }
  size(); const ro = new ResizeObserver(size); ro.observe(el); requestAnimationFrame(frame);
  return { home, pick: (id) => { const s = opt.spots.find((x) => x.id === id); if (s) pick(s); }, stop() { on = false; ro.disconnect(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); R.forceContextLoss(); el.innerHTML = ''; }, _: { G, V, bear, cam } };
}
