// 작은 천호점(#/room): 매장 사진을 보고 만든 3D 미니 매장. index.html의 renderRoom()이 불러서 open()을 부름
// v197 배치: 26년 12월 매장 사진 10장을 맞춰 다시 잡음. 단위 1 = 약 1m, +z = 앞 통로(올리브영·아이스토어 쪽), -x = 폴햄 쪽, +x = 나무 벽 쪽
// 뒷벽 = 왼쪽 세 칸(골판·모자 선반·골판) + 가운데 벽돌 기둥(앞면 그래피티, 양옆 거울) + 오른쪽 세 칸(니트 벽). 기둥 앞에 카운터. 치수는 눈대중
import * as T from './three.min.js';

const C = (h) => new T.Color(h);
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
function rep(t, x, y) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; }

// ---- 무늬 ----
const texTerrazzo = () => rep(canvas(512, 512, (g, w, h) => {
  const r = rnd(7); g.fillStyle = '#97928f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 620; i++) { const x = r() * w, y = r() * h, s = 2 + r() * r() * 17, n = 5 + (r() * 3 | 0), a0 = r() * 6; g.fillStyle = ['#dcd8d3', '#c4c0bc', '#77747a', '#aaa5a1', '#ece8e3'][r() * 5 | 0]; g.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283, d = s * (.6 + r() * .5); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.fill(); }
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
const texTile = () => rep(canvas(128, 128, (g) => { g.fillStyle = '#8f8e8d'; g.fillRect(0, 0, 128, 128); const r = rnd(5); for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(r() * 128, r() * 128, 2.5, 2.5); } g.strokeStyle = '#6f6e6d'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128); }), 1, 1);

// ---- 옷·마네킹 모양: wear.bin(거리함수로 빚은 옷의 겉면. 점 위치 int16/8192, 법선 int8, 그늘 uint8, 면 uint16) ----
const WI = {"crew":[0,1811,10944],"hood":[40000,2080,12504],"jack":[85808,2011,12132],"puff":[130184,2321,13872],"knit":[181140,1846,11160],"pant":[221920,1747,10476],"jean":[260344,1817,10896],"w_hood":[300308,2984,18000],"w_crew":[366148,2798,16932],"w_jack":[427992,3100,18864],"w_puff":[496720,3598,21696],"w_wide":[576092,2675,16068],"w_jean":[634980,2542,15240],"w_hat":[690880,1304,7824],"w_shoe":[719568,1604,9600],"w_body":[754808,1669,9996]};
const WB = await fetch(new URL('./wear.bin?v=1', import.meta.url)).then((r) => { if (!r.ok) throw new Error('wear'); return r.arrayBuffer(); });
function wear(k, sx = 1, sy = sx, sz = sx, dy = 0) {
  const [o, n, t] = WI[k], p = new Int16Array(WB, o, n * 3), b = new Int8Array(WB.slice(o + n * 6, o + n * 10)), a = new Uint8Array(b.buffer), P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = p[i * 3] / 8192, y = p[i * 3 + 1] / 8192, z = p[i * 3 + 2] / 8192, g = Math.pow(a[i * 4 + 3] / 255, .8); P.set([x * sx, (y + dy) * sy, z * sz], i * 3); const m = new T.Vector3(b[i * 4] / sx, b[i * 4 + 1] / sy, b[i * 4 + 2] / sz).normalize(); N.set([m.x, m.y, m.z], i * 3); Q.set([g, g, g], i * 3); U.set([x + .5, -y], i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(Q, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(WB.slice(o + n * 10, o + n * 10 + t * 2)), 1)); return g;
}
// 천호 몸: bear.bin(캐릭터 시트에서 잰 치수로 빚은 겉면, 키 = 1, 점 int16/16384 · 법선 int8 · 면 uint16), 무늬: bear.webp(시트의 앞 · 왼쪽 옆 · 뒤 모습)
const BI = {"head": [0, 5824, 34932], "body": [128104, 4072, 24420], "armL": [217664, 828, 4956], "armR": [235856, 836, 5004], "legL": [254224, 1550, 9288], "legR": [288300, 1524, 9132]};
const BB = await fetch(new URL('./bear.bin?v=197', import.meta.url)).then((r) => { if (!r.ok) throw new Error('bear'); return r.arrayBuffer(); });
const BX = [[[-0.1922, 0.8005, 0.1139], [-0.1598, 0.791, 0.1424], [-0.1273, 0.7814, 0.1629], [-0.0949, 0.7719, 0.1776], [-0.0624, 0.7624, 0.1884], [-0.03, 0.7528, 0.1954], [0.0024, 0.7433, 0.1994], [0.0349, 0.7338, 0.2006], [0.0673, 0.7242, 0.1984], [0.0998, 0.7147, 0.1911], [0.1322, 0.7052, 0.1779], [0.1646, 0.6957, 0.1596], [0.1971, 0.6861, 0.1341]], [[0.1922, 0.7993, 0.1141], [0.16, 0.7899, 0.1426], [0.1277, 0.7806, 0.1629], [0.0955, 0.7713, 0.1776], [0.0633, 0.762, 0.1884], [0.031, 0.7526, 0.1951], [-0.0012, 0.7433, 0.1994], [-0.0335, 0.734, 0.2009], [-0.0657, 0.7247, 0.1986], [-0.0979, 0.7153, 0.1916], [-0.1302, 0.706, 0.1789], [-0.1624, 0.6967, 0.1611], [-0.1946, 0.6873, 0.1364]]];
function bearPart(k, px, py) {   // 점 자리는 관절(px, py) 기준, aR = 시트에 맞춘 원래 자리
  const [o, n, t] = BI[k], p = new Int16Array(BB, o, n * 3), b = new Int8Array(BB, o + n * 6, n * 4), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), N = new Float32Array(n * 3);
  const c = k === 'body' ? 0 : k === 'armL' ? -.21 : k === 'armR' ? .21 : k === 'legL' ? -.117 : .117, sk = k === 'head' ? 1 : .91;   // 몸통·팔다리는 그림 가장자리의 밝은 테두리를 피해 조금 안쪽 색을 씀
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const v = p[i * 3 + a] / 16384; Q[i * 3 + a] = a === 1 || k === 'head' ? v : a ? v * sk : c + (v - c) * sk; P[i * 3 + a] = v - (a ? a === 1 ? py : 0 : px); N[i * 3 + a] = b[i * 4 + a] / 127; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aR', new T.BufferAttribute(Q, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(BB.slice(o + n * 10, o + n * 10 + t * 2)), 1)); return g;
}
const TOPS = ['crew', 'hood', 'knit', 'jack', 'puff', 'crew'], PANTS = ['pant', 'jean'];

