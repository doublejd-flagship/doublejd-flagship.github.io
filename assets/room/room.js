// 작은 천호점(#/room): 매장 사진을 보고 만든 3D 미니 매장. index.html의 renderRoom()이 불러서 open()을 부름
// v190 배치: 층 지도(세로로 긴 직사각형)와 매장 사진을 맞춰 봄. 단위 1 = 약 1m, +x = 동쪽(와키윌리 쪽 벽), +z = 남쪽(입구 마네킹 모서리)
// 동쪽 옆면 = 니트 벽 다섯 칸, 가운데 벽돌 기둥의 서쪽 면 = 그래피티, 서쪽 통로 가장자리 = 마네킹·행거. 치수는 눈대중
import * as T from './three.min.js';

const C = (h) => new T.Color(h);
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function rep(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }

// ---- 무늬 ----
const texTerrazzo = () => rep(canvas(512, 512, (g, w, h) => {
  const r = rnd(7); g.fillStyle = '#c4c1bd'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 620; i++) { const x = r() * w, y = r() * h, s = 2 + r() * r() * 17, n = 5 + (r() * 3 | 0), a0 = r() * 6; g.fillStyle = ['#e4e3e1', '#d3d2d0', '#8b8c90', '#c3bfb9', '#f1f0ee'][r() * 5 | 0]; g.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283, d = s * (.6 + r() * .5); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
}), 8, 6);
const texTread = () => rep(canvas(128, 128, (g) => {
  g.fillStyle = '#6d7076'; g.fillRect(0, 0, 128, 128); g.lineCap = 'round';
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let k = 0; k < 4; k++) { const x = a * 64, y = b * 64, o = 14 + k * 12; [['#3d4046', 7, 2], ['#d9dce0', 4, 0]].forEach(([c, l, d]) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); if ((a + b) % 2) { g.moveTo(x + o, y + 12 + d); g.lineTo(x + o, y + 52 + d); } else { g.moveTo(x + 12, y + o + d); g.lineTo(x + 52, y + o + d); } g.stroke(); }); }
}), 5, 3);
const texRib = () => rep(canvas(64, 8, (g) => { const l = g.createLinearGradient(0, 0, 64, 0); [[0, '#6b7078'], [.25, '#dfe4ea'], [.5, '#9aa1aa'], [.75, '#4c5058'], [1, '#6b7078']].forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(0, 0, 64, 8); }), 22, 1);
const texBrick = () => rep(canvas(256, 256, (g) => { const r = rnd(3); g.fillStyle = '#8d8a85'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = 176 + r() * 26 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }), 2, 4);
const texStripe = (a, b) => rep(canvas(8, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 8, 64); g.fillStyle = b; g.fillRect(0, 0, 8, 26); }), 1, 11);
const texPlaid = (a, b) => rep(canvas(64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; g.globalAlpha = .62; g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32); }), 7, 7);
const texScarf = () => rep(canvas(16, 64, (g) => { g.fillStyle = '#b8241c'; g.fillRect(0, 0, 16, 64); g.fillStyle = '#f3e6dc'; g.fillRect(0, 6, 16, 7); }), 1, 5);
// 천호: 핑크·보라·흰색 큰 조각 무늬(가장자리는 털처럼 삐죽)
const texPatch = (seed, n, S) => canvas(512, 256, (g, w, h) => {
  const r = rnd(seed), P = ['#d9168f', '#6b46d0', '#fbf6f5', '#7c55dc', '#e22c9c', '#f6eff2']; g.fillStyle = '#fbf6f5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const x = r() * w, y = (i + r()) / n * h, s = S * (.8 + r() * .5), c = P[i % 6], a0 = r() * 6; for (const ox of [-w, 0, w]) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 90; k++) { const a = k / 90 * 6.283, d = s * (1 + .22 * Math.sin(a * 2 + a0) + .14 * Math.sin(a * 3 + i) + (k % 2 ? .07 : -.03)); g.lineTo(x + ox + Math.cos(a) * d, y + Math.sin(a) * d * .8); } g.fill(); } }
});
const texTile = () => rep(canvas(128, 128, (g) => { g.fillStyle = '#8f8e8d'; g.fillRect(0, 0, 128, 128); const r = rnd(5); for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(r() * 128, r() * 128, 2.5, 2.5); } g.strokeStyle = '#6f6e6d'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); }), 1, 1);

// ---- 옷·마네킹 모양: wear.bin(거리함수로 빚은 옷의 겉면. 점 위치 int16/8192, 법선 int8, 그늘 uint8, 면 uint16) ----
const WI = {"crew":[0,1811,10944],"hood":[40000,2080,12504],"jack":[85808,2011,12132],"puff":[130184,2321,13872],"knit":[181140,1846,11160],"pant":[221920,1747,10476],"jean":[260344,1817,10896],"w_hood":[300308,2984,18000],"w_crew":[366148,2798,16932],"w_jack":[427992,3100,18864],"w_puff":[496720,3598,21696],"w_wide":[576092,2675,16068],"w_jean":[634980,2542,15240],"w_hat":[690880,1304,7824],"w_shoe":[719568,1604,9600],"w_body":[754808,1669,9996]};
const WB = await fetch(new URL('./wear.bin?v=1', import.meta.url)).then((r) => { if (!r.ok) throw new Error('wear'); return r.arrayBuffer(); });
function wear(k, sx = 1, sy = sx, sz = sx, dy = 0) {
  const [o, n, t] = WI[k], p = new Int16Array(WB, o, n * 3), b = new Int8Array(WB.slice(o + n * 6, o + n * 10)), a = new Uint8Array(b.buffer), P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = p[i * 3] / 8192, y = p[i * 3 + 1] / 8192, z = p[i * 3 + 2] / 8192, g = Math.pow(a[i * 4 + 3] / 255, .8); P.set([x * sx, (y + dy) * sy, z * sz], i * 3); const m = new T.Vector3(b[i * 4] / sx, b[i * 4 + 1] / sy, b[i * 4 + 2] / sz).normalize(); N.set([m.x, m.y, m.z], i * 3); Q.set([g, g, g], i * 3); U.set([x + .5, -y], i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(Q, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(WB.slice(o + n * 10, o + n * 10 + t * 2)), 1)); return g;
}
const TOPS = ['crew', 'hood', 'knit', 'jack', 'puff', 'crew'], PANTS = ['pant', 'jean'];