// 재질 준비(셰이더)를 화면을 멈추지 않고 뒤에서 끝낸 다음 첫 장면을 그림. 최대 8초, 안 되면 그냥 시작
export function warm(R, S, cam, alive, go) {
  R.debug.checkShaderErrors = false; try { R.compile(S, cam); } catch (e) { return go(); }
  const t0 = performance.now(), wait = () => { if (!alive()) return; let ok = true; try { ok = R.info.programs.every((p) => p.isReady()); } catch (e) {} if (ok || performance.now() - t0 > 8000) go(); else setTimeout(wait, 16); }; wait();
}
export function open(el, opt) {
  const W = () => el.clientWidth, H = () => el.clientHeight;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.still });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 120), ray = new T.Raycaster();
  S.add(new T.HemisphereLight('#ffffff', '#b3a9c9', 1.9));
  const sun = new T.DirectionalLight('#fff3e2', 2.3); sun.position.set(-5, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9.6, right: 9.6, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; S.add(sun);
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .85 }, o));
  const steel = std({ color: '#c3c7cc', roughness: .32, metalness: .55 }), dark = std({ color: '#1d1e21', roughness: .7 }), conc = std({ color: '#9d9b98' }), white = std({ color: '#f3f2f0', roughness: .5 });
  const blueL = new T.MeshBasicMaterial({ color: '#2440ff', toneMapped: false }), redL = new T.MeshBasicMaterial({ color: '#ff2230', toneMapped: false });
  const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const flat = (o) => { o.castShadow = o.receiveShadow = false; return o; };
  let dirty = 3;
  const solid = [];   // 천호가 못 지나가는 자리 [x0,z0,x1,z1]
  const block = (x, z, w, d) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);

  // ---- 바닥과 벽 ----
  const RX = 7, RZ = 3.9, AP = 1.3;   // AP: 둘레 백화점 통로 타일 한 줄(천호가 걸어 다님)
  { const tl = texTile(); tl.repeat.set((RX + AP) * 2 / 1.273, (RZ + AP) * 2 / 1.3); tl.offset.set(-.021, 0); box((RX + AP) * 2, .3, (RZ + AP) * 2, [conc, conc, std({ map: tl, roughness: .6 }), conc, conc, conc], 0, -.19, 0); }   // 둘레는 백화점 통로의 회색 타일
  { const te = texTerrazzo(); te.repeat.set(9, 5); box(RX * 2, .04, RZ * 2, [conc, conc, std({ map: te, roughness: .55 }), conc, conc, conc], 0, -.02, 0); }
  flat(add(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .16 }), 0, -.35, 0)).rotation.x = -Math.PI / 2; S.children[S.children.length - 1].receiveShadow = true;
  const glow = canvas(128, 128, (g) => { g.shadowColor = 'rgba(46,84,255,.62)'; g.shadowBlur = 26; g.shadowOffsetX = 400; g.fillStyle = '#000'; for (let i = 0; i < 2; i++) g.fillRect(-400 + 30, 30, 68, 68); });
  const glowR = canvas(128, 128, (g) => { g.shadowColor = 'rgba(255,60,80,.5)'; g.shadowBlur = 26; g.shadowOffsetX = 400; g.fillStyle = '#000'; for (let i = 0; i < 2; i++) g.fillRect(-400 + 30, 30, 68, 68); });
  const under = (x, z, w, d, t = glow) => { const m = flat(add(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), x, .012, z)); m.rotation.x = -Math.PI / 2; return m; };
  // 뒷벽 여섯 칸: [가운데 x, 너비, 골판?]. 골판 칸은 왼쪽 파랑·오른쪽 빨강 LED, 가운데 칸은 콘크리트
  const BZ = -RZ + .14, BAY = [[-5.89, 2, 1], [-4.19, 1.4, 0], [-2.49, 2, 1], [2.49, 2, 1], [4.19, 1.4, 0], [5.89, 2, 1]], WT = 2.46;
  const rib = std({ map: texRib(), roughness: .35, metalness: .35 });
  [-4.19, 4.19].forEach((x) => { box(5.42, WT, .16, conc, x, WT / 2, BZ); box(5.42, .1, .26, steel, x, WT + .02, BZ + .03); block(x, BZ + .35, 5.4, 1.0); });
  BAY.forEach(([x, w, metal], i) => {
    const L = x - w / 2, Q = x + w / 2; [L + .04, Q - .04].forEach((u) => { box(.06, WT, .06, steel, u, WT / 2, BZ + .42); box(.05, .06, .36, steel, u, 2.24, BZ + .24); });
    if (metal) { box(w - .1, WT - .1, .05, rib, x, WT / 2, BZ + .1); flat(box(.045, 2.0, .04, blueL, L + .12, 1.38, BZ + .15)); flat(box(.045, 2.0, .04, redL, Q - .12, 1.38, BZ + .15)); under(L + .35, BZ + .85, 1.1, 1.2).material.opacity = .8; under(Q - .35, BZ + .85, 1.0, 1.1, glowR).material.opacity = .55; }
    if (i === 1) return;
    box(w - .06, .055, .05, steel, x, 2.24, BZ + .42); const bar = add(new T.CylinderGeometry(.018, .018, w - .1, 8), steel, x, 2.17, BZ + .4); bar.rotation.z = Math.PI / 2;
    box(w - .14, .5, .5, conc, x, .27, BZ + .36); box(w - .1, .045, .55, std({ color: '#8d8c8d' }), x, .54, BZ + .37); const n = metal ? 3 : 2, cw = (w - .14) / n; for (let k = 1; k < n; k++) box(.012, .46, .01, dark, x - (w - .14) / 2 + cw * k, .27, BZ + .614); if (i !== 4) [.2, .26, .32].forEach((y) => box(cw * .6, .02, .01, dark, x - (w - .14) / 2 + cw / 2, y, BZ + .614));
  });
  // 가운데 기둥: 벽돌 기둥은 왼쪽 절반만 천장까지, 앞은 그래피티 철망, 양옆은 콘크리트 + 거울
  const GF = -2.52, PW = 1.47; box(PW * 2, 2.5, GF + RZ - .08, conc, 0, 1.25, (GF - RZ) / 2 + .02); block(0, (GF - RZ) / 2, PW * 2 + .1, GF + RZ + .1);
  box(1.5, 1.35, 1.1, std({ map: texBrick() }), -.66, 3.17, GF - .73); box(1.55, .05, 1.15, std({ color: '#6f6c6a' }), -.66, 3.86, GF - .73); box(.03, 1.3, .03, dark, -.1, 3.17, GF - .17);
  const mirT = canvas(128, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, w, h); [[0, '#e9eef3'], [.35, '#aab6c3'], [.42, '#eef3f7'], [.5, '#b9c4cf'], [1, '#8794a2']].forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); }), mirM = new T.MeshBasicMaterial({ map: mirT });
  [-1, 1].forEach((k) => { const m = flat(add(new T.PlaneGeometry(.92, 2.34), mirM, k * (PW + .012), 1.21, GF - .6)); m.rotation.y = k * Math.PI / 2; box(.05, 2.5, .09, steel, k * PW, 1.25, GF - .08); box(.03, .05, .96, steel, k * PW, 2.41, GF - .6); });
  const gw = new T.TextureLoader().load('assets/store/g3d.webp', () => { dirty = 3; }); gw.colorSpace = T.SRGBColorSpace; gw.anisotropy = 8;
  box(PW * 2 + .06, 2.6, .1, steel, 0, 1.3, GF - .02); flat(add(new T.PlaneGeometry(PW * 2 - .06, 2.21), new T.MeshBasicMaterial({ map: gw, color: '#f0f0f0' }), 0, 1.44, GF + .035)); box(PW * 2, .28, .02, steel, 0, .18, GF + .04);

  // ---- 옷 ----
  const GM = {}; TOPS.forEach((k) => { GM[k] = GM[k] || wear(k, .74, .74, .32, .12); }); PANTS.forEach((k) => { GM[k] = wear(k, .74, .74, .42, .04); });
  const hook = new T.TorusGeometry(.045, .008, 5, 10, 4.4), hanger = new T.BoxGeometry(.44, .035, .03);
  const plain = new T.MeshStandardMaterial({ roughness: .92, vertexColors: true }), pats = { gs: [texStripe('#a6d64a', '#3b4aa0')], ps: [texStripe('#e277b4', '#6c5cb4')], bp: [texPlaid('#1f6fd0', '#0d1430')], rp: [texPlaid('#a8433c', '#1c1a1e')], np: [texPlaid('#8a7fa0', '#2b2a38')], yp: [texPlaid('#e3b52c', '#1b1a18')] };
  Object.keys(pats).forEach((k) => { pats[k] = std({ map: rep(pats[k][0], 1, 1), roughness: .92, vertexColors: true }); });
  const inst = {}, rk = rnd(41), hooks = [], hangs = [], q = new T.Quaternion(), e3 = new T.Euler(), one = new T.Vector3(1, 1, 1);
  const place = (kind, col, x, y, z, ry, sc = 1) => {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), q.setFromEuler(e3.set(0, ry, 0)).clone(), new T.Vector3(sc, sc, sc));
    const L = kind === 'top' ? TOPS : kind === 'pants' ? PANTS : [kind], k = pats[col] ? (col[1] === 'p' ? 'jack' : 'knit') : L[rk() * L.length | 0]; if (pats[col]) { const o = add(GM[k], pats[col]); o.applyMatrix4(m); } else (inst[k] = inst[k] || []).push([m, col]);
    const up = new T.Matrix4().makeTranslation(0, .1, 0); hooks.push(m.clone().multiply(up)); hangs.push(m.clone().multiply(new T.Matrix4().makeTranslation(0, .03, 0))); return [k, m];
  };
  const rr = rnd(99);
  const racks = []; function rack(x, z, len, ry, list, h = 1.55, bl = 0) { racks.push({ x, z, len, ry, h });   // bl: 파란 아크릴 받침이 있는 행거   // 행거 하나: list = ['t#색' | 'p#색' | 't:무늬']
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
    const rail = add(new T.CylinderGeometry(.022, .022, len, 10), steel, 0, h, 0, g); rail.rotation.z = Math.PI / 2;
    [-1, 1].forEach((s) => { box(.05, h + .06, .05, steel, s * (len / 2 - .06), (h + .06) / 2, 0, g); box(.05, .05, .72, steel, s * (len / 2 - .06), .03, 0, g); }); if (bl) box(len - .1, .03, .5, new T.MeshStandardMaterial({ color: '#1f3fc4', transparent: true, opacity: .75, roughness: .15 }), 0, .1, 0, g);
    const n = list.length, c = Math.cos(ry), s = Math.sin(ry);
    let end; list.forEach((it, i) => { const u = (i - (n - 1) / 2) * ((len - .3) / Math.max(1, n - 1)), last = i === n - 1; end = place(it[0] === 'p' ? 'pants' : 'top', it[1] === ':' ? it.slice(2) : it.slice(1), x + u * c, h - .13, z - u * s, ry + Math.PI / 2 + (rr() - .5) * .16 - (last ? .35 : 0), .97 + rr() * .06); });
    const w = Math.abs(c) * len + Math.abs(s) * .9, d = Math.abs(s) * len + Math.abs(c) * .9; if (opt.raw) [-1, 1].forEach((k) => block(x + k * c * (len / 2 - .06), z - k * s * (len / 2 - .06), .1, .1)); else block(x, z, w, d); if (bl) under(x, z, w + .5, d + .5).material.opacity = .4; return end;
  }
  const NS = -Math.PI / 2;   // 앞뒤로 길게: 목록 끝 = 앞 통로 쪽(정면으로 보이는 옷)
  // 앞줄: 왼쪽 무대 옆 하나, 두 개씩 세 묶음, 오른쪽 무대 위 하나
  rack(-5.5, 2.4, 1.9, NS, ['t:rp', 't:np', 't:rp', 't#7e7f83', 't#d9d8d4', 't#f1efe9', 't#1d1e21', 't#b4152b', 't#efece5', 't#d99a1c']);
  under(-5.5, 2.4, 1.5, 2.5).material.opacity = .95;
  const P1 = 2.45, PL = 1.85;
  rack(-3.75, P1, PL, NS, ['p#1b1c20', 'p#3a2a22', 'p#efede8', 'p#1b1c20', 'p#26272b', 'p#1e2a4c', 'p#1b1c20', 'p#101114', 'p#b9b8ae']); const E1 = rack(-3.13, P1, PL, NS, ['t#17181a', 't#cdb99c', 't#8e8a84', 't#f1efe9', 't#c8102e', 't#f4f2ee', 't#5a3a2c', 't#2a2b2f', 't#7f8aa8']);
  rack(-.85, P1, PL, NS, ['p#1b1c20', 'p#24272e', 'p#17181a', 'p#3a4a63', 'p#1b1c20', 'p#24272e', 'p#4c5a70', 'p#2f3d52', 'p#5d6f88'], 1.55, 1); const E2 = rack(-.23, P1, PL, NS, ['t#1e2a4c', 't#17181a', 't#cfd0d2', 't#f4f2ee', 't#ef8a94', 't#f4f2ee', 't#c5c6c8', 't#f0efec', 't#b1b2b5'], 1.55, 1);
  const E3 = rack(2.0, P1, PL, NS, ['t#12805a', 't#2b7fe0', 't#c8102e', 't#6d6e72', 't#f4f2ee', 't#5a5b60', 't#17181a', 't#f4f2ee', 't#5a2f20']); rack(2.62, P1, PL, NS, ['p#1b1c20', 'p#f0cf27', 'p#efede8', 'p#1b1c20', 'p#d8d6cf', 'p#2a2b2f', 'p#1b1c20', 'p#a9aaae', 'p#85868a']);
  // 왼쪽 안: 아우터 두 줄(옆으로 길게) + 콘크리트 큐브
  rack(-5.2, -1.16, 1.9, 0, ['t#17181a', 't#8a7f78', 't#1f2023', 't#c9cacc', 't#17181a', 't#2a2b2f', 't#6b3f22', 't#17181a', 't#3a3b40', 't#3d3f44'], 1.55, 1); rack(-5.2, -.54, 1.9, 0, ['t#a9aaac', 't#17181a', 't#f0efec', 't#b4152b', 't#c9cacc', 't#17181a', 't#1c2748', 't#4a2c1e', 't#d61f4a', 't#5a6c94'], 1.55, 1);
  [[-.205, -.205], [.205, -.205], [-.205, .205], [.205, .205]].forEach(([a, b]) => box(.4, .44, .4, conc, -3.72 + a, .22, -.85 + b)); block(-3.72, -.85, .8, .8);
  // 오른쪽 안: 니트 벽 앞 색깔 행거 네 개(두 줄 × 두 개, 옆으로 나란히) + 회색 벤치. 왼쪽 두 개는 끝 옷이 기둥 쪽을 봄
  const RL = 1.45, CA = 4.6, CB = 6.09;
  rack(CA, -1.16, RL, Math.PI, ['p#8e8f93', 'p#17181a', 'p#e9e7e2', 'p#2a2b2f', 't#b9babd', 't#4a8fd6', 't#12915a', 't#e9e7e2', 't#c5c2bb', 't#17181a']);
  const E4 = rack(CB, -1.16, RL, 0, ['t#17181a', 't#1f2023', 't#b9babd', 't#efe6d6', 't#17181a', 't#3a3038', 't#4a4b52', 't#c8102e', 't#efe4d2', 't#ecd94a', 't#118a7c', 't#dcdcda']);
  const E7 = rack(CA, -.54, RL, Math.PI, ['t#1b8fd6', 'p#2b86d6', 't:bp', 'p#118a4c', 't:gs', 't#e6e23c', 't:yp', 't#f2661f', 'p#c8102e', 't#dc1840', 't#ef5f8a', 't:ps', 't#463a94']);
  rack(CB, -.54, RL, 0, ['t#4a2c2a', 't#17181a', 't#b9babd', 't#e4e1da', 't#2c2f5e', 'p#17181a', 'p#5a3a34', 'p#efede8', 'p#1e2a4c', 'p#26272b', 'p#b1b2b5', 'p#dad8d2', 'p#4b4a44', 'p#efefed', 'p#17181c']);
  box(.55, .44, 1.05, std({ color: '#55565b', roughness: .6 }), 3.4, .22, -.85); block(3.4, -.85, .55, 1.05);
  let E6; // 벽에 건 옷: [칸, [색(*=앞을 보고 걸음, p=바지)]]
  [[0, ['#17181a*', '#b4682a', '#4a4b4f', '#17181a', '#3b3c38', '#5d6058']], [2, ['#5d6a78*', '#17181a', '#26272b', '#4a4b4f', '#b9c4d6', '#17181a', '#1f2226']], [3, ['#0d7a45*', '#7fa6d8', '#c8102e', '#2a2b2f', '#e9e7e2', '#b98a54', '#17181b']], [4, ['#a9aaae*', '#2b7fe0', '#c4c5c7', '#17181b']], [5, ['#f0cf27', '#b98a54*', '#9dbdea', '#8e8f93', '#164a38', '#1e2a55', '#e2365f*']]].forEach(([i, L]) => { const [cx0, w0] = BAY[i], W0 = L.reduce((a, c) => a + (c[7] ? .5 : .17), 0), k = (w0 - .3) / W0; let x = cx0 - w0 / 2 + .16; L.forEach((c, n) => { const w = (c[7] ? .5 : .17) * k, e = place(i < 3 ? (n === 0 ? 'jack' : ['jack', 'hood'][n & 1]) : i === 4 && !n ? 'hood' : ['knit', 'crew'][n & 1], c.slice(0, 7), x + w / 2, 2.05, BZ + (c[7] ? .52 : .4), c[7] ? .08 : Math.PI / 2 - .12, 1.04); if (i === 5 && n === 6) E6 = e; x += w; }); });
  // 그래피티 벽: 빨간 후드 · 모자 둘 · 가방
  const cap3 = (c, x, y, z, ry = 0) => { const g = new T.Group(), m = std({ color: c, roughness: 1 }); g.position.set(x, y, z); g.rotation.set(-.9, ry, 0, 'YXZ'); S.add(g); add(new T.SphereGeometry(.125, 18, 10, 0, 6.283, 0, 1.57), m, 0, 0, 0, g); add(new T.CylinderGeometry(.105, .105, .015, 18), m, 0, .01, .12, g); };
  const E5 = place('hood', '#d3163c', -.98, 2.28, GF + .14, 0, 1.12); cap3('#a5172b', 1.12, 1.98, GF + .1, .5); cap3('#17181a', 1.3, 1.82, GF + .1, .7);
  const bag3 = (c, x, y, z, ry, k = 1) => { const g = new T.Group(), m = std({ color: c, roughness: .45 }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); S.add(g); const b = add(new T.CylinderGeometry(.3, .25, .4, 4, 1), m, 0, 0, 0, g); b.rotation.y = Math.PI / 4; b.scale.set(1, 1, .5); const t = add(new T.TorusGeometry(.1, .013, 6, 18, Math.PI), m, 0, .19, .03, g); t.scale.y = 1.7; };
  bag3('#5b1622', .82, 1.22, GF + .16, .1);

  // ---- 진열대와 마네킹 ----
  const tread = texTread(), top2 = std({ map: tread, roughness: .4, metalness: .45 });
  function stage(x, z, w, d) { box(w, .16, d, [steel, steel, top2, steel, steel, steel], x, .2, z); flat(box(w - .3, .12, d - .3, blueL, x, .07, z)); under(x, z, w + 1.7, d + 1.6); block(x, z, w + .1, d + .1); }
  const WM = {}, wm = (k) => WM[k] || (WM[k] = wear(k));
  function decal(p, w, h, y, tex, back, G = wm(p.userData.top)) {   // 그림을 옷 겉면 그대로에 입힘: 앞(뒤)을 보는 면만 골라 같은 모양 위에 얹음
    const P = G.attributes.position, N = G.attributes.normal, I = G.index.array, s = back ? -1 : 1, J = [], U = new Float32Array(P.count * 2), c = tex.image.getContext('2d'); c.clearRect(0, 0, tex.image.width, 2); c.clearRect(0, tex.image.height - 2, tex.image.width, 2); c.clearRect(0, 0, 2, tex.image.height); c.clearRect(tex.image.width - 2, 0, 2, tex.image.height);
    for (let i = 0; i < P.count; i++) { U[i * 2] = s * P.getX(i) / w + .5; U[i * 2 + 1] = (P.getY(i) - y) / h + .5; }
    for (let i = 0; i < I.length; i += 3) if ([0, 1, 2].every((k) => N.getZ(I[i + k]) * s > .12 && Math.abs(P.getX(I[i + k])) < .22) && [0, 1, 2].some((k) => { const u = U[I[i + k] * 2], v = U[I[i + k] * 2 + 1]; return u > -.1 && u < 1.1 && v > -.1 && v < 1.1; })) J.push(I[i], I[i + 1], I[i + 2]);
    const g = new T.BufferGeometry(); ['position', 'normal', 'color'].forEach((k) => g.setAttribute(k, G.attributes[k])); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(J); const m = std({ map: tex, transparent: true, vertexColors: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); return flat(add(g, m, 0, 0, 0, p));
  }
  function mannequin(x, z, ry, o) {
    const g = new T.Group(); g.position.set(x, o.y == null ? .28 : o.y, z); g.rotation.y = ry; S.add(g); if (o.torso) block(x, z, .55, .5); g.userData.top = 'w_' + o.t; const c = (col, r = .95) => std({ color: col, roughness: r, vertexColors: true });
    if (o.torso) { if (!WM.tor) { const b = wm('w_body'), t = b.clone(), I = b.index.array, P = b.attributes.position, J = []; for (let i = 0; i < I.length; i += 3) if (P.getY(I[i]) < 1.55) J.push(I[i], I[i + 1], I[i + 2]); t.setIndex(J); WM.tor = t; } add(WM.tor, c('#e9dfce', .8), 0, 0, 0, g); add(new T.CylinderGeometry(.062, .068, .13, 20), std({ color: '#e9dfce' }), 0, 1.57, 0, g); add(new T.CylinderGeometry(.068, .068, .035, 20), dark, 0, 1.545, 0, g); if (o.fur) { const f = add(new T.TorusGeometry(.115, .05, 10, 24), std({ color: o.fur, roughness: 1 }), 0, 1.49, .01, g); f.rotation.x = Math.PI / 2 - .25; } } else add(wm('w_body'), c('#f3f3f1', .5), 0, 0, 0, g); add(wm('w_shoe'), c(o.shoe || '#e9e8e4', .8), 0, 0, 0, g); add(wm('w_' + (o.p || 'wide')), c(o.pants), 0, 0, 0, g); { const m = c(o.top, o.shiny ? .5 : .95); if (o.tex) m.map = rep(o.tex, 1, 14); add(wm('w_' + o.t), m, 0, 0, 0, g); }
    if (o.hat) { const h = c(o.hat, 1); add(wm('w_hat'), h, 0, 0, 0, g); if (o.ear) [-1, 1].forEach((s) => { const e = add(new T.ConeGeometry(.04, .075, 12), std({ color: o.hat, roughness: 1 }), s * .062, 1.905, .005, g); e.rotation.z = -s * .45; }); if (o.cap) { const v = add(new T.CylinderGeometry(.088, .088, .012, 20), std({ color: o.hat, roughness: 1 }), 0, 1.752, o.cap * .1, g); v.scale.z = 1.05; } }
    return g;
  }
  const bearFace = (bg, line) => canvas(256, 256, (g) => { if (bg) { const l = g.createRadialGradient(128, 135, 60, 128, 135, 124); l.addColorStop(0, 'rgba(255,225,225,1)'); l.addColorStop(.62, 'rgba(255,215,215,.75)'); l.addColorStop(1, 'rgba(255,200,200,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); g.fillStyle = bg; [[82, 76, 30], [174, 76, 30]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(128, 138, 76, 66, 0, 0, 7); g.fill(); } g.strokeStyle = g.fillStyle = line; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 104); g.lineTo(190, 156); g.moveTo(190, 104); g.lineTo(66, 156); g.stroke(); g.beginPath(); g.ellipse(128, 172, 11, 9, 0, 0, 7); g.fill(); });
  const openKnit = canvas(256, 256, (g) => { g.fillStyle = '#c9cacc'; g.beginPath(); g.moveTo(70, 0); g.lineTo(186, 0); g.lineTo(206, 256); g.lineTo(50, 256); g.fill(); g.fillStyle = '#16171a'; g.beginPath(); g.ellipse(128, 128, 58, 74, 0, 0, 7); g.fill(); g.fillStyle = '#2f7df0'; g.font = '900 52px sans-serif'; g.textAlign = 'center'; g.save(); g.translate(128, 118); g.rotate(-.08); g.fillText('JUMB', 0, 0); g.fillText('DIST', 0, 50); g.restore(); });
  const flower = canvas(256, 256, (g) => { g.fillStyle = '#17181a'; for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; g.beginPath(); g.ellipse(128 + Math.cos(a) * 46, 112 + Math.sin(a) * 46, 40, 27, a, 0, 7); g.fill(); } g.strokeStyle = '#d8d9dc'; g.lineWidth = 7; g.beginPath(); g.moveTo(54, 78); g.lineTo(204, 146); g.moveTo(202, 78); g.lineTo(54, 146); g.stroke(); });
  const inner = canvas(64, 64, (g) => { g.fillStyle = '#1b1c1f'; g.fillRect(8, 0, 48, 64); });
  // 맨 앞에 보이는 옷의 프린트
  { const pr = (e, w, h, y, draw, back) => { if (!e) return; const g = new T.Group(); g.applyMatrix4(e[1]); S.add(g); decal(g, w, h, y, canvas(256, 256, draw), back, GM[e[0]]); }, tx = (g, t, x, y, z, c, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.font = '900 ' + z + 'px Arial, sans-serif'; g.textAlign = 'center'; g.fillText(t, 0, 0); g.restore(); };
    const X = (g, x, y, r, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r, y - r * .42); g.lineTo(x + r, y + r * .42); g.moveTo(x + r, y - r * .42); g.lineTo(x - r, y + r * .42); g.stroke(); };
    const patch = (g, c, x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); };
    pr(E1, .3, .3, -.3, (g) => { tx(g, 'Quit Break', 88, 52, 34, '#f4f4f4', -.1); patch(g, '#d2333f', 186, 74, 112, 48, .06); patch(g, '#4fb79a', 76, 112, 116, 50, -.06); patch(g, '#efd51f', 168, 206, 124, 46, -.05); tx(g, 'FOREVER', 186, 82, 22, '#5a1118', .06); tx(g, 'NEW AREA', 76, 120, 20, '#0e3d30', -.06); tx(g, 'Double.D', 168, 215, 26, '#1b1b1d', -.05); g.fillStyle = '#f4f4f4'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(132 + (i % 4) * 28, 128 + (i / 4 | 0) * 20, 5, 0, 7); g.fill(); } });
    pr(E2, .09, .09, -.18, (g) => { g.fillStyle = '#1f1f22'; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fill(); g.fillStyle = '#e9d23a'; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill(); X(g, 128, 128, 90, '#d2333f', 26); });
    pr(E3, .1, .1, -.18, (g) => { g.fillStyle = '#e8b7a0'; g.beginPath(); g.arc(128, 96, 62, 0, 7); g.fill(); X(g, 128, 96, 50, '#3a1a12', 14); tx(g, 'DBJD', 128, 226, 74, '#f3e6dc'); });
    pr(E4, .34, .34, -.3, (g) => { patch(g, '#2f62c8', 96, 66, 160, 84, -.08); tx(g, 'STAY', 96, 84, 58, '#fff', -.08); patch(g, '#2f62c8', 118, 142, 178, 40, .02); patch(g, '#f1efe9', 118, 170, 196, 16, 0); g.fillStyle = '#e0568a'; g.beginPath(); g.arc(196, 112, 26, 0, 7); g.fill(); X(g, 196, 112, 24, '#17181a', 6); tx(g, 'PLAYFUL', 128, 226, 50, '#2f62c8', .02); });
    const scr = (g) => { const r = rnd(8), k = ['#f2c84b', '#e85fa4', '#4aa3df', '#f08a4b', '#8a66c9']; for (let i = 0; i < 70; i++) { g.strokeStyle = k[i % 5]; g.lineWidth = 4; g.beginPath(); g.ellipse(128, 140, 46 + r() * 62, 40 + r() * 60, r() * 3, r() * 6, r() * 6 + 2); g.stroke(); } X(g, 128, 140, 84, '#131216', 24); g.fillStyle = '#131216'; g.beginPath(); g.ellipse(132, 206, 17, 11, 0, 0, 7); g.fill(); }; pr(E5, .3, .34, -.32, scr); pr(E7, .3, .34, -.32, scr);
    pr(E6, .34, .3, -.3, (g) => { tx(g, 'WORLD', 190, 70, 36, '#f7d9dd'); tx(g, 'DBJD', 62, 196, 40, '#f7d9dd'); g.fillStyle = '#f0b429'; g.beginPath(); g.ellipse(194, 128, 20, 16, 0, 0, 7); g.fill(); [-26, -9, 9, 26].forEach((d) => { g.beginPath(); g.arc(194 + d, 104 - (Math.abs(d) < 12 ? 6 : 0), 7.5, 0, 7); g.fill(); }); }); }

  // 오른쪽 앞 무대: 목도리 마네킹이 앞, 빨간 니트가 뒤. 행거도 무대 위에 있음
  stage(5.75, 2.5, 2.1, 2.45);
  const mA = mannequin(5.65, 3.35, .35, { t: 'jack', top: '#2b2622', pants: '#6c6a67', shoe: '#5b5a58', hat: '#121315', hood: '#232427' }); decal(mA, .13, .44, 1.17, inner);
  const sc = std({ map: texScarf(), roughness: 1 }), s1 = add(new T.TorusGeometry(.088, .046, 12, 24), sc, 0, 1.525, .012, mA); s1.rotation.x = Math.PI / 2 - .2; [-1, 1].forEach((s) => { const k = box(.085, .46, .035, sc, s * .075, 1.27 - (s > 0 ? .04 : 0), .185, mA); k.rotation.z = s * .05; });
  const mB = mannequin(6.38, 2.9, .75, { t: 'crew', p: 'jean', top: '#c5101f', pants: '#48566a', hat: '#f1ece4', ear: 1, hem: '#f4f3f1' }); decal(mB, .37, .37, 1.17, bearFace('#a50a18', '#ff7a1a'));
  rack(5.02, 2.35, 1.75, NS, ['t#17181a', 't#2a2b2e', 'p#26272b', 't#8a6fc0', 'p#7d62b0', 't#8a6fc0', 't#f0efec', 't#5a2f20', 't#b9babd', 't#d0d1d4'], 1.7);
  // 왼쪽 앞 무대: 봄버 마네킹은 옆 통로를, 줄무늬 티 마네킹은 앞을 봄
  stage(-6.45, 2.4, .85, 2.3);
  const mD = mannequin(-6.45, 3.05, -2.2, { t: 'puff', top: '#3f4954', pants: '#c4c1b7', shoe: '#f2f1ee', hat: '#22344c', hood: '#17181a', shiny: 1, cuff: '#25282c' }); decal(mD, .36, .36, 1.18, flower, true);
  const mC = mannequin(-6.45, 1.95, -.5, { t: 'crew', p: 'jean', top: '#ffffff', tex: texStripe('#a6d64a', '#3b4aa0'), pants: '#1e2127', shoe: '#dcdcda', hat: '#9cc6cc', cap: 1 }); decal(mC, .3, .3, 1.2, bearFace('', '#e2323a'));
  // 바닥에 선 토르소 둘: 털 깃 재킷(왼쪽 벽 끝), 분홍 맨투맨 + 회색 집업(카운터 끝)
  mannequin(-6.6, -2.7, -.75, { torso: 1, y: .02, t: 'jack', top: '#1a1a1d', pants: '#5a4a38', shoe: '#1d1b1c', fur: '#8c7a6c' });
  const mT = mannequin(1.78, -.85, .2, { torso: 1, y: .02, t: 'jack', top: '#55555b', pants: '#4b4b52', shoe: '#dcd8d0' }); decal(mT, .17, .5, 1.16, canvas(64, 128, (g) => { g.fillStyle = '#d9a9c0'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#1b1b1d'; g.fillRect(8, 40, 48, 15); g.fillStyle = '#3d8fd0'; g.fillRect(24, 56, 18, 5); }));

  // 카운터: 왼쪽은 스테인리스 계산대, 오른쪽은 갠 옷이 든 유리 진열장
  { const z = -.85; box(1.55, .98, .6, [steel, steel, conc, steel, steel, conc], -.92, .53, z); box(1.6, .03, .64, steel, -.92, 1.03, z); under(-.1, z, 3.9, 1.6).material.opacity = .95; flat(box(3.0, .04, .5, blueL, -.05, .03, z)); block(-.05, z, 3.3, .66);
    const gl = new T.MeshStandardMaterial({ color: '#dfe9f2', transparent: true, opacity: .28, roughness: .05 }); [[-.12], [.7], [1.5]].forEach(([x]) => [-1, 1].forEach((k) => box(.035, 1.0, .035, steel, x, .53, z + k * .28))); [.1, .52, .98].forEach((y) => box(1.62, .03, .6, y > .9 ? gl : steel, .69, y, z)); [-1, 1].forEach((k) => box(1.62, .035, .035, steel, .69, 1.0, z + k * .28));
    [['#f4f2ee', '#c8102e', '#2a2b2f'], ['#4a8fd6', '#e3b52c', '#8fb0d4'], ['#c8102e', '#e277b4', '#2447a8'], ['#e9e7e2', '#12805a', '#17181a']].forEach((c, i) => { c.forEach((k, n) => { box(.32, .07, .42, std({ color: k }), .09 + i * .4, .575 + n * .075, z); }); box(.34, .32, .46, std({ color: ['#6d6e72', '#17181a', '#e79ab8', '#3a3b40'][i], roughness: .5 }), .09 + i * .4, .29, z); });
    box(.4, .015, .27, dark, -.75, 1.055, z + .02); { const l = box(.4, .26, .014, dark, -.75, 1.17, z - .16); l.rotation.x = -.25; } add(new T.CylinderGeometry(.045, .038, .2, 14), white, -1.35, 1.14, z - .05); box(.16, .22, .02, std({ color: '#3a2a86', roughness: .4 }), -.3, 1.15, z + .2).rotation.x = -.12;
    // 카운터 끝 검은 티(T)자 행거
    const tb = std({ color: '#17181a', roughness: .5 }); box(.5, .03, .4, white, -2.04, .02, z); box(.03, 1.55, .03, tb, -2.04, .78, z); box(.03, .03, .75, tb, -2.04, 1.55, z); [['p#17181a', -.22], ['p#1b1c20', -.05], ['p#4b4b50', .12], ['t#6d6e72', .3]].forEach(([c, d]) => place(c[0] === 'p' ? 'pants' : 'hood', c.slice(1), -2.04, 1.44, z + d, d > .25 ? -.1 : .1)); bag3('#17181a', -2.04, 1.22, z - .42, 0, .85); block(-2.06, z, .3, .9); }

  // 모자 선반(왼쪽 벽 가운데 칸)
  { const wall = S, x = BAY[1][0], z = BZ + .3, KW = .29; [.4, .98, 1.56, 2.12].forEach((y) => box(BAY[1][1] - .1, .035, .5, steel, x, y, z));
    [['#a87a35', '#7d5a2b', '#d3a92d', '#5b5f66'], ['#7a5449', '#e0b41f', '#e87c1c', '#2c55b8'], ['#a5a7aa', '#74777b', '#1b1b1d', '#b8241c']].forEach((r0, k) => r0.forEach((c, i) => { const hx = x - KW * 1.5 + i * KW, y = .42 + k * .58, m = std({ color: c, roughness: 1 }), h = add(new T.SphereGeometry(.125, 18, 10, 0, 6.283, 0, 1.57), m, hx, y, z + .04, wall); h.scale.y = k === 1 ? 1.35 : 1.05; if (k !== 1) { const v = add(new T.CylinderGeometry(.105, .105, .015, 18), m, hx, y + .02, z + .15, wall); v.scale.z = .95; } else if (i === 1) [-1, 1].forEach((s) => add(new T.ConeGeometry(.045, .09, 10), m, hx + s * .085, y + .19, z + .04, wall)); }));
    [['#c9cacc', '#8c1f2f', '#17181a']].forEach((c) => c.forEach((k, i) => box(.36, .06, .3, std({ color: k }), x - .36, 2.17 + i * .06, z))); { const h = add(new T.SphereGeometry(.17, 18, 12, 0, 6.283, 0, 1.6), std({ color: '#e9ddcf', roughness: 1 }), x + .28, 2.14, z); h.scale.set(1.2, 1.05, 1); }
    [['#2f6fd0', -.27], ['#d8622a', .27]].forEach(([c, d]) => { box(.42, .26, .32, std({ color: '#f1efe9' }), x + d, .2, z + .05); box(.43, .1, .33, std({ color: c }), x + d, .24, z + .05); }); }
  // 파란 유리 상자 + 가방 + 앉은 곰
  { const x = 5.9, z = 1.75, gl = new T.MeshStandardMaterial({ color: '#1f49e0', transparent: true, opacity: .62, roughness: .08 }); box(.62, .5, .62, gl, x, .53, z); bag3('#17181a', x - .1, .98, z - .12, .2, .8); bag3('#1c4fae', x, .98, z, .2, .8); bag3('#e33463', x + .1, .98, z + .13, .2, .8);
    const st = new T.TextureLoader().load('assets/store/standee.webp', () => { dirty = 3; }); st.colorSpace = T.SRGBColorSpace; const p = add(new T.PlaneGeometry(.5, .772), new T.MeshStandardMaterial({ map: st, transparent: true, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), x + .36, .66, z + .28); p.rotation.y = .75; p.rotation.x = -.05;
    const s2 = new T.TextureLoader().load('assets/store/standee2.webp', () => { dirty = 3; }); s2.colorSpace = T.SRGBColorSpace; const b2 = add(new T.PlaneGeometry(.47, 1.38), new T.MeshStandardMaterial({ map: s2, transparent: true, alphaTest: .5, side: T.DoubleSide, roughness: .7 }), 6.65, .7, -2.5); b2.rotation.y = .55; block(6.65, -2.5, .4, .4); }
  // 옷 다리는 스팀기
  { const x = -1.8, z = -2.58; add(new T.CylinderGeometry(.17, .2, .26, 20), dark, x, .15, z); add(new T.CylinderGeometry(.012, .012, 1.5, 8), steel, x, 1.0, z); box(.2, .05, .08, dark, x, 1.78, z + .03); const h = new T.CatmullRomCurve3([[0, .28, 0], [-.22, .45, .05], [-.18, .8, .05], [-.05, 1.2, .04], [0, 1.74, .03]].map((a) => new T.Vector3(...a))); add(new T.TubeGeometry(h, 40, .017, 6), dark, x, 0, z); block(x, z, .4, .4); }
  // 아치 거울(니트 벽 쪽을 봄)
  { const m = new T.Group(); m.position.set(2.75, 0, 1.12); m.rotation.y = Math.PI - .25; S.add(m); const o = new T.Shape(); o.absarc(0, .62, .3, 0, Math.PI); o.absarc(0, -.62, .3, Math.PI, 0); const f = add(new T.ExtrudeGeometry(o, { depth: .04, bevelEnabled: true, bevelSize: .025, bevelThickness: .01, bevelSegments: 2, curveSegments: 20 }), steel, 0, 1, 0, m); f.rotation.x = -.05; const s = flat(add(new T.ShapeGeometry(o, 20), new T.MeshBasicMaterial({ map: canvas(64, 256, (g) => { const l = g.createLinearGradient(0, 0, 64, 256); l.addColorStop(0, '#dfe8f0'); l.addColorStop(.45, '#a9b7c6'); l.addColorStop(.5, '#edf3f8'); l.addColorStop(1, '#8e9cab'); g.fillStyle = l; g.fillRect(0, 0, 64, 256); }) }), 0, 1, .055, m)); const uv = s.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + .3) / .6, (uv.getY(i) + .92) / 1.84); s.rotation.x = -.05; box(.5, .04, .35, steel, 0, .04, 0, m); block(2.75, 1.12, .7, .4); }

  // 인스턴스로 한 번에
  Object.keys(inst).forEach((k) => { const L = inst[k], m = new T.InstancedMesh(GM[k], plain, L.length); L.forEach(([mx, c], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, C(c)); }); m.castShadow = m.receiveShadow = true; S.add(m); });
  { const a = new T.InstancedMesh(hook, steel, hooks.length), b = new T.InstancedMesh(hanger, dark, hangs.length); hooks.forEach((m, i) => a.setMatrixAt(i, m)); hangs.forEach((m, i) => b.setMatrixAt(i, m)); S.add(a, b); }

  // ---- 천호 ----
  // 캐릭터 시트 그대로: 앞 · 옆 · 뒤 그림을 몸에 비춰 입히고, 겉에 짧은 털을 겹겹이 세움. 눈은 얼굴을 가로지르는 큰 X 하나
  const bear = new T.Group(), blk = std({ color: '#0f0d13', roughness: .22 }), FN = 12, KY = 1.52; S.add(bear);
  const bod = new T.Group(); bear.add(bod);
  const skin = new T.TextureLoader().load(new URL('./bear.webp?v=197', import.meta.url).href, () => { dirty = 3; }); skin.colorSpace = T.SRGBColorSpace; skin.anisotropy = 8;
  const hair = rep(canvas(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const r = rnd(17); for (let i = 0; i < 11000; i++) { const v = 70 + r() * 185 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 256, r() * 256, 1.2, 3.4); } }), 1, 1); hair.colorSpace = T.NoColorSpace;
  const furM = (shell) => { const m = std({ roughness: 1 }); m.onBeforeCompile = (h) => {
    h.uniforms.uS = { value: skin }; h.uniforms.uH = { value: hair };
    h.vertexShader = 'attribute vec3 aR; varying vec3 vR; varying vec3 vN0; varying float vL;\n' + h.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vR = aR; vN0 = normal; vL = ${shell ? `float(gl_InstanceID + 1) / ${FN}.` : '0.'}; transformed += normalize(normal + vec3(0., -.55 * vL, 0.)) * vL * .019;`);
    h.fragmentShader = 'uniform sampler2D uS, uH; varying vec3 vR; varying vec3 vN0; varying float vL;\n' + h.fragmentShader.replace('#include <map_fragment>', `
      vec3 n0 = normalize(vN0), a0 = abs(n0); vec2 hu = a0.x > a0.y && a0.x > a0.z ? vR.zy : a0.y > a0.z ? vR.xz : vR.xy; float hh = texture2D(uH, hu * 3.6).r; if (vL > 0. && hh < vL * vL * .8 + .1) discard;
      float K = 822. / 860., vy = max(vR.y, .035) * K + 10. / 860., q = 822. / 580. / 3.;
      vec3 cF = texture2D(uS, vec2(1. / 6. + vR.x * q, vy)).rgb, cS = texture2D(uS, vec2(.5 - vR.z * q, vy)).rgb, cB = texture2D(uS, vec2(5. / 6. - vR.x * q, vy)).rgb;
      float ear = smoothstep(.13, .16, abs(vR.x)) * smoothstep(.83, .86, vR.y) * step(vR.x, 0.); float wS = smoothstep(.62, .86, a0.x) * (1. - ear); vec3 cf = mix(cB, cF, smoothstep(-.12, .12, n0.z)); vec3 cc = mix(cf, cS, wS); diffuseColor.rgb = cc * cc * .22 + cc * mix(.56, .74, vL);`);
  }; m.customProgramCacheKey = () => 'fur' + shell; return m; };
  const skinM = furM(false), hairM = furM(true), I4 = new T.Matrix4();
  const part = (k, x, y, p) => { const g = bearPart(k, x, y), o = new T.Group(); o.position.set(x, y, 0); p.add(o); add(g, skinM, 0, 0, 0, o); const f = new T.InstancedMesh(g, hairM, FN); for (let i = 0; i < FN; i++) f.setMatrixAt(i, I4); f.frustumCulled = false; f.receiveShadow = true; o.add(f); return o; };
  part('body', 0, 0, bod); const head = part('head', 0, .57, bod), arm = [part('armL', -.15, .52, bod), part('armR', .15, .52, bod)], leg = [part('legL', -.115, .27, bod), part('legR', .115, .27, bod)];
  BX.forEach((L, k) => { const v = L.map((a) => new T.Vector3(a[0], a[1] - .57, a[2] + (k ? .005 : 0))); add(new T.TubeGeometry(new T.CatmullRomCurve3(v), 48, .0062, 10), blk, 0, 0, 0, head); [v[0], v[v.length - 1]].forEach((p) => add(new T.SphereGeometry(.0098, 14, 10), blk, p.x, p.y, p.z, head)); });
  { const n = add(new T.SphereGeometry(1, 28, 20), blk, .001, .692 - .57, .222, head); n.scale.set(.036, .027, .024); }
  bear.scale.setScalar(KY); bear.position.set(.9, 0, 2.9); bear.rotation.y = .3;
  const ring = flat(add(new T.RingGeometry(.16, .2, 36), new T.MeshBasicMaterial({ color: '#0a0a0a', transparent: true, opacity: 0, depthWrite: false }), 0, .02, 0)); ring.rotation.x = -Math.PI / 2;

  // v199 먼지 대청소(assets/dust/dust.js)는 매장과 천호만 빌려 가고 조작·카메라·그리기는 따로 함
  if (opt.raw) return { S, cam, R, sun, bear, bod, head, arm, leg, solid, racks, RX, RZ, AP, stop() { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); R.forceContextLoss(); el.innerHTML = ''; } };

  // ---- 길찾기 ----
  const EX = RX + AP, EZ = RZ + AP, CS = .25, NX = Math.floor(EX * 2 / CS), NZ = Math.floor(EZ * 2 / CS), free = new Uint8Array(NX * NZ);
  const cx = (i) => -EX + (i + .5) * CS, cz = (j) => -EZ + (j + .5) * CS;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = cx(i), z = cz(j), p = .2; free[j * NX + i] = Math.abs(x) < EX - .3 && z < EZ - .3 && z > -RZ + .25 && !solid.some((s) => x > s[0] - p && x < s[2] + p && z > s[1] - p && z < s[3] + p) ? 1 : 0; }
  const near = (x, z) => { let b = -1, bd = 1e9; for (let k = 0; k < free.length; k++) if (free[k]) { const d = (cx(k % NX) - x) ** 2 + (cz(k / NX | 0) - z) ** 2; if (d < bd) { bd = d; b = k; } } return b; };
  function path(tx, tz) {
    const a = near(bear.position.x, bear.position.z), b = near(tx, tz), D = new Float32Array(NX * NZ).fill(1e9), P = new Int32Array(NX * NZ).fill(-1), Q = [a]; D[a] = 0;
    while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (D[Q[i]] < D[Q[m]]) m = i; const c = Q.splice(m, 1)[0]; if (c === b) break; const x = c % NX, y = c / NX | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const nx = x + dx, ny = y + dy, n = ny * NX + nx; if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= NX || ny >= NZ || !free[n] || (dx && dy && (!free[y * NX + nx] || !free[ny * NX + x]))) continue; const d = D[c] + (dx && dy ? 1.414 : 1); if (d < D[n]) { D[n] = d; P[n] = c; Q.push(n); } } }
    if (P[b] < 0 && b !== a) return []; const o = []; for (let k = b; k !== a && k >= 0; k = P[k]) o.push([cx(k % NX), cz(k / NX | 0)]); o.reverse();
    const cl = (p, r) => { const n = Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]) / .1); for (let i = 1; i < n; i++) { const x = p[0] + (r[0] - p[0]) * i / n, z = p[1] + (r[1] - p[1]) * i / n; if (!free[Math.floor((z + EZ) / CS) * NX + Math.floor((x + EX) / CS)]) return false; } return true; };
    const s = []; let cur = [bear.position.x, bear.position.z], i = 0; while (i < o.length) { let k = o.length - 1; while (k > i && !cl(cur, o[k])) k--; s.push(o[k]); cur = o[k]; i = k + 1; } return s;
  }
  let way = [], then = null, face = null;
  let roam = 0, rest = 0, pace = 2.1;
  function go(x, z, cb, look, quiet) { roam = quiet ? 1 : 0; rest = 0; way = path(x, z); let len = 0, q = [bear.position.x, bear.position.z]; way.forEach((w) => { len += Math.hypot(w[0] - q[0], w[1] - q[1]); q = w; }); pace = quiet ? 1.5 : Math.max(2.1, Math.min(5, len / 2.4)); then = cb || null; face = look || null; const e = way[way.length - 1]; if (e) { ring.position.set(e[0], .02, e[1]); ring.material.opacity = quiet ? 0 : .8; } else if (then) { const f = then; then = null; f(); } dirty = 2; }

  // ---- 카메라 · 손짓 ----
  const V = { yaw: .5, pit: .62, d: 1, tx: 0, tz: .15, ty: .7, ox: 0, oy: 0 }, G = Object.assign({}, V);
  const fit = () => { const a = W() / H(), hf = Math.tan(cam.fov * Math.PI / 360); return Math.max((a < 1 ? 6.8 : 7.5) / hf / Math.min(a, 2) * (a < 1 ? 1.13 : 1), 7 / hf); };
  function size() { const w = W(), h = H(); if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = 3; }
  const home = () => { G.yaw = W() < H() ? .62 : .32; G.pit = W() < H() ? .66 : .56; G.d = 1; cur = null; G.ox = G.oy = 0; G.tx = W() < H() ? 0 : .1; G.tz = 0; G.ty = W() < H() ? -.2 : .3; };
  const pins = opt.spots.map((s) => { const b = document.createElement('button'); b.className = 'rpin'; b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = s.t; b.onclick = () => { opt.onPin && opt.onPin(s); pick(s); }; el.appendChild(b); return { s, b, i: b.firstChild, v: new T.Vector3(...s.at), l: 0, t: 0, dot: false }; });
  document.fonts && document.fonts.ready.then(() => pins.forEach((p) => { p.hw = 0; }));
  // 이름표: 서로 겹치면 줄기를 늘려 위로 올리고, 자리가 없으면 점으로 줄임. 고른 자리와 천호 말풍선이 먼저.
  let cur = null, bub = null, bubT = 0;
  if (!opt.still) { bub = document.createElement('p'); bub.className = 'rbub'; bub.setAttribute('aria-live', 'polite'); bub.hidden = true; el.appendChild(bub); }
  function say(t, sec) { if (!bub || !t) return; bub.textContent = t; bub.hidden = false; bub._w = bub.offsetWidth / 2; bub._h = bub.offsetHeight; bubT = sec || 3.4; }
  const LIFT = [0, 32, 64], hit = (a, b, g) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g;
  function labels(dt) {
    const w = W(), h = H(), top = w < 1000 ? 108 : 116, box = [];
    if (bub && !bub.hidden) { bubT -= dt; if (bubT <= 0) bub.hidden = true; else { tmp.set(bear.position.x, 1.72 + bod.position.y, bear.position.z).project(cam); const x = Math.max(bub._w + 6, Math.min(w - bub._w - 6, (tmp.x + 1) / 2 * w)), y = Math.max(top + bub._h + 10, (1 - tmp.y) / 2 * h); bub.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; box.push([x - bub._w, y - bub._h - 10, x + bub._w, y]); } }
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
    if (pt2.size === 1) { if (mv > 6) { G.yaw = Math.max(-1.35, Math.min(1.35, G.yaw - dx * .006)); G.pit = Math.max(.14, Math.min(1.2, G.pit + dy * .005)); } } else { const a = [...pt2.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pd) G.d = Math.max(.34, Math.min(1.25, G.d * pd / d)); pd = d; mv = 99; } dirty = 2; });
  const upx = (e) => { const had = pt2.delete(e.pointerId); pd = 0; cvs.style.cursor = 'grab'; if (!had || mv > 8 || pt2.size || e.type !== 'pointerup') return; const r = cvs.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam); const t = new T.Vector3(); if (ray.ray.distanceToPoint(new T.Vector3(bear.position.x, .8, bear.position.z)) < .6) { cheer = 1; say(POKE[poke++ % POKE.length]); dirty = 2; return; } if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), t) && Math.abs(t.x) < EX + .3 && Math.abs(t.z) < EZ + .3) { opt.onWalk && opt.onWalk(); cur = null; go(t.x, t.z); } };
  cvs.addEventListener('pointerup', upx); cvs.addEventListener('pointercancel', upx);
  cvs.addEventListener('wheel', (e) => { e.preventDefault(); G.d = Math.max(.34, Math.min(1.25, G.d * Math.exp(e.deltaY * .001))); dirty = 2; }, { passive: false });

  const POKE = ['헤헤, 간지러워요', '저는 천호예요', '바닥을 누르면 거기로 갈게요', '오늘은 어떤 옷 보러 왔어요?']; let poke = 0;
  let on = true, last = 0, step = 0, cheer = 0, idle = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tmp = new T.Vector3();
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const raw = (t - last) / 1000 || .016, dt = Math.min(.05, raw), wdt = Math.min(.25, raw); last = t; idle += dt;
    let walk = 0; if (!way.length && !calm && !opt.still && !cur && !pt2.size && (rest += dt) > 7) go((Math.random() * 2 - 1) * (EX - .5), (Math.random() * 2 - 1) * (EZ - .5), null, null, true);
    if (way.length) { const w = way[0], dx = w[0] - bear.position.x, dz = w[1] - bear.position.z, d = Math.hypot(dx, dz), v = pace * wdt; walk = 1; let a = Math.atan2(dx, dz) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 12); if (d <= v) { bear.position.x = w[0]; bear.position.z = w[1]; way.shift(); if (!way.length) { ring.material.opacity = 0; const f = then; then = null; if (f) f(); } } else { bear.position.x += dx / d * v; bear.position.z += dz / d * v; } }
    else if (face) { let a = Math.atan2(face[0] - bear.position.x, face[1] - bear.position.z) - bear.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); bear.rotation.y += a * Math.min(1, dt * 7); if (Math.abs(a) < .02) face = null; }
    if (walk && !roam && !cur && V.d < 1.01 && W() < H()) { G.tx = bear.position.x * .75; G.tz = bear.position.z * .6; }
    step += dt * 11 * walk * Math.min(1.6, pace / 2.1); const sw = Math.sin(step) * walk; leg[0].rotation.x = sw * .5; leg[1].rotation.x = -sw * .5; arm[0].rotation.x = -sw * .5; arm[1].rotation.x = sw * .5; bod.position.y = Math.abs(sw) * .035 + (cheer > 0 ? Math.abs(Math.sin(cheer * 9)) * .16 * cheer : 0); bod.rotation.z = sw * .05; if (cheer > 0) { cheer = Math.max(0, cheer - dt); arm[0].rotation.z = -cheer * 1.9; arm[1].rotation.z = cheer * 1.9; } else arm[0].rotation.z = arm[1].rotation.z = 0; head.rotation.z = calm ? 0 : Math.sin(idle * 1.6) * .045; head.rotation.y = calm ? 0 : Math.sin(idle * .7) * .16 * (1 - walk);
    let mvd = 0; for (const k in V) { const d = G[k] - V[k]; V[k] += d * (calm ? 1 : Math.min(1, dt * 6)); mvd += Math.abs(d); }
    if (calm && !walk && mvd < .001 && dirty <= 0 && !cheer) return; dirty--;
    const D = fit() * V.d; cam.position.set(V.tx + Math.sin(V.yaw) * Math.cos(V.pit) * D, V.ty + Math.sin(V.pit) * D, V.tz + Math.cos(V.yaw) * Math.cos(V.pit) * D); cam.lookAt(V.tx, V.ty, V.tz); if (Math.abs(V.ox) + Math.abs(V.oy) > .5) cam.setViewOffset(W(), H(), V.ox, V.oy, W(), H()); else if (cam.view && cam.view.enabled) cam.clearViewOffset(); R.render(S, cam);
    labels(dt);
  }
  setTimeout(() => say('어서 오세요!', 4), 900);
  size(); const ro = new ResizeObserver(size); ro.observe(el); warm(R, S, cam, () => on, () => requestAnimationFrame(frame));
  return { home, shift(x, y) { G.ox = x; G.oy = y; dirty = 2; }, pick: (id) => { const s = opt.spots.find((x) => x.id === id); if (s) pick(s); }, stop() { on = false; ro.disconnect(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); R.forceContextLoss(); el.innerHTML = ''; }, _: { G, V, bear, cam, S, R, path, tick: () => { dirty = 3; } } };
}