export function open(el, opt) {
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.still });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120), ray = new T.Raycaster();
  S.add(new T.HemisphereLight('#ffffff', '#b3a9c9', 1.9));
  const sun = new T.DirectionalLight('#fff3e2', 2.3); sun.position.set(-8, 12, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; S.add(sun);
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .85 }, o));
  const steel = std({ color: '#c3c7cc', roughness: .32, metalness: .55 }), dark = std({ color: '#1d1e21', roughness: .7 }), conc = std({ color: '#9d9b98' }), white = std({ color: '#f3f2f0', roughness: .5 });
  const blueL = new T.MeshBasicMaterial({ color: '#2440ff', toneMapped: false }), redL = new T.MeshBasicMaterial({ color: '#ff2230', toneMapped: false });
  const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const flat = (o) => { o.castShadow = o.receiveShadow = false; return o; };
  const solid = [];   // 천호가 못 지나가는 자리 [x0,z0,x1,z1]
  const block = (x, z, w, d) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

  // ---- 바닥과 벽 ----
  const RX = 4.25, RZ = 5.7, AP = 1.15;
  { const tl = texTile(); tl.repeat.set((RX + AP) * 2 / 1.1, (RZ + AP) * 2 / 1.1); box((RX + AP) * 2, .3, (RZ + AP) * 2, [conc, conc, std({ map: tl, roughness: .6 }), conc, conc, conc], 0, -.19, 0); }   // 둘레는 백화점 통로의 회색 타일
  { const te = texTerrazzo(); te.repeat.set(5, 7); box(RX * 2, .04, RZ * 2, [conc, conc, std({ map: te, roughness: .55 }), conc, conc, conc], 0, -.02, 0); }
  flat(add(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .16 }), 0, -.35, 0)).rotation.x = -Math.PI / 2; S.children[S.children.length - 1].receiveShadow = true;
  const glow = canvas(128, 128, (g) => { g.shadowColor = 'rgba(46,84,255,.62)'; g.shadowBlur = 26; g.shadowOffsetX = 400; g.fillStyle = '#000'; for (let i = 0; i < 2; i++) g.fillRect(-400 + 30, 30, 68, 68); });
  const glowR = canvas(128, 128, (g) => { g.shadowColor = 'rgba(255,60,80,.5)'; g.shadowBlur = 26; g.shadowOffsetX = 400; g.fillStyle = '#000'; for (let i = 0; i < 2; i++) g.fillRect(-400 + 30, 30, 68, 68); });
  const under = (x, z, w, d, t = glow) => { const m = flat(add(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), x, .012, z)); m.rotation.x = -Math.PI / 2; return m; };
  // 동쪽 벽: 옆으로 세운 모둠(안에서는 x = 남쪽으로, z = 매장 안쪽으로). 북쪽부터 모자 선반 · 콘크리트 · 골판 · 콘크리트 · 골판
  const WX = RX - .1, BW = 1.94, wall = new T.Group(); wall.position.set(WX, 0, .1); wall.rotation.y = -Math.PI / 2; S.add(wall);
  const wpt = (lx, lz) => [WX - lz, .1 + lx], bay = (i) => (i - 2) * BW;
  box(BW * 5 + .24, 2.55, .2, conc, 0, 1.275, 0, wall); box(BW * 5 + .24, .06, .3, dark, 0, 2.57, .02, wall); block(WX, .1, 1.35, BW * 5 + .3);
  const rib = std({ map: texRib(), roughness: .35, metalness: .35 });
  [1, 2, 3, 4].forEach((i) => {
    const x = bay(i), metal = i % 2 === 0, Lc = metal ? blueL : redL, Rc = metal ? redL : blueL; if (metal) box(BW - .16, 2.0, .06, rib, x, 1.42, .13, wall);
    [-1, 1].forEach((s) => { box(.07, 2.42, .07, steel, x + s * (BW / 2 - .05), 1.21, .5, wall); box(.07, .07, .42, steel, x + s * (BW / 2 - .05), 2.4, .3, wall); });
    const bar = add(new T.CylinderGeometry(.02, .02, BW - .1, 8), steel, x, 2.24, .48, wall); bar.rotation.z = Math.PI / 2; box(BW - .1, .06, .07, steel, x, 2.4, .5, wall);
    flat(box(.05, 2.0, .04, Lc, x - BW / 2 + .13, 1.42, .18, wall)); flat(box(.05, 2.0, .04, Rc, x + BW / 2 - .13, 1.42, .18, wall));
    box(BW - .26, .5, .5, conc, x, .29, .4, wall); box(BW - .22, .04, .54, conc, x, .56, .4, wall); box(.012, .46, .01, dark, x, .29, .655, wall); [.2, .26, .32].forEach((y) => box(.3, .022, .01, dark, x - .45, y, .655, wall));
    [[-1, Lc], [1, Rc]].forEach(([s, c]) => { const p = wpt(x + s * BW / 4, .85); under(p[0], p[1], 1.1, BW / 2 + .7, c === redL ? glowR : glow).material.opacity = c === redL ? .5 : .8; });
  });
  // 가운데 벽돌 기둥 + 서쪽 통로를 보는 그래피티 벽
  const CX = .95, CZ = -1.15; { const b = box(1.25, 3.5, 1.35, std({ map: texBrick() }), CX, 1.75, CZ); b.castShadow = true; box(1.3, .07, 1.4, dark, CX, 3.52, CZ); box(.03, 3.4, .03, dark, CX - .635, 1.75, CZ); }
  const gw = new T.TextureLoader().load('assets/store/g3d.webp', () => { dirty = 3; }); gw.colorSpace = T.SRGBColorSpace; gw.anisotropy = 8;
  box(.34, 2.2, 2.86, steel, .12, 1.1, CZ); { const p = flat(add(new T.PlaneGeometry(2.7, 2.03), new T.MeshBasicMaterial({ map: gw, color: '#f0f0f0' }), -.06, 1.12, CZ)); p.rotation.y = -Math.PI / 2; } block(.78, CZ, 1.7, 2.9); under(-.35, CZ, 1.3, 3.3).material.opacity = .5;
  // 손님들이 첫 화면 벽에 칠한 그래피티를 기둥 남쪽 면에도
  if (opt.wall) opt.wall((im) => { if (!on) return; const t = canvas(512, 900, (g, w, h) => { g.fillStyle = '#f1efec'; g.fillRect(0, 0, w, h); const k = Math.min(im.width / w, im.height / h); g.drawImage(im, im.width - w * k, 0, w * k, h * k, 0, 0, w, h); }); add(new T.PlaneGeometry(1.0, 1.76), std({ map: t, roughness: .95 }), CX, 1.3, CZ + .685).castShadow = false; dirty = 3; });

  // ---- 옷 ----
  const GM = {}; TOPS.forEach((k) => { GM[k] = GM[k] || wear(k, .74, .74, .32, .12); }); PANTS.forEach((k) => { GM[k] = wear(k, .74, .74, .42, .04); });
  const hook = new T.TorusGeometry(.045, .008, 5, 10, 4.4), hanger = new T.BoxGeometry(.44, .035, .03);
  const plain = new T.MeshStandardMaterial({ roughness: .92, vertexColors: true }), pats = { gs: [texStripe('#a6d64a', '#3b4aa0')], ps: [texStripe('#e277b4', '#6c5cb4')], bp: [texPlaid('#1f6fd0', '#0d1430')], yp: [texPlaid('#e3b52c', '#1b1a18')] };
  Object.keys(pats).forEach((k) => { pats[k] = std({ map: rep(pats[k][0], 1, 1), roughness: .92, vertexColors: true }); });
  const inst = {}, rk = rnd(41), hooks = [], hangs = [], q = new T.Quaternion(), e3 = new T.Euler(), one = new T.Vector3(1, 1, 1);
  const place = (kind, col, x, y, z, ry, sc = 1) => {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), q.setFromEuler(e3.set(0, ry, 0)).clone(), new T.Vector3(sc, sc, sc));
    const L = kind === 'top' ? TOPS : kind === 'pants' ? PANTS : [kind], k = pats[col] ? (col[1] === 'p' ? 'jack' : 'knit') : L[rk() * L.length | 0]; if (pats[col]) { const o = add(GM[k], pats[col]); o.applyMatrix4(m); } else (inst[k] = inst[k] || []).push([m, col]);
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
  const NS = -Math.PI / 2;   // 남북으로 길게: 목록 앞쪽 = 북쪽
  rack(.85, 1.75, 2.15, NS, ['t#c8102e', 'p#c8102e', 't#d6182f', 't#f2661f', 't#f7d92b', 't:yp', 't:gs', 'p#118a4c', 't:bp', 't#1b7fd6', 't:ps', 'p#e0568a', 't#e02a6a']);
  rack(.85, 4.05, 2.15, NS, ['t#1b1c20', 'p#26272b', 'p#f0f0ee', 't#1e2a4c', 'p#1b1c20', 'p#c9cbce', 'p#2a2b2f', 'p#e9e9e7', 'p#7d7f83', 'p#18191c', 'p#b9babd', 'p#c3c4c7', 'p#a9aaae']);
  rack(1.85, 3.2, 2.2, NS, ['t#b7b9bc', 't#4c86c9', 't#1b1c20', 't#e9e6de', 't#138a56', 't#2a2b2f', 't#f7d92b', 't#c8102e', 't#1e2a4c', 't#f0e8d8', 't#f4eddf']);
  rack(-.35, -4.05, 2.0, NS, ['t#3b434b', 't#4a4f55', 't#17181a', 't#9a8f8a', 't#26262a', 't#1c2748', 't#3a2a22', 't#17181a', 't#b4152b']);
  rack(.75, -4.05, 2.0, NS, ['t#a9aaac', 't#1f2023', 't#f0efec', 't#b4152b', 't#17181a', 't#1c2748', 't#26262a', 't#6d5a4a', 't#9b9da1']);
  rack(-3.35, .75, 2.1, NS, ['t#6b4128', 't#e8e6e2', 'p#2b2c30', 'p#77797d', 'p#8c8e92', 't#4a2c1e', 't#b6cbdc', 't#8fb0d4', 'p#5d5f63', 't#d0d2d4']);
  rack(-3.35, -1.6, 2.1, NS, ['p#8c8e92', 'p#2a3444', 'p#1d1e21', 'p#c9cbce', 't#1d1e21', 't#2b3242', 'p#4a5568', 'p#77797d', 't#26262a', 'p#d8d6cf']);
  // 벽에 건 옷: [색, 칸, 칸 안 자리, 앞을 보고 걸었나]
  const wput = (c, i, u, f, k) => { const p = wpt(bay(i) + u, f ? .62 : .48); place(k || ['knit', 'crew'][(u * 100 | 0) & 1], c, p[0], 2.12, p[1], f ? NS : NS + 1.4); };
  [[1, ['#0d7a45*', '#0d7a45*', '#26272b', '#e9e7e2', '#b4152b']], [2, ['#1b1c1f', '#e9e7e2', '#17181b', '#55575b', '#b4152b', '#1b1c1f', '#6a6c70']], [3, ['#23409a*', '#17181b', '#1f1f22', '#2b7fe0', '#c4c5c7', '#d3d4d5', '#1c1c1f', '#f0cf27']], [4, ['#b98a54*', '#9dbdea', '#a8a9ab', '#1b1b1e', '#164a38', '#1e2a55', '#e2365f*']]].forEach(([i, L]) => { let x = -BW / 2 + .22, w = 0; const W0 = L.reduce((a, c) => a + (c[7] ? .5 : .17), 0), k = (BW - .3) / W0; L.forEach((c) => { w = (c[7] ? .5 : .17) * k; wput(c.slice(0, 7), i, x + w / 2 - .06, !!c[7]); x += w; }); });

  // ---- 진열대와 마네킹 ----
  const tread = texTread(), top2 = std({ map: tread, roughness: .4, metalness: .45 });
  function stage(x, z, w, d) { box(w, .16, d, [steel, steel, top2, steel, steel, steel], x, .2, z); flat(box(w - .3, .12, d - .3, blueL, x, .07, z)); under(x, z, w + 1.7, d + 1.6); block(x, z, w + .1, d + .1); }
  const WM = {}, wm = (k) => WM[k] || (WM[k] = wear(k));
  function decal(p, w, h, y, tex, back) {   // 그림을 옷 겉면 그대로에 입힘: 앞(뒤)을 보는 면만 골라 같은 모양 위에 얹음
    const G = wm(p.userData.top), P = G.attributes.position, N = G.attributes.normal, I = G.index.array, s = back ? -1 : 1, J = [], U = new Float32Array(P.count * 2), c = tex.image.getContext('2d'); c.clearRect(0, 0, tex.image.width, 2); c.clearRect(0, tex.image.height - 2, tex.image.width, 2); c.clearRect(0, 0, 2, tex.image.height); c.clearRect(tex.image.width - 2, 0, 2, tex.image.height);
    for (let i = 0; i < P.count; i++) { U[i * 2] = s * P.getX(i) / w + .5; U[i * 2 + 1] = (P.getY(i) - y) / h + .5; }
    for (let i = 0; i < I.length; i += 3) if ([0, 1, 2].every((k) => N.getZ(I[i + k]) * s > .12 && Math.abs(P.getX(I[i + k])) < .22) && [0, 1, 2].some((k) => { const u = U[I[i + k] * 2], v = U[I[i + k] * 2 + 1]; return u > -.1 && u < 1.1 && v > -.1 && v < 1.1; })) J.push(I[i], I[i + 1], I[i + 2]);
    const g = new T.BufferGeometry(); ['position', 'normal', 'color'].forEach((k) => g.setAttribute(k, G.attributes[k])); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(J); const m = std({ map: tex, transparent: true, vertexColors: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); return flat(add(g, m, 0, 0, 0, p));
  }
  function mannequin(x, z, ry, o) {
    const g = new T.Group(); g.position.set(x, .28, z); g.rotation.y = ry; S.add(g); g.userData.top = 'w_' + o.t; const c = (col, r = .95) => std({ color: col, roughness: r, vertexColors: true });
    add(wm('w_body'), c('#f3f3f1', .5), 0, 0, 0, g); add(wm('w_shoe'), c(o.shoe || '#e9e8e4', .8), 0, 0, 0, g); add(wm('w_' + (o.p || 'wide')), c(o.pants), 0, 0, 0, g); add(wm('w_' + o.t), c(o.top, o.shiny ? .5 : .95), 0, 0, 0, g);
    if (o.hat) { const h = c(o.hat, 1); add(wm('w_hat'), h, 0, 0, 0, g); if (o.ear) [-1, 1].forEach((s) => { const e = add(new T.ConeGeometry(.04, .075, 12), std({ color: o.hat, roughness: 1 }), s * .062, 1.905, .005, g); e.rotation.z = -s * .45; }); if (o.cap) { const v = add(new T.CylinderGeometry(.088, .088, .012, 20), std({ color: o.hat, roughness: 1 }), 0, 1.752, o.cap * .1, g); v.scale.z = 1.05; } }
    return g;
  }
  const bearFace = (bg, line) => canvas(256, 256, (g) => { if (bg) { const l = g.createRadialGradient(128, 135, 60, 128, 135, 124); l.addColorStop(0, 'rgba(255,225,225,1)'); l.addColorStop(.62, 'rgba(255,215,215,.75)'); l.addColorStop(1, 'rgba(255,200,200,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); g.fillStyle = bg; [[82, 76, 30], [174, 76, 30]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(128, 138, 76, 66, 0, 0, 7); g.fill(); } g.strokeStyle = g.fillStyle = line; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 104); g.lineTo(190, 156); g.moveTo(190, 104); g.lineTo(66, 156); g.stroke(); g.beginPath(); g.ellipse(128, 172, 11, 9, 0, 0, 7); g.fill(); });
  const openKnit = canvas(256, 256, (g) => { g.fillStyle = '#c9cacc'; g.beginPath(); g.moveTo(70, 0); g.lineTo(186, 0); g.lineTo(206, 256); g.lineTo(50, 256); g.fill(); g.fillStyle = '#16171a'; g.beginPath(); g.ellipse(128, 128, 58, 74, 0, 0, 7); g.fill(); g.fillStyle = '#2f7df0'; g.font = '900 52px sans-serif'; g.textAlign = 'center'; g.save(); g.translate(128, 118); g.rotate(-.08); g.fillText('JUMB', 0, 0); g.fillText('DIST', 0, 50); g.restore(); });
  const flower = canvas(256, 256, (g) => { g.fillStyle = '#17181a'; for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; g.beginPath(); g.ellipse(128 + Math.cos(a) * 46, 112 + Math.sin(a) * 46, 40, 27, a, 0, 7); g.fill(); } g.strokeStyle = '#d8d9dc'; g.lineWidth = 7; g.beginPath(); g.moveTo(54, 78); g.lineTo(204, 146); g.moveTo(202, 78); g.lineTo(54, 146); g.stroke(); });
  const inner = canvas(64, 64, (g) => { g.fillStyle = '#1b1c1f'; g.fillRect(8, 0, 48, 64); });
  stage(-2.95, 4.0, 2.0, 2.75);   // 입구 모서리: 두 마네킹이 바깥 모서리를 봄
  const mA = mannequin(-3.35, 4.05, -.72, { t: 'jack', top: '#2b2622', pants: '#6c6a67', shoe: '#5b5a58', hat: '#121315', hood: '#232427' }); decal(mA, .13, .44, 1.17, inner);
  const sc = std({ map: texScarf(), roughness: 1 }), s1 = add(new T.TorusGeometry(.088, .046, 12, 24), sc, 0, 1.525, .012, mA); s1.rotation.x = Math.PI / 2 - .2; [-1, 1].forEach((s) => { const k = box(.085, .46, .035, sc, s * .075, 1.27 - (s > 0 ? .04 : 0), .185, mA); k.rotation.z = s * .05; });
  const mB = mannequin(-2.65, 4.75, -.62, { t: 'crew', p: 'jean', top: '#c5101f', pants: '#48566a', hat: '#f1ece4', ear: 1, hem: '#f4f3f1' }); decal(mB, .37, .37, 1.17, bearFace('#a50a18', '#ff7a1a'));
  rack(-2.45, 3.25, 1.15, NS, ['t#17181a', 't#2a2b2e', 't#8b857d', 'p#7d62b0', 't#8a6fc0', 't#1d1e21', 't#d8d8d8'], 1.7);
  stage(-3.1, -4.2, 2.0, 1.6);
  const mC = mannequin(-2.7, -4.2, .12, { t: 'puff', top: '#a3a4aa', pants: '#1e2127', shoe: '#dcdcda', hat: '#9cc6cc', hood: '#17181a', cap: 1, shiny: 1, hem: '#a6d64a' }); decal(mC, .36, .36, 1.18, flower, true);
  const mD = mannequin(-3.6, -4.2, Math.PI + .1, { t: 'puff', top: '#3f4954', pants: '#c4c1b7', shoe: '#f2f1ee', hat: '#22344c', hood: '#17181a', shiny: 1, cuff: '#25282c' }); decal(mD, .27, .52, 1.15, openKnit);

  // 모자 선반(벽 맨 북쪽 칸)
  { const x = bay(0), z = .42; [-1, 1].forEach((s) => { box(.07, 2.42, .6, steel, x + s * (BW / 2 - .05), 1.21, z, wall); flat(box(.04, 2.0, .04, s < 0 ? redL : blueL, x + s * (BW / 2 - .13), 1.3, .15, wall)); }); [.45, 1.05, 1.65, 2.25].forEach((y) => box(BW - .14, .04, .56, steel, x, y, z, wall));
    [['#a87a35', '#7d5a2b', '#d3a92d', '#5b5f66'], ['#7a5449', '#e0b41f', '#e87c1c', '#2c55b8'], ['#a5a7aa', '#74777b', '#1b1b1d', '#b8241c']].forEach((r0, k) => r0.forEach((c, i) => { const hx = x - .62 + i * .41, y = .47 + k * .6, m = std({ color: c, roughness: 1 }), h = add(new T.SphereGeometry(.14, 18, 10, 0, 6.283, 0, 1.57), m, hx, y, z + .04, wall); h.scale.y = k === 1 ? 1.35 : 1.05; if (k !== 1) { const v = add(new T.CylinderGeometry(.12, .12, .015, 18), m, hx, y + .02, z + .15, wall); v.scale.z = .95; } else if (i === 1) [-1, 1].forEach((s) => add(new T.ConeGeometry(.045, .09, 10), m, hx + s * .085, y + .19, z + .04, wall)); }));
    const p = wpt(x, 1); under(p[0], p[1], 1.2, 2.2).material.opacity = .6; }
  // 파란 유리 상자 + 가방 + 곰 입간판
  { const x = -1.35, z = 3.55, gl = new T.MeshStandardMaterial({ color: '#1f49e0', transparent: true, opacity: .62, roughness: .08 }); box(1.0, .5, .8, gl, x, .25, z); [['#17181a', -.26, -.18], ['#1c4fae', -.04, -.04], ['#e33463', .16, .12]].forEach(([c, dx, dz]) => { const m = std({ color: c, roughness: .55 }); const b = add(new T.CylinderGeometry(.27, .22, .42, 4, 1), m, x + dx, .72, z + dz); b.rotation.y = Math.PI / 4; b.scale.set(1, 1, .5); const t = add(new T.TorusGeometry(.09, .014, 6, 18, Math.PI), m, x + dx, .92, z + dz + .02); t.scale.y = 1.4; });
    const st = new T.TextureLoader().load('assets/store/standee.webp', () => { dirty = 3; }); st.colorSpace = T.SRGBColorSpace; const p = add(new T.PlaneGeometry(.62, .957), new T.MeshStandardMaterial({ map: st, transparent: true, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), x + .1, .48, z + .55); p.rotation.y = -.35; p.rotation.x = -.06; block(x, z + .1, 1.1, 1.1); under(x, z, 1.8, 1.7).material.opacity = .7;
    const s2 = new T.TextureLoader().load('assets/store/standee2.webp', () => { dirty = 3; }); s2.colorSpace = T.SRGBColorSpace; const b2 = add(new T.PlaneGeometry(.47, 1.38), new T.MeshStandardMaterial({ map: s2, transparent: true, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), 3.05, .7, 5.15); b2.rotation.y = -.55; block(3.05, 5.15, .5, .4); }
  // 거울 · 벤치
  { const m = new T.Group(); m.position.set(-1.35, 0, 1.7); m.rotation.y = -.6; S.add(m); const o = new T.Shape(); o.absarc(0, .62, .3, 0, Math.PI); o.absarc(0, -.62, .3, Math.PI, 0); const f = add(new T.ExtrudeGeometry(o, { depth: .04, bevelEnabled: true, bevelSize: .025, bevelThickness: .01, bevelSegments: 2, curveSegments: 20 }), steel, 0, 1, 0, m); f.rotation.x = -.05; const s = flat(add(new T.ShapeGeometry(o, 20), new T.MeshBasicMaterial({ map: canvas(64, 256, (g) => { const l = g.createLinearGradient(0, 0, 64, 256); l.addColorStop(0, '#dfe8f0'); l.addColorStop(.45, '#a9b7c6'); l.addColorStop(.5, '#edf3f8'); l.addColorStop(1, '#8e9cab'); g.fillStyle = l; g.fillRect(0, 0, 64, 256); }) }), 0, 1, .055, m)); const uv = s.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + .3) / .6, (uv.getY(i) + .92) / 1.84); s.rotation.x = -.05; box(.5, .04, .35, steel, 0, .04, 0, m); block(-1.35, 1.7, .7, .6); }
  box(1.25, .42, .62, std({ color: '#55565b', roughness: .6 }), .95, .21, .12); block(.95, .12, 1.3, .6);

  // 인스턴스로 한 번에
  Object.keys(inst).forEach((k) => { const L = inst[k], m = new T.InstancedMesh(GM[k], plain, L.length); L.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, C(c)); }); m.castShadow = m.receiveShadow = true; S.add(m); });
  { const a = new T.InstancedMesh(hook, steel, hooks.length), b = new T.InstancedMesh(hanger, dark, hangs.length); hooks.forEach((m, i) => a.setMatrixAt(i, m)); hangs.forEach((m, i) => b.setMatrixAt(i, m)); S.add(a, b); }

  // ---- 천호 ----
  // 봉제 인형처럼: 큰 머리 · 짧은 팔다리 · 하얀 주둥이 · 겉에 짧은 털(겹겹이 얇은 껍질)
  const bear = new T.Group(), blk = std({ color: '#17141c', roughness: .35 }); S.add(bear);
  const bod = new T.Group(); bear.add(bod); const FN = 7, hair = rep(canvas(128, 128, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); const r = rnd(17); for (let i = 0; i < 2600; i++) { const v = 90 + r() * 165 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 128, r() * 128, 1.7, 1.7); } }), 5, 3); hair.colorSpace = T.NoColorSpace;
  const furs = {}, furOf = (m) => furs[m.uuid] || (furs[m.uuid] = Array.from({ length: FN }, (_, i) => new T.MeshStandardMaterial({ map: m.map, color: m.color.clone().multiplyScalar(.86 + i * .035), alphaMap: hair, alphaTest: .22 + i * .1, roughness: 1 })));
  const pat = (a, n, z) => std({ map: texPatch(a, n, z), roughness: 1 }), fH = pat(11, 15, 62), fB = pat(29, 14, 60), fL = pat(43, 9, 78), fR = pat(59, 9, 78), cream = std({ color: '#fbf5f1', roughness: 1 }), rose = std({ color: '#f3a9cf', roughness: 1 });
  const ball = (r, sx, sy, sz, x, y, z, p, m, spin = 0, len = .02) => { const g = new T.SphereGeometry(r, 32, 24); if (spin) g.rotateY(spin); const o = add(g, m, x, y, z, p); o.scale.set(sx, sy, sz); if (len) furOf(m).forEach((f, i) => { const k = 1 + len / r * (i + 1) / FN, q = add(g, f, x, y, z, p); q.castShadow = false; q.scale.set(sx * k, sy * k, sz * k); }); return o; };
  ball(.2, 1.06, 1.08, .98, 0, .33, 0, bod, fB, .8); ball(.05, 1, 1, 1, 0, .24, -.2, bod, fR);
  const head = new T.Group(); head.position.y = .7; bod.add(head); const HA = .3 * 1.1, HB = .3 * .93, HC = .3 * .96; ball(.3, 1.1, .93, .96, 0, 0, 0, head, fH, 2.2, .024);
  [-1, 1].forEach((s) => { ball(.105, 1, 1, .62, s * .245, .225, -.02, head, s < 0 ? fL : fR, 1); ball(.066, 1, 1, .5, s * .243, .22, .035, head, rose, 0, .01); });
  ball(.15, 1.18, .74, .62, 0, -.1, .225, head, cream, 0, .014);
  const onFace = (x, y) => new T.Vector3(x, y, HC * Math.sqrt(Math.max(0, 1 - (x * x) / (HA * HA) - (y * y) / (HB * HB))) + .034);
  [1, -1].forEach((s) => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; pts.push(onFace(u * .232, .062 + s * u * .062)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, .0125, 8), blk, 0, 0, 0, head); [0, 14].forEach((i) => add(new T.SphereGeometry(.0125, 8, 6), blk, pts[i].x, pts[i].y, pts[i].z, head)); });   // 얼굴을 가로지르는 큰 X 하나
  { const n = add(new T.SphereGeometry(.04, 20, 14), blk, 0, -.03, .322, head); n.scale.set(1.25, .82, .7); const m = new T.CatmullRomCurve3([[-.05, -.135, .312], [-.026, -.15, .318], [0, -.128, .324], [.026, -.15, .318], [.05, -.135, .312]].map((a) => new T.Vector3(...a))); add(new T.TubeGeometry(m, 20, .005, 6), blk, 0, 0, 0, head); }
  const blush = canvas(64, 64, (g) => { const l = g.createRadialGradient(32, 32, 2, 32, 32, 31); l.addColorStop(0, 'rgba(255,120,185,.85)'); l.addColorStop(1, 'rgba(255,120,185,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); });
  [-1, 1].forEach((s) => { const c = flat(add(new T.PlaneGeometry(.12, .1), new T.MeshBasicMaterial({ map: blush, transparent: true, depthWrite: false }), s * .15, -.085, .325, head)); c.rotation.y = s * .5; });
  const arm = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .17, .44, .01); bod.add(p); ball(.082, .95, 1.45, .95, s * .04, -.085, 0, p, s < 0 ? fL : fR, 1.5); ball(.05, 1, .8, .5, s * .045, -.165, .045, p, rose, 0, .008); p.rotation.z = s * .5; return p; }), leg = [-1, 1].map((s) => { const p = new T.Group(); p.position.set(s * .11, .2, .01); bod.add(p); ball(.1, 1.02, 1.05, 1.02, 0, -.075, .01, p, s < 0 ? fR : fL, .4); ball(.09, 1, .72, 1.28, 0, -.13, .045, p, s < 0 ? fR : fL, 2); return p; });
  bear.scale.setScalar(1.55); bear.position.set(-1.0, 0, 4.85); bear.rotation.y = -1;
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
  let roam = 0, rest = 0, pace = 2.1;
  function go(x, z, cb, look, quiet) { roam = quiet ? 1 : 0; rest = 0; way = path(x, z); let len = 0, q = [bear.position.x, bear.position.z]; way.forEach((w) => { len += Math.hypot(w[0] - q[0], w[1] - q[1]); q = w; }); pace = quiet ? 1.5 : Math.max(2.1, Math.min(5, len / 2.4)); then = cb || null; face = look || null; const e = way[way.length - 1]; if (e) { ring.position.set(e[0], .02, e[1]); ring.material.opacity = quiet ? 0 : .8; } else if (then) { const f = then; then = null; f(); } dirty = 2; }

  // ---- 카메라 · 손짓 ----
  const V = { yaw: -.62, pit: .62, d: 1, tx: 0, tz: .15, ty: .7, ox: 0, oy: 0 }, G = Object.assign({}, V);
  const fit = () => { const a = W() / H(), hf = Math.tan(cam.fov * Math.PI / 360); return Math.max((a < 1 ? 5.7 : 7) / hf / Math.min(a, 2) * (a < 1 ? 1.13 : 1), 6.6 / hf); };
  function size() { const w = W(), h = H(); if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = 3; }
  const home = () => { G.yaw = W() < H() ? -.5 : -.72; G.pit = .6; G.d = 1; cur = null; G.ox = G.oy = 0; G.tx = .1; G.tz = W() < H() ? .2 : .3; G.ty = W() < H() ? -.4 : .05; };
  const pins = opt.spots.map((s) => { const b = document.createElement('button'); b.className = 'rpin'; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = s.t; b.onclick = () => { opt.onPin && opt.onPin(s); pick(s); }; el.appendChild(b); return { s, b, i: b.firstChild, v: new T.Vector3(...s.at), l: 0, t: 0, dot: false }; });
  document.fonts && document.fonts.ready.then(() => pins.forEach((p) => { p.hw = 0; }));
  // 이름표: 서로 겹치면 줄기를 늘려 위로 올리고, 자리가 없으면 점으로 줄임. 고른 자리와 천호 말풍선이 먼저.
  let cur = null, bub = null, bubT = 0;
  if (!opt.still) { bub = document.createElement('p'); bub.className = 'rbub'; bub.setAttribute('aria-live', 'polite'); bub.hidden = true; el.appendChild(bub); }
  function say(t, sec) { if (!bub || !t) return; bub.textContent = t; bub.hidden = false; bub._w = bub.offsetWidth / 2; bub._h = bub.offsetHeight; bubT = sec || 3.4; }
  const LIFT = [0, 32, 64], hit = (a, b, g) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g;
  function labels(dt) {
    const w = W(), h = H(), top = w < 1000 ? 108 : 116, box = [];
    if (bub && !bub.hidden) { bubT -= dt; if (bubT <= 0) bub.hidden = true; else { tmp.set(bear.position.x, 2.02 + bod.position.y, bear.position.z).project(cam); const x = Math.max(bub._w + 6, Math.min(w - bub._w - 6, (tmp.x + 1) / 2 * w)), y = Math.max(top + bub._h + 10, (1 - tmp.y) / 2 * h); bub.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; box.push([x - bub._w, y - bub._h - 10, x + bub._w, y]); } }
    pins.slice().sort((a, b) => (b.s === cur) - (a.s === cur)).forEach((p) => {
      if (!p.hw) { p.b.classList.remove('dot'); p.dot = false; p.hw = p.b.offsetWidth / 2; }
      tmp.copy(p.v).project(cam); const x0 = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h, see = tmp.z < 1 && x0 > 8 && x0 < w - 8 && y > top + 12 && y < h; p.b.style.visibility = see ? 'visible' : 'hidden'; if (!see) return;
      const hw = p.hw - 6, x = Math.max(hw + 4, Math.min(w - hw - 4, x0)), at = (l) => [x - hw, y - 45 - l, x + hw, y - 18 - l], stem = (l) => [x - 2, y - 18 - l, x + 2, y - 6], ok = (l, g) => { const b = at(l), c = stem(l); return b[1] > top && !box.some((o) => hit(b, o, g) || hit(c, o, 0)); };
      let l = !p.dot && ok(p.t, 1) ? p.t : LIFT.find((v) => ok(v, 5)); const dot = l === undefined; if (dot !== p.dot) { p.dot = dot; p.b.classList.toggle('dot', dot); }
      if (!dot) { p.t = l; box.push(at(l), stem(l)); } p.l += (p.t - p.l) * (calm ? 1 : Math.min(1, dt * 10)); p.i.style.height = dot ? '' : (12 + p.l).toFixed(1) + 'px';
      p.b.classList.toggle('on', p.s === cur); p.b.style.transform = 'translate(-50%,' + (dot ? '-50%' : '-100%') + ') translate(' + (dot ? x0 : x).toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
  }
  function pick(s) { cur = s; focus(s); go(s.go[0], s.go[1], () => { cheer = 1; say(s.say); opt.onSpot(s); }, [s.at[0], s.at[2]]); }
  function focus(s) { const ph = W() < 760; G.tx = s.at[0] * (ph ? .95 : .8); G.tz = s.at[2] * (ph ? .92 : .7) + (ph ? 0 : .3); G.d = W() < 760 ? .5 : .6; G.ty = .95; G.pit = .42; G.yaw = s.yaw == null ? -.5 : s.yaw; }
  const pt2 = new Map(); let mv = 0, pd = 0; const cvs = R.domElement;
  cvs.addEventListener('pointerdown', (e) => { rest = 0; opt.onHand && opt.onHand(); cvs.setPointerCapture(e.pointerId); pt2.set(e.pointerId, [e.clientX, e.clientY]); if (pt2.size === 1) mv = 0; pd = 0; cvs.style.cursor = 'grabbing'; });
  cvs.addEventListener('pointermove', (e) => { const p = pt2.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pt2.set(e.pointerId, [e.clientX, e.clientY]); mv += Math.abs(dx) + Math.abs(dy);
    if (pt2.size === 1) { if (mv > 6) { G.yaw = Math.max(-1.75, Math.min(.75, G.yaw - dx * .006)); G.pit = Math.max(.14, Math.min(1.2, G.pit + dy * .005)); } } else { const a = [...pt2.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) G.d = Math.max(.34, Math.min(1.25, G.d * pd / d)); pd = d; mv = 99; } dirty = 2; });
  const upx = (e) => { const had = pt2.delete(e.pointerId); pd = 0; cvs.style.cursor = 'grab'; if (!had || mv > 8 || pt2.size || e.type !== 'pointerup') return; const r = cvs.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const t = new T.Vector3(); if (ray.ray.distanceToPoint(new T.Vector3(bear.position.x, .95, bear.position.z)) < .62) { cheer = 1; say(POKE[poke++ % POKE.length]); dirty = 2; return; } if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), t) && Math.abs(t.x) < RX + .6 && Math.abs(t.z) < RZ + .6) { opt.onWalk && opt.onWalk(); cur = null; go(t.x, t.z); } };
  cvs.addEventListener('pointerup', upx); cvs.addEventListener('pointercancel', upx);
  cvs.addEventListener('wheel', (e) => { e.preventDefault(); G.d = Math.max(.34, Math.min(1.25, G.d * Math.exp(e.deltaY * .001))); dirty = 2; }, { passive: false });

  const POKE = ['헤헤, 간지러워요', '저는 천호예요', '바닥을 누르면 거기로 갈게요', '오늘은 어떤 옷 보러 왔어요?']; let poke = 0;
  let dirty = 3, on = true, last = 0, step = 0, cheer = 0, idle = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tmp = new T.Vector3();
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const raw = (t - last) / 1000 || .016, dt = Math.min(.05, raw), wdt = Math.min(.25, raw); last = t; idle += dt;
    let walk = 0; if (!way.length && !calm && !opt.still && !cur && !pt2.size && (rest += dt) > 7) go((Math.random() * 2 - 1) * (RX - .8), (Math.random() * 2 - 1) * (RZ - .8), null, null, true);
    if (way.length) { const w = way[0], dx = w[0] - bear.position.x, dz = w[1] - bear.position.z, d = Math.hypot(dx, dz), v = pace * wdt; walk = 1; let a = Math.atan2(dx, dz) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 12); if (d <= v) { bear.position.x = w[0]; bear.position.z = w[1]; way.shift(); if (!way.length) { ring.material.opacity = 0; const f = then; then = null; if (f) f(); } } else { bear.position.x += dx / d * v; bear.position.z += dz / d * v; } }
    else if (face) { let a = Math.atan2(face[0] - bear.position.x, face[1] - bear.position.z) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 7); if (Math.abs(a) < .02) face = null; }
    if (walk && !roam && !cur && V.d < 1.01 && W() < H()) { G.tx = bear.position.x * .75; G.tz = bear.position.z * .6; }
    step += dt * 11 * walk * Math.min(1.6, pace / 2.1); const sw = Math.sin(step) * walk; leg[0].rotation.x = sw * .65; leg[1].rotation.x = -sw * .65; arm[0].rotation.x = -sw * .7; arm[1].rotation.x = sw * .7; bod.position.y = Math.abs(sw) * .035 + (cheer > 0 ? Math.abs(Math.sin(cheer * 9)) * .16 * cheer : 0); bod.rotation.z = sw * .05; if (cheer > 0) { cheer = Math.max(0, cheer - dt); arm[0].rotation.z = -.35 - cheer * 1.9; arm[1].rotation.z = .35 + cheer * 1.9; } head.rotation.z = calm ? 0 : Math.sin(idle * 1.6) * .045; head.rotation.y = calm ? 0 : Math.sin(idle * .7) * .16 * (1 - walk);
    let mvd = 0; for (const k in V) { const d = G[k] - V[k]; V[k] += d * (calm ? 1 : Math.min(1, dt * 6)); mvd += Math.abs(d); }
    if (calm && !walk && mvd < .001 && dirty <= 0 && !cheer) return; dirty--;
    const D = fit() * V.d; cam.position.set(V.tx + Math.sin(V.yaw) * Math.cos(V.pit) * D, V.ty + Math.sin(V.pit) * D, V.tz + Math.cos(V.yaw) * Math.cos(V.pit) * D); cam.lookAt(V.tx, V.ty, V.tz); if (Math.abs(V.ox) + Math.abs(V.oy) > .5) cam.setViewOffset(W(), H(), V.ox, V.oy, W(), H()); else if (cam.view && cam.view.enabled) cam.clearViewOffset(); R.render(S, cam);
    labels(dt);
  }
  setTimeout(() => say('어서 오세요!', 4), 900);
  size(); const ro = new ResizeObserver(size); ro.observe(el); requestAnimationFrame(frame);
  return { home, shift(x, y) { G.ox = x; G.oy = y; dirty = 2; }, pick: (id) => { const s = opt.spots.find((x) => x.id === id); if (s) pick(s); }, stop() { on = false; ro.disconnect(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); R.forceContextLoss(); el.innerHTML = ''; }, _: { G, V, bear, cam } };
}
