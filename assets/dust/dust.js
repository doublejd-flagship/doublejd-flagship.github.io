// 먼지 대청소(#/dust): 작은 천호점(room.js)을 빌려 쓰는 증분형 청소 게임. index.html의 renderDust()가 open()을 부름
// 규칙: 먼지를 파서 봉투에 담고 → 쓰레기통에 비워 단추를 벌고 → 도구를 키움. 다 치우면 별(힘·값 배수)을 받고 다음 날 더 센 먼지로 다시 시작
import * as T from '../room/three.min.js';
import { open as openRoom } from '../room/room.js?v=199';

// ---- 숫자(밸런스) ----
const CS = .05, HM = 2.2, AM = 10000, K = .25;          // 칸 크기(m), 높이 최대(m), 1m³ = 먼지 몇 개, 천호 크기(매장은 그대로 두고 천호만 1/4로)
const ZONE = [[.62, 1, 1], [.24, 3, 2.6], [0, 8, 7]];      // [이 높이 위로, 단단함, 단추 값]: 솜먼지 · 묵은 먼지 · 찌든 먼지
const BAGS = [[0, '쓰레받기'], [2, '양동이'], [5, '먼지 봉투'], [9, '큰 자루']];
export const TOOLS = [[0, '맨손'], [2, '빗자루'], [5, '밀대'], [9, '청소기'], [14, '회오리 청소기']];
export const UP = {
  tool: { t: '청소 도구', c: 250, g: 1.72, e: (n) => Math.pow(1.36, n), d: (n) => '힘 ' + x2(Math.pow(1.36, n)) },
  bag: { t: '쓰레받기', c: 300, g: 1.95, e: (n) => 700 * Math.pow(1.85, n), d: (n) => won(700 * Math.pow(1.85, n)) + '개' },
  wide: { t: '넓은 솔', c: 1200, g: 2.25, m: 14, e: (n) => .13 * Math.pow(1.19, n), d: (n) => '폭 ' + Math.round(26 * Math.pow(1.19, n)) + 'cm' },
  shoe: { t: '운동화', c: 1800, g: 2.4, m: 8, e: (n) => 1.7 * Math.pow(1.17, n), d: (n) => '빠르기 ' + x2(Math.pow(1.17, n)) },
  gust: { t: '바람 훅', c: 12000, g: 2.9, m: 8, e: (n) => n, d: (n) => n ? (8 - n * .7).toFixed(1) + '초마다' : '한 번에 훅!' },
  bins: { t: '쓰레기통 더 놓기', c: 9000, g: 2.6, m: 5, e: (n) => n, d: (n) => (n + 1) + '개' },
  deal: { t: '먼지 값', c: 16000, g: 2.5, e: (n) => Math.pow(1.35, n), d: (n) => '단추 ' + x2(Math.pow(1.35, n)) },
  robo: { t: '로봇청소기', c: 26000, g: 2.7, m: 8, e: (n) => n, d: (n) => n ? n + '대' : '알아서 치워요' },
  pipe: { t: '자동 비움', c: 160000, g: 1, m: 1, e: (n) => n, d: (n) => n ? '바로 단추로 바뀌어요' : '쓰레기통에 안 가도 돼요' }
};
const KEYS = Object.keys(UP), cost = (k, n) => Math.round(UP[k].c * Math.pow(UP[k].g, n) / 100) * 100;
const DAYS = [['오래 닫아 둔 매장', '#b9b6b2', '#97918a', '#6f6660'], ['솜이 터진 날', '#efe9ee', '#d3bfcd', '#a88a9d'], ['공사가 끝난 다음 날', '#d8cdb9', '#b79f7c', '#86694a'], ['첫눈이 녹은 날', '#e4edf3', '#a9bac6', '#6b7682'], ['파티가 끝난 날', '#f3c9d8', '#c0a5de', '#7c6fae']];
const LOST = ['단추', '집 열쇠', '귀걸이 한 짝', '오백 원', '양말 한 짝', '바늘', '리본', '머리핀', '구슬', '무선 이어폰', '반지', '옷핀', '사탕', '립밤', '교통카드', '머리끈', '곰 키링', '줄자', '건전지', '배지', '단추 상자', '손수건', '연필', '작은 별', '영수증 뭉치'];
const FEEL = [2, 5, 9, 14];
function won(n) { n = Math.floor(n + 1e-6); if (n < 10000) return n.toLocaleString('ko-KR'); const U = ['', '만', '억', '조', '경', '해']; let i = 0; while (n >= 10000 && i < U.length - 1) { n /= 10000; i++; } return (n >= 100 ? Math.floor(n) : Math.floor(n * 10) / 10).toLocaleString('ko-KR') + U[i]; }
function x2(n) { return (n < 10 ? n.toFixed(1) : won(n)) + '배'; }
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const hard = (h) => h > ZONE[0][0] ? 0 : h > ZONE[1][0] ? 1 : 2;

// ---- 소리 ----
function sound() {
  let ac = null, on = true, hum = null; try { on = localStorage.getItem('dj_dusnd') !== '0'; } catch (e) {}
  const ctx = () => { if (!on) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; };
  const tone = (f, t, d, v, ty = 'sine', f2) => { const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + t; o.type = ty; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .006); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(c.destination); o.start(a); o.stop(a + d + .02); };
  let nb = null; const noise = (c) => { if (!nb) { nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
  return {
    get on() { return on; }, set(v) { on = v; try { localStorage.setItem('dj_dusnd', v ? '1' : '0'); } catch (e) {} if (!v && hum) hum.g.gain.value = 0; if (v) tone(660, 0, .2, .05); },
    pop(k) { tone(320 + Math.min(k, 40) * 16, 0, .07, .028, 'triangle', 520 + Math.min(k, 40) * 20); },
    coin(i) { tone(980 + (i % 5) * 130, 0, .16, .03); }, buy() { [523, 784, 1047].forEach((f, i) => tone(f, i * .06, .2, .045, 'triangle')); }, no() { tone(170, 0, .12, .04, 'square'); }, find() { [784, 988, 1319, 1568].forEach((f, i) => tone(f, i * .08, .35, .05)); }, win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .11, .6, .05, 'triangle')); },
    gust() { const c = ctx(); if (!c) return; const s = noise(c), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; f.type = 'bandpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t + .25); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .5); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + .55); },
    hum(v, lv) { const c = v > 0 || hum ? ctx() : null; if (!c) return; if (!hum) { const s = noise(c), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = .8; g.gain.value = 0; s.connect(f).connect(g).connect(c.destination); s.start(); hum = { f, g }; } hum.f.frequency.setTargetAtTime([900, 1900, 1200, 520, 640][lv], c.currentTime, .1); hum.g.gain.setTargetAtTime(v * [.012, .03, .026, .05, .06][lv], c.currentTime, .07); },
    stop() { try { ac && ac.close(); } catch (e) {} }
  };
}

const KEY = 'dj_dust';
const fresh = () => ({ v: 1, day: 1, star: 0, coin: 0, all: 0, lv: {}, lost: [], n: 0, t: 0 });
function loadSave() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) {} return fresh(); }

export function open(o) {
  const root = o.root, $ = (s) => root.querySelector(s), el = $('.ducv'), W = () => el.clientWidth, H = () => el.clientHeight, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Z = openRoom(el, { raw: 1 }), { S, cam, R, bear, bod, head, arm, leg, solid } = Z, SND = sound(), G = loadSave();
  const L = (k) => G.lv[k] || 0, val = (k) => UP[k].e(L(k)), mul = () => 1 + G.star, lostMul = () => 1 + G.lost.length * .04;
  const bagLv = () => BAGS.filter((b) => L('bag') >= b[0]).length - 1;
  const toolLv = () => FEEL.filter((n) => L('tool') >= n).length;
  const EX = Z.RX + Z.AP, EZ = Z.RZ + Z.AP, NX = Math.ceil(EX * 2 / CS), NZ = Math.ceil(EZ * 2 / CS), N = NX * NZ;
  const cx = (i) => -EX + (i + .5) * CS, cz = (j) => -EZ + (j + .5) * CS, ci = (x) => Math.max(0, Math.min(NX - 1, Math.floor((x + EX) / CS))), cj = (z) => Math.max(0, Math.min(NZ - 1, Math.floor((z + EZ) / CS)));
  const BINS = [[.9, 4.4], [-3, .55], [3.6, .75], [-6.3, -2], [5, -2.1], [-7.4, 4.3]], BIN = BINS[0], hot = (a, b) => Math.hypot(a, b);

  // ---- 먼지 더미 ----
  const h = new Float32Array(N), cov = new Float32Array(N).fill(1), kind = new Uint8Array(N);   // kind: 0 바닥 · 1 가구 밑 · 2 벽(먼지 없음)
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = cx(i), z = cz(j); kind[j * NX + i] = z < -Z.RZ + .1 ? 2 : solid.some((s) => x > s[0] - .05 && x < s[2] + .05 && z > s[1] - .05 && z < s[3] + .05) ? 1 : 0; }
  const TS = 8, TX = Math.ceil(NX / TS), TZ = Math.ceil(NZ / TS), hot8 = new Uint8Array(TX * TZ), wake = (i, j) => { const a = i >> 3, b = j >> 3; for (let y = Math.max(0, b - 1); y <= Math.min(TZ - 1, b + 1); y++) for (let x = Math.max(0, a - 1); x <= Math.min(TX - 1, a + 1); x++) hot8[y * TX + x] = 24; };   // 움직이는 8×8칸만 계산
  const surf = (x, z) => { const u = Math.max(0, Math.min(NX - 1.001, (x + EX) / CS - .5)), v = Math.max(0, Math.min(NZ - 1.001, (z + EZ) / CS - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + NX] * (1 - a) + h[k + NX + 1] * a) * b; };
  let sum0 = 1, sum = 0, theme = DAYS[0], dayHard = 1, dayVal = 1;
  function pile() {
    const r = rnd(G.day * 71 + 5), P = []; for (let k = 0; k < 70; k++) { const q = r(); P.push([(r() * 2 - 1) * EX, (r() * 2 - 1) * EZ, .35 + q * 1.3, .12 + q * .34 + r() * .16]); } const W0 = []; for (let k = 0; k < 7; k++) W0.push([r() * 6.28, (1.2 + k * 1.5), r() * 6.28, .07 / (1 + k * .55)]);
    sum0 = 0; for (let k = 0; k < N; k++) { const x = cx(k % NX), z = cz(k / NX | 0); if (kind[k] === 2) { h[k] = 0; continue; } const e = Math.min(EX - Math.abs(x), EZ - Math.abs(z)); let v = .8; for (const w of W0) v += w[3] * Math.sin((x * Math.cos(w[0]) + z * Math.sin(w[0])) * w[1] + w[2] + .8 * Math.sin(x * .9 + z * 1.3)); P.forEach((p) => { const d = hot(x - p[0], z - p[1]) / p[2]; if (d < 1) v += p[3] * (1 - d * d) * (1 - d * d * .3); }); v *= Math.min(1, .1 + e * 1.1); v *= Math.max(0, Math.min(1, (hot(x - BIN[0], z - BIN[1]) - .5) / .7)); h[k] = Math.max(0, Math.min(1.75, v)); sum0 += h[k]; }
    cov.fill(1);
  }
  const VOL = CS * CS * AM;
  function dayset() { theme = DAYS[(G.day - 1) % DAYS.length]; dayHard = Math.pow(1.9, G.day - 1); dayVal = Math.pow(2.5, G.day - 1); }
  function pack() { let s = ''; for (let k = 0; k < N; k++) s += String.fromCharCode(Math.min(255, Math.round(h[k] / HM * 255))); return btoa(s); }
  function unpack(b) { try { const s = atob(b); if (s.length !== N) return false; for (let k = 0; k < N; k++) h[k] = s.charCodeAt(k) / 255 * HM; return true; } catch (e) { return false; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, G, { map: over ? '' : pack(), s0: sum0, bag: [bagN, bagC], hid: hid.map((q) => q.got ? 1 : 0) }))); } catch (e) {} }

  // ---- 그리기: 먼지 표면 ----
  const px = new Uint16Array(N * 4), hf = T.DataUtils.toHalfFloat, tex = new T.DataTexture(px, NX, NZ, T.RGBAFormat, T.HalfFloatType); tex.magFilter = tex.minFilter = T.LinearFilter;
  const fz = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rnd(23); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 256, q = 8 + r() * 26, v = r() > .5 ? 255 : 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = g.createRadialGradient(x + a * 256, y + b * 256, 0, x + a * 256, y + b * 256, q); l.addColorStop(0, `rgba(${v},${v},${v},.16)`); l.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = l; g.fillRect(x + a * 256 - q, y + b * 256 - q, q * 2, q * 2); } } g.lineWidth = .7; for (let i = 0; i < 900; i++) { const v = r() > .45 ? 255 : 30; g.strokeStyle = `rgba(${v},${v},${v},.34)`; g.beginPath(); const x = r() * 256, y = r() * 256, a = r() * 7; g.arc(x, y, 2 + r() * 7, a, a + 1 + r() * 2.4); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; })();
  const U = { uH: { value: tex }, uF: { value: fz }, uE: { value: new T.Vector2(EX, EZ) }, uP: { value: new T.Vector2(1 / NX, 1 / NZ) }, uC: { value: [new T.Color(), new T.Color(), new T.Color()] }, uGo: { value: 1 }, uB: { value: new T.Vector4(0, 0, 0, 0) }, uW: { value: new T.Vector3(0, 0, -1) } };
  const uset = (s) => { for (const k in U) s.uniforms[k] = U[k]; };
  const dustM = new T.MeshStandardMaterial({ roughness: 1 });
  dustM.onBeforeCompile = (s) => {
    uset(s);
    s.vertexShader = 'uniform sampler2D uH, uF; uniform vec2 uE, uP; varying vec3 vQ;\nfloat hh(vec2 p){ vec2 u = (p + uE) / (2. * uE); float a = texture2D(uH, u).r * ' + HM.toFixed(1) + '; float n = texture2D(uF, p * .42).r - .5, m = texture2D(uF, p * 1.3 + .3).r - .5; return a + (n * .07 + m * .06) * smoothstep(0., .2, a); }\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec2 q0 = position.xz; float hc = hh(q0), e0 = .045; vec3 objectNormal = normalize(vec3(hh(q0 - vec2(e0, 0.)) - hh(q0 + vec2(e0, 0.)), 2. * e0, hh(q0 - vec2(0., e0)) - hh(q0 + vec2(0., e0))));')
      .replace('#include <begin_vertex>', 'float hr = texture2D(uH, (q0 + uE) / (2. * uE)).r * ' + HM.toFixed(1) + '; vec3 transformed = vec3(position.x, hr < .004 ? -.05 : max(hc, .003) + .003, position.z); vQ = vec3(position.x, hr, position.z);');
    s.fragmentShader = 'uniform sampler2D uF; uniform vec3 uC[3]; varying vec3 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      float f1 = texture2D(uF, vQ.xz * 1.5).r, f2 = texture2D(uF, vQ.xz * 4.3 + .4).r, f3 = texture2D(uF, vQ.xz * 9.7 + .1).r, hq = vQ.y + (f1 - .5) * .1;
      if (vQ.y < .014 && f2 * .022 > vQ.y) discard;
      vec3 dc = mix(uC[2], uC[1], smoothstep(.2, .3, hq)); dc = mix(dc, uC[0], smoothstep(.54, .66, hq)); diffuseColor.rgb = dc * (.7 + f1 * .34 + (f2 - .5) * .5 + (f3 - .5) * .42);`);
  };
  const dustG = new T.BufferGeometry(); { const a = NX, b = NZ, P = new Float32Array((a + 1) * (b + 1) * 3), I = new Uint32Array(a * b * 6); let n = 0, m = 0; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { P[n++] = -EX + EX * 2 * i / a; P[n++] = 0; P[n++] = -EZ + EZ * 2 * j / b; } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; I[m++] = k; I[m++] = k + a + 1; I[m++] = k + 1; I[m++] = k + 1; I[m++] = k + a + 1; I[m++] = k + a + 2; } dustG.setAttribute('position', new T.BufferAttribute(P, 3)); dustG.setIndex(new T.BufferAttribute(I, 1)); }
  const mine = new T.Group(); S.add(mine); const dust = new T.Mesh(dustG, dustM); dust.frustumCulled = false; dust.receiveShadow = true; mine.add(dust);
  // 매장 물건에도 먼지: 닿은 곳부터 색이 돌아옴
  const seen = new Set(); S.traverse((q) => { for (let p = q; p; p = p.parent) if (p === bear || p === mine) return; [].concat(q.material || []).forEach((m) => { if (seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return; seen.add(m);
    m.onBeforeCompile = (s) => { uset(s);
      s.vertexShader = 'varying vec3 vDW, vDN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 dw = vec4(transformed, 1.); vec3 dn = normal;\n#ifdef USE_INSTANCING\n dw = instanceMatrix * dw; dn = mat3(instanceMatrix) * dn;\n#endif\n vDW = (modelMatrix * dw).xyz; vDN = normalize(mat3(modelMatrix) * dn);');
      s.fragmentShader = 'uniform sampler2D uH, uF; uniform vec2 uE; uniform vec3 uC[3], uW; uniform float uGo; uniform vec4 uB; varying vec3 vDW, vDN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (uB.w > 0.) { vec3 ab = uB.xyz - cameraPosition, ap = vDW - cameraPosition; float tt = dot(ap, ab) / dot(ab, ab); if (tt < .985 && vDW.y > uB.y - .1) { float dl = length(ap - ab * tt) / uB.w; float bd = fract(dot(floor(gl_FragCoord.xy), vec2(.75487, .56984))); if (dl < .72 + bd * .4) discard; } }
        float dk = texture2D(uH, (vDW.xz + uE) / (2. * uE)).g * uGo; float dz = texture2D(uF, (abs(vDN.y) > .6 ? vDW.xz : vDW.xy + vDW.z) * 1.7).r; float df = clamp(dk * (.5 + .45 * max(vDN.y, 0.) + (dz - .5) * .9), 0., .94);
        diffuseColor.rgb = mix(diffuseColor.rgb, uC[0] * (.5 + dz * .42), df); float wv = 1. - smoothstep(0., .7, abs(distance(vDW.xz, uW.xy) - uW.z)); diffuseColor.rgb += wv * .55 * step(0., uW.z);`); };
    m.customProgramCacheKey = () => 'dust' + (m.isMeshBasicMaterial ? 'b' : 's'); m.needsUpdate = true; }); });
  const ph = new Float32Array(N).fill(-1), pc = new Float32Array(N).fill(-1); const dirtyTex = () => { let ch = 0; for (let k = 0; k < N; k++) { if (h[k] !== ph[k]) { ch = 1; ph[k] = h[k]; px[k * 4] = hf(h[k] / HM); } if (cov[k] !== pc[k]) { ch = 1; pc[k] = cov[k]; px[k * 4 + 1] = hf(cov[k]); } } if (ch) tex.needsUpdate = true; };

  // 보풀: 표면에 얹힌 먼지 뭉치 + 날아가는 먼지
  const lump = new T.IcosahedronGeometry(1, 2), lump1 = new T.IcosahedronGeometry(1, 1); [lump, lump1].forEach((lump) => { const P = lump.attributes.position, A = lump.attributes.normal, v = new T.Vector3(), g = (x, y, z) => 1 + .1 * Math.sin(x * 4 + y * 3) + .08 * Math.sin(z * 5 - x * 3) + .05 * Math.sin(y * 7); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const q = g(v.x, v.y, v.z), e = .1, n = [q - g(v.x + e, v.y, v.z), q - g(v.x, v.y + e, v.z), q - g(v.x, v.y, v.z + e)]; P.setXYZ(i, v.x * q, v.y * q * .92, v.z * q); v.set(v.x + n[0] * 5, v.y + n[1] * 5, v.z + n[2] * 5).normalize(); A.setXYZ(i, v.x, v.y, v.z); } });
  // 솜 재질: 가장자리를 보풀처럼 흩고 실먼지 무늬를 입힘
  const fluff = (sc) => { const m = new T.MeshStandardMaterial({ roughness: 1 }); m.onBeforeCompile = (s) => { s.uniforms.uF = U.uF; s.vertexShader = 'varying vec3 vL3;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL3 = position;'); s.fragmentShader = 'uniform sampler2D uF; varying vec3 vL3;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 wa = abs(vL3); vec2 fu = wa.x > wa.y && wa.x > wa.z ? vL3.yz : wa.y > wa.z ? vL3.xz : vL3.xy; float t1 = texture2D(uF, fu * ${sc}).r, t2 = texture2D(uF, fu * ${sc} * 2.7 + .3).r, vn = dot(normalize(vViewPosition), normal); if (vn < .16 + (t1 * .5 + t2 * .5 - .38) * 1.5) discard;
      diffuseColor.rgb *= .62 + t1 * .42 + (t2 - .5) * .8;`); }; m.customProgramCacheKey = () => 'fluff' + sc; return m; };
  const mat = (c, x) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 1 }, x)), NB = 900, NF = 300, tufts = new T.InstancedMesh(lump1, fluff('.16'), NB), fly = new T.InstancedMesh(lump1, mat('#fff'), NF); [tufts, fly].forEach((m) => { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; mine.add(m); });
  const TF = [], FL = [], M4 = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), E3 = new T.Euler(), C1 = new T.Color(), HIDE = new T.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < NF; i++) { FL.push({ t: 9, d: 1, a: [0, 0, 0], s: 1, r: 0, coin: 0 }); fly.setMatrixAt(i, HIDE); fly.setColorAt(i, C1.set('#fff')); }
  function tuft() { const r = rnd(G.day * 13 + 1); TF.length = 0; for (let i = 0; i < NB; i++) { let k = 0, n = 0; do { k = r() * N | 0; } while (kind[k] && n++ < 20); TF.push({ k, x: cx(k % NX) + (r() - .5) * .1, z: cz(k / NX | 0) + (r() - .5) * .1, s: .015 + r() * r() * .05, r: r() * 7, y: 1 }); tufts.setColorAt(i, C1.set(theme[1]).multiplyScalar(.72 + r() * .4)); } tufts.instanceColor.needsUpdate = true; }
  function drawTufts() { TF.forEach((q, i) => { const y = h[q.k]; if (y < .05) tufts.setMatrixAt(i, HIDE); else { const s = q.s * Math.min(1, y * 4); tufts.setMatrixAt(i, M4.compose(V1.set(q.x, y + s * .5, q.z), Q.setFromEuler(E3.set(q.r, q.r * 2, 0)), V2.setScalar(s))); } }); tufts.instanceMatrix.needsUpdate = true; }
  let fi = 0; function puff(x, y, z, s, coin, to) { const f = FL[fi]; f.a = [x, y, z]; f.t = 0; f.d = .26 + Math.random() * .22; f.s = s; f.r = Math.random() * 7; f.to = to || null; f.coin = coin; fly.setColorAt(fi, C1.set(coin ? '#ffcf3f' : theme[1 + hard(y)]).multiplyScalar(coin ? 1 : .8 + Math.random() * .35)); fly.instanceColor.needsUpdate = true; fi = (fi + 1) % NF; }

  // 굴러다니는 먼지 뭉치: 바람에 밀리고 비탈을 구름. 천호보다 큰 것도 있어서 도구로 깎아야 사라짐
  const NR = matchMedia('(pointer:coarse)').matches ? 380 : 680, rolls = new T.InstancedMesh(lump, fluff('.3'), NR), RB = []; rolls.instanceMatrix.setUsage(T.DynamicDrawUsage); rolls.frustumCulled = false; mine.add(rolls); const AX = new T.Vector3(), DQ = new T.Quaternion();
  function roller(b, far) { let k = 0, n = 0; do { k = Math.random() * N | 0; } while ((kind[k] || h[k] < .1 || far && Math.hypot(cx(k % NX) - P.x, cz(k / NX | 0) - P.z) < 2.2 || !far && Math.hypot(cx(k % NX) - BIN[0], cz(k / NX | 0) - BIN[1]) < 1.1) && n++ < 60); const u = Math.random(); b.on = n < 60; b.x = cx(k % NX); b.z = cz(k / NX | 0); b.s = b.s0 = u > .985 ? .24 + Math.random() * .16 : .018 + u * u * u * .15; b.vx = b.vz = 0; b.q = b.q || new T.Quaternion(); b.y = h[k]; b.ph = Math.random() * 7; }
  function rollers() { RB.length = 0; for (let i = 0; i < NR; i++) { const b = {}; roller(b); RB.push(b); rolls.setColorAt(i, C1.set(theme[1]).multiplyScalar(.72 + Math.random() * .42)); } rolls.instanceColor.needsUpdate = true; }
  function rollStep(dt, r, t) {   // 바람은 매장을 훑는 물결
    const pw = power(), lf = Math.sqrt(left()), sp = Math.hypot(P.vx, P.vz);
    RB.forEach((b, i) => { if (!b.on) { if (i < NR * lf && Math.random() < dt * .25) roller(b, 1); return; }
      const e = .06, y = surf(b.x, b.z), gx = surf(b.x + e, b.z) - surf(b.x - e, b.z), gz = surf(b.x, b.z + e) - surf(b.x, b.z - e), w = Math.max(0, Math.sin(b.x * .9 + b.z * .5 - t * 1.1 + b.ph * .12)) * (calm ? .2 : 1), lt = .05 / (b.s + .04);
      b.vx += ((.55 * w * lt - gx * 9) - b.vx * 1.5) * dt; b.vz += ((.2 * w * lt * Math.sin(t * .37 + b.ph) - gz * 9) - b.vz * 1.5) * dt;
      const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz) || 1e-4; if (d < r + b.s && Math.abs(y - P.y) < .5) { if (!full) { const v0 = b.s * b.s * b.s; b.s -= dt * pw * (.32 + r * .5) * (b.s < .07 ? 3 : 1); const v1 = b.s > .012 ? b.s * b.s * b.s : 0, n = (v0 - v1) * 4.2 * AM; takeBag(n, n * price() * .14); if (Math.random() < .3) puff(b.x, y + b.s, b.z, .012 + Math.random() * .012, 0); if (!v1) { b.on = 0; if (b.s0 > .2) { SND.find(); say('왕먼지 해치웠다!', 1); earn(b.s0 * b.s0 * b.s0 * 4.2 * AM * price() * .5); } } } const c = b.s + .07; if (d < c) { const u = (c - d) / d; b.x += dx * u * .6; b.z += dz * u * .6; b.vx += dx / d * sp * dt * 9; b.vz += dz / d * sp * dt * 9; } }
      const ox = b.x, oz = b.z; if (move(b, b.x + b.vx * dt, b.z + b.vz * dt, Math.min(.09, b.s))) { b.vx *= .6; b.vz *= .6; } const mx = b.x - ox, mz = b.z - oz, l = Math.hypot(mx, mz); if (l > 1e-5) b.q.premultiply(DQ.setFromAxisAngle(AX.set(mz / l, 0, -mx / l), l / b.s)); b.y += (y - b.y) * Math.min(1, dt * 14); if (y < .004 && i > NR * lf) { b.s -= dt * .02; if (b.s < .012) b.on = 0; } });
  }
  function drawRolls() { RB.forEach((b, i) => rolls.setMatrixAt(i, b.on ? M4.compose(V1.set(b.x, b.y + b.s * .75, b.z), b.q, V2.setScalar(b.s)) : HIDE)); rolls.instanceMatrix.needsUpdate = true; }

  // ---- 소품: 쓰레기통 · 도구 · 봉투 · 로봇 · 분실물 · 금먼지 ----
  const grp = (p = mine) => { const g = new T.Group(); p.add(g); return g; }, mesh = (g, m, x, y, z, p) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); p.add(q); return q; }, bx = (w, a, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, a, d), m, x, y, z, p), cy = (a, b, l, m, x, y, z, p, n = 20) => mesh(new T.CylinderGeometry(a, b, l, n), m, x, y, z, p);
  const mk = mat('#17181a', { roughness: .5 }), pk = mat('#ff5c9d', { roughness: .55 }), wh = mat('#f5f4f1', { roughness: .5 }), yl = mat('#ffd23f', { roughness: .5 }), st = mat('#b9bec6', { roughness: .3, metalness: .5 }), vi = mat('#7f63d9', { roughness: .5 });
  BINS.forEach((b) => { for (let t = 0; t < 400 && !freeAt(b[0], b[1]); t++) { b[0] += Math.cos(t * 2.4) * t * .004; b[1] += Math.sin(t * 2.4) * t * .004; } });
  const bins = BINS.map((b) => { const g = grp(); g.scale.setScalar(K * 1.15); g.position.set(b[0], 0, b[1]); cy(.4, .33, .82, pk, 0, .41, 0, g, 28); cy(.43, .43, .08, mk, 0, .84, 0, g, 28); const lid = grp(g); lid.position.set(0, .88, -.4); cy(.42, .42, .06, pk, 0, .02, .4, lid, 28); cy(.07, .07, .06, mk, 0, .07, .4, lid); [-1, 1].forEach((s) => { const c = bx(.34, .06, .012, mk, 0, .46, .372, g); c.rotation.z = s * .5; });
    const pole = cy(.02, .02, 2.6, mk, 0, 2.2, -.4, g, 8), fl = bx(.7, .42, .02, pk, .36, 3.25, -.4, g); fl.renderOrder = 1; return { g, lid, open: 0, at: b }; });
  const binN = () => 1 + L('bins'), nearBin = () => { let m = 1e9, b = bins[0]; for (let i = 0; i < binN(); i++) { const d = Math.hypot(P.x - BINS[i][0], P.z - BINS[i][1]); if (d < m) { m = d; b = bins[i]; } } b.d = m; return b; };
  const ring = mesh(new T.RingGeometry(.3, .325, 48), new T.MeshBasicMaterial({ color: '#ff5c9d', transparent: true, opacity: .8, depthWrite: false }), BIN[0], .01, BIN[1], mine); ring.rotation.x = -Math.PI / 2;
  const rig = grp(); rig.scale.setScalar(K); const back = grp(rig), hand = grp(rig), KIT = [];
  { const a = grp(hand); [-1, 1].forEach((s) => { const m = mesh(new T.SphereGeometry(.085, 14, 10), wh, s * .2, .55, .34, a); m.scale.y = .8; }); KIT.push(a); }
  { const a = grp(hand); const p = cy(.022, .022, 1.15, yl, .1, .72, .42, a); p.rotation.x = -.42; const b = bx(.5, .1, .12, mk, .1, .24, .68, a); b.rotation.x = -.42; const c = bx(.54, .22, .1, mat('#e8c26a'), .1, .11, .74, a); c.rotation.x = -.42; KIT.push(a); }
  { const a = grp(hand); const p = cy(.024, .024, 1.2, st, .08, .7, .45, a); p.rotation.x = -.5; bx(.95, .07, .2, vi, .08, .1, .78, a); for (let i = 0; i < 15; i++) { const t = cy(.03, .035, .2, wh, .08 - .43 + i * .061, .07, .88, a, 6); t.rotation.x = -1.1; } KIT.push(a); }
  { const a = grp(hand); const p = cy(.032, .032, 1.05, st, .1, .55, .5, a); p.rotation.x = -.62; bx(.72, .12, .24, pk, .1, .09, .86, a); const c = new T.CatmullRomCurve3([[.1, .98, .2], [.36, 1.12, 0], [.34, .95, -.3], [.05, .8, -.36]].map((v) => new T.Vector3(...v))); a.add(new T.Mesh(new T.TubeGeometry(c, 30, .035, 8), mk)); cy(.15, .15, .36, pk, 0, .66, -.36, a, 24); cy(.155, .155, .05, mk, 0, .86, -.36, a, 24); KIT.push(a); }
  let twist; { const a = grp(hand); const c = cy(.13, .44, .56, mat('#5b7dff', { roughness: .3, transparent: true, opacity: .8, side: T.DoubleSide }), 0, .3, .8, a, 30); c.rotation.x = -.12; twist = c; for (let i = 0; i < 4; i++) { const t = mesh(new T.TorusGeometry(.39 - i * .075, .018, 8, 30), wh, 0, -.2 + i * .14, 0, c); t.rotation.x = Math.PI / 2 + .12; } const q = new T.CatmullRomCurve3([[0, .56, .77], [.24, .95, .4], [.26, .92, -.15], [.05, .8, -.36]].map((v) => new T.Vector3(...v))); a.add(new T.Mesh(new T.TubeGeometry(q, 30, .042, 10), mk)); cy(.17, .17, .4, vi, 0, .66, -.38, a, 24); cy(.175, .175, .06, yl, 0, .88, -.38, a, 24); KIT.push(a); }
  const pan = grp(rig), panM = mat('#fff'); [pk, st].forEach((m, i) => { const g = grp(pan); if (!i) { bx(.42, .02, .34, m, 0, 0, 0, g); [-1, 1].forEach((s) => bx(.02, .1, .34, m, s * .21, .05, 0, g)); bx(.42, .1, .02, m, 0, .05, -.17, g); const c = cy(.02, .02, .3, mk, 0, .06, -.3, g); c.rotation.x = Math.PI / 2; } else cy(.22, .16, .34, m, 0, .1, 0, g, 24); }); const heap = mesh(lump, panM, 0, .04, 0, pan);
  const sack = mesh(new T.SphereGeometry(.3, 24, 18), mat('#3b3d46', { roughness: .45 }), 0, .55, -.42, back); const knot = mesh(new T.ConeGeometry(.08, .16, 12), mk, 0, .3, 0, sack); knot.rotation.x = Math.PI;
  const shade = mesh(new T.CircleGeometry(.42, 28), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .2, depthWrite: false }), 0, .02, 0, mine); shade.scale.setScalar(K); shade.rotation.x = -Math.PI / 2;
  const arrow = grp(); arrow.scale.setScalar(K * 1.2); { const m = new T.MeshBasicMaterial({ color: '#ff5c9d', toneMapped: false }); const s = new T.Shape(); s.moveTo(0, .26); s.lineTo(.2, -.12); s.lineTo(0, -.03); s.lineTo(-.2, -.12); const q = mesh(new T.ShapeGeometry(s), m, 0, 0, 0, arrow); q.rotation.x = Math.PI / 2 - .75; m.side = T.DoubleSide; m.depthTest = false; q.renderOrder = 9; }
  const robots = []; function robot() { const g = grp(), i = robots.length; g.scale.setScalar(K * 1.3); cy(.27, .29, .13, wh, 0, .1, 0, g, 30); cy(.12, .12, .03, [pk, yl, vi][i % 3], 0, .175, 0, g, 24); [-1, 1].forEach((s) => { const b = bx(.13, .018, .006, mk, 0, .115, .283, g); b.rotation.z = s * .5; }); const r = { g, x: BIN[0] - .3 + i * .09, z: BIN[1] - .15, a: 0, tx: null, tz: 0, w: 0 }; robots.push(r); }
  let hid = []; function hide(got) { hid.forEach((q) => mine.remove(q.g)); hid = []; const r = rnd(G.day * 331 + 9); for (let i = 0; i < 5; i++) { let k = 0, n = 0; do { k = r() * N | 0; } while ((kind[k] || h[k] < .3 && !got) && n++ < 400); const g = grp(), c = ['#ffd23f', '#ff5c9d', '#5b7dff', '#4ccf9a', '#ff8a3d'][i]; const m = mat(c, { roughness: .25, metalness: .3, emissive: c, emissiveIntensity: .35 }); if (i % 2) mesh(new T.TorusGeometry(.1, .035, 10, 24), m, 0, 0, 0, g); else { const b = cy(.13, .13, .04, m, 0, 0, 0, g, 24); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, d]) => cy(.018, .018, .045, mk, a * .04, 0, d * .04, g, 8)); b.rotation.set(0, 0, 0); } g.scale.setScalar(K * 1.5); g.rotation.x = .9; g.position.set(cx(k % NX), .07, cz(k / NX | 0)); const q = { g, k, got: got && got[i], id: LOST[((G.day - 1) * 5 + i) % LOST.length] }; g.visible = !q.got; hid.push(q); } }
  const gold = { g: grp(), on: 0, x: 0, z: 0, a: 0, next: 35, hop: 0 }; { const m = mat('#ffcf3f', { emissive: '#ffb400', emissiveIntensity: .45 }), b = mesh(lump, m, 0, .24, 0, gold.g); b.scale.setScalar(.22); [-1, 1].forEach((s) => { const e = mesh(lump, m, s * .09, .52, -.02, gold.g); e.scale.set(.05, .16, .05); mesh(new T.SphereGeometry(.028, 10, 8), mk, s * .08, .27, .2, gold.g); }); gold.g.scale.setScalar(K * 1.5); gold.g.visible = false; }

  // ---- 상태 ----
  let bagN = 0, bagC = 0, full = false, over = false, on = true, started = false, combo = 0, comboT = 0, gustT = 0, gustV = 0, shake = 0, unload = 0, coinShow = G.coin, winT = -1, dumpI = 0, sinceSave = 0, spent = 0;
  const P = { x: BIN[0] - .38, y: 0, z: BIN[1] - .1, a: Math.PI, vx: 0, vz: 0, step: 0, cheer: 0 };
  const power = () => .5 * val('tool') * mul() * lostMul() / dayHard, price = () => val('deal') * mul() * dayVal, left = () => sum / sum0;

  // 한 자리 파기: (x, z)에서 반지름 r, 힘 p(초당 깊이) → [먼지 수, 단추]
  const out = [0, 0];
  function dig(x, z, r, p, dt, vis) {
    out[0] = out[1] = 0; const R2 = r + .3, a = ci(x - R2), b = ci(x + R2), c = cj(z - R2), d = cj(z + R2), pr = price();
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
      const k = j * NX + i, u = Math.hypot(cx(i) - x, cz(j) - z); if (u > R2) continue; if (cov[k] > 0) cov[k] = Math.max(0, cov[k] - dt * (u < r ? 6 : 2.4 * (1 - (u - r) / .3)) * Math.min(4, .6 + p)); if (u > r || h[k] <= 0) continue;
      let q = p * dt * (1.15 - .5 * u / r) * (h[k] < .06 ? 2 : 1), g = 0, v = 0; while (q > 1e-7 && h[k] > 0) { const t = hard(h[k]), lo = ZONE[t][0], can = q / ZONE[t][1], w = Math.min(can, h[k] - lo + (t < 2 ? 1e-5 : 0)); h[k] -= w; g += w; v += w * ZONE[t][2]; q -= w * ZONE[t][1]; } if (h[k] < .004) { g += h[k]; h[k] = 0; }
      out[0] += g * VOL; out[1] += g * VOL * v / Math.max(g, 1e-9) * pr * .1; if (vis && g > 0 && Math.random() < vis) puff(cx(i), h[k] + .02, cz(j), .01 + Math.random() * .02, 0);
    }
    if (out[0]) { wake(ci(x), cj(z)); if (r > .3) for (let j = c; j <= d; j += 8) for (let i = a; i <= b; i += 8) wake(i, j); }
    return out;
  }
  // 무너져 내리기: 가파른 곳은 낮은 쪽으로 흘러서 가구 밑 먼지도 밖으로 나옴
  let par = 0; function slump(dt) {
    par ^= 1; const lim = .044, f = Math.min(.24, dt * 9), dr = dt * (.16 + .6 * Math.min(1, power())); let gc = 0;
    for (let q = 0; q < hot8.length; q++) {
      if (!hot8[q]) continue; hot8[q]--; const a = q % TX * TS, b = (q / TX | 0) * TS; let mv = 0;
      for (let j = b; j < Math.min(NZ, b + TS); j++) for (let i = a + ((a + j + par) & 1); i < Math.min(NX, a + TS); i += 2) {
        const k = j * NX + i; if (kind[k] === 2 || h[k] <= 0) continue;
        if (i + 1 < NX) mv += flow(k, k + 1, lim, f); if (i > 0) mv += flow(k, k - 1, lim, f); if (j + 1 < NZ) mv += flow(k, k + NX, lim, f); if (j > 0) mv += flow(k, k - NX, lim, f);
        // 가구 밑에 남은 먼지는 옆 바닥이 깨끗해지면 저절로 빠짐
        if (kind[k] === 1 && h[k] < .5 && i > 0 && j > 0 && i < NX - 1 && j < NZ - 1 && Math.min(h[k - 1] + (kind[k - 1] === 2), h[k + 1], h[k - NX] + (kind[k - NX] === 2), h[k + NX]) <= .004) { const w = Math.min(h[k], dr * 2); h[k] -= w; gc += w * ZONE[hard(h[k])][2]; if (h[k] < .004) h[k] = 0; mv += .01; }
      }
      if (mv > .002) wake(a, b);
    }
    if (gc) earn(gc * VOL * price() * .1);
  }
  function flow(a, b, lim, f) { if (kind[b] === 2) return 0; const d = h[a] - h[b]; if (d <= lim) return 0; const w = (d - lim) * f; h[a] -= w; h[b] += w; return w; }
  function earn(c) { G.coin += c; G.all += c; }
  function takeBag(n, c) {
    if (!n) return; G.n += n * Math.pow(3, G.day - 1); if (L('pipe')) { earn(c); return; }
    const cap = val('bag'), room = cap - bagN; if (n >= room) { const f = Math.max(0, room / n); bagN = cap; bagC += c * f; if (!full) { full = true; say('꽉 찼어요. 분홍 깃발로 가서 비우세요'); SND.no(); } } else { bagN += n; bagC += c; }
  }
  function freeAt(x, z) { return !solid.some((s) => x > s[0] - .09 && x < s[2] + .09 && z > s[1] - .09 && z < s[3] + .09); }
  const nearS = new Uint8Array(N); for (let k = 0; k < N; k++) { const x = cx(k % NX), z = cz(k / NX | 0); nearS[k] = solid.some((s) => x > s[0] - .16 && x < s[2] + .16 && z > s[1] - .16 && z < s[3] + .16) ? 1 : 0; }
  function move(q, nx, nz, rad) {   // 벽에 비비며 미끄러지기
    nx = Math.max(-EX + .1, Math.min(EX - .1, nx)); nz = Math.max(-Z.RZ + .2, Math.min(EZ - .1, nz)); let hitw = 0; if (rad < .1 && !nearS[cj(nz) * NX + ci(nx)]) { q.x = nx; q.z = nz; return 0; }
    for (let t = 0; t < 2; t++) for (const s of solid) { const ax = Math.max(s[0], Math.min(s[2], nx)), az = Math.max(s[1], Math.min(s[3], nz)), dx = nx - ax, dz = nz - az, d = Math.hypot(dx, dz); if (d >= rad) continue; hitw = 1; if (d > 1e-5) { nx = ax + dx / d * rad; nz = az + dz / d * rad; } else { const e = [nx - s[0], s[2] - nx, nz - s[1], s[3] - nz], m = e.indexOf(Math.min(...e)); if (m === 0) nx = s[0] - rad; else if (m === 1) nx = s[2] + rad; else if (m === 2) nz = s[1] - rad; else nz = s[3] + rad; } }
    q.x = nx; q.z = nz; return hitw;
  }

  // ---- 조작 ----
  const down = new Set(), CODE = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }; let ptr = null; const stick = $('.dust-st');
  const kd = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; const c = CODE[e.code]; if (c) { down.add(c); e.preventDefault(); if (!started) begin(); return; } if (e.code === 'Space') { e.preventDefault(); if (!started) begin(); else if (!e.repeat) gust(); return; } if (e.code === 'Enter' && !$('.ducard').hidden && !/BUTTON|A/.test(document.activeElement.tagName)) { const b = $('.ducard .go'); b && b.click(); return; } const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (n && started) { const k = shown()[n[1] - 1]; if (k) buy(k); } };
  const ku = (e) => { const c = CODE[e.code]; if (c) down.delete(c); }, blur = () => { down.clear(); ptr = null; look.id = null; stick.hidden = true; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); const vis = () => { if (document.hidden) { blur(); SND.hum(0, 0); save(); } }; document.addEventListener('visibilitychange', vis); addEventListener('pagehide', save);
  // 시점: 천호 어깨 너머. 마우스로 끌거나 화면 오른쪽을 끌면 둘러보기, 왼쪽을 끌면 걷기
  const cv = R.domElement, look = { yaw: Math.PI, pit: .3, id: null, x: 0, y: 0 }; cv.style.cursor = 'grab';
  const turn = (dx, dy, k) => { look.yaw -= dx * k; look.pit = Math.max(.08, Math.min(1.1, look.pit + dy * k * .7)); };
  cv.addEventListener('pointerdown', (e) => { if (!started) return; cv.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse' || e.offsetX > W() * .55 || ptr) { if (look.id == null) { look.id = e.pointerId; look.x = e.offsetX; look.y = e.offsetY; cv.style.cursor = 'grabbing'; } return; } ptr = { id: e.pointerId, x: e.offsetX, y: e.offsetY, cx: e.offsetX, cy: e.offsetY }; stick.hidden = false; stick.style.transform = `translate(${ptr.x}px,${ptr.y}px)`; stick.firstChild.style.transform = ''; });
  cv.addEventListener('pointermove', (e) => { if (look.id === e.pointerId) { turn(e.offsetX - look.x, e.offsetY - look.y, e.pointerType === 'mouse' ? .0052 : .0075); look.x = e.offsetX; look.y = e.offsetY; return; } if (!ptr || ptr.id !== e.pointerId) return; ptr.cx = e.offsetX; ptr.cy = e.offsetY; let dx = ptr.cx - ptr.x, dy = ptr.cy - ptr.y; const d = Math.hypot(dx, dy); if (d > 46) { ptr.x += dx / d * (d - 46); ptr.y += dy / d * (d - 46); dx *= 46 / d; dy *= 46 / d; stick.style.transform = `translate(${ptr.x}px,${ptr.y}px)`; } stick.firstChild.style.transform = `translate(${dx}px,${dy}px)`; });
  const pu = (e) => { if (look.id === e.pointerId) { look.id = null; cv.style.cursor = 'grab'; } if (ptr && ptr.id === e.pointerId) { ptr = null; stick.hidden = true; } }; cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  const want = [0, 0]; function steer(dt) { let x = (down.has('r') ? 1 : 0) - (down.has('l') ? 1 : 0), y = (down.has('d') ? 1 : 0) - (down.has('u') ? 1 : 0); if (!x && !y && ptr) { x = (ptr.cx - ptr.x) / 46; y = (ptr.cy - ptr.y) / 46; if (Math.hypot(x, y) < .15) x = y = 0; } const d = Math.hypot(x, y); if (d) { x /= d; y /= d; if (look.id == null) look.yaw -= x * (y > .3 ? -.6 : 1) * 2.7 * dt; } const c = Math.cos(look.yaw), q = Math.sin(look.yaw); want[0] = -y * q - x * c; want[1] = -y * c + x * q; if (!d) want[0] = want[1] = 0; }

  function gust() { const n = L('gust'); if (!n || gustT > 0 || over) return; gustT = 8 - n * .7; gustV = .0001; shake = calm ? 0 : .25; SND.gust(); const r = val('wide') * 2 + .22 + n * .05, k = dig(P.x, P.z, r, power() * (2 + n * .7), 1, .06); takeBag(k[0], k[1]); P.cheer = .5; }

  // ---- 화면 글자 ----
  const say = (t, big) => { const e = $('.dusay'); e.textContent = t; e.classList.toggle('big', !!big); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
  const ICON = { tool: '<path d="M14 3l7 7M11 6l7 7-8 8H4v-6z"/>', bag: '<path d="M9 3h6l-2 4h-2zM11 7c-5 3-7 7-7 10 0 3 2 4 8 4s8-1 8-4c0-3-2-7-7-10z"/>', wide: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', shoe: '<path d="M3 17V8l5 1 4 4 7 2c2 .6 2 2 2 4H3z"/><path d="M10 11l-2 2M13 13.5l-2 2"/>', gust: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.5 2.5 0 1 1-2 4"/>', bins: '<path d="M5 7h14l-1.5 14h-11zM3 7h18M9 7V4h6v3M10 11v6M14 11v6"/>', deal: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5v.01M14.5 9.5v.01M9.5 14.5v.01M14.5 14.5v.01" stroke-width="2.6" stroke-linecap="round"/>', robo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.5 7.5h13"/>', pipe: '<path d="M4 4h6v7a4 4 0 0 0 4 4h6v5M4 4v3M20 15v-3"/>' };
  const ic = (k) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const shown = () => KEYS.filter((k) => L(k) || G.all >= UP[k].c * .35 || k === 'tool' || k === 'bag');
  let shopSig = ''; const shop = $('.dushop');
  function drawShop() {
    const ks = shown(), sig = ks.map((k) => k + L(k)).join() + G.star; if (sig !== shopSig) { const had = shopSig ? shop.children.length : 99, sl = shop.scrollLeft; shopSig = sig;
      shop.innerHTML = ks.map((k, i) => { const u = UP[k], n = L(k), mx = u.m && n >= u.m, nm = k === 'tool' ? TOOLS[toolLv()][1] : k === 'bag' ? BAGS[bagLv()][1] : u.t; return `<button data-k="${k}"${mx ? ' class="mx"' : ''}><i>${ic(k)}</i><span><b>${nm}</b><small>${mx || k === 'robo' && !n || k === 'gust' && !n || k === 'pipe' ? u.d(n) : u.d(n) + ' → ' + (u.d(n + 1).replace(/^(힘|폭|빠르기|단추) /, ''))}</small></span><em>${mx ? '끝' : won(cost(k, n))}</em><kbd>${i + 1}</kbd></button>`; }).join(''); shop.scrollLeft = sl; if (ks.length > had) { const b = shop.lastChild; calm || b.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 280); } }
    [].forEach.call(shop.children, (b) => { const k = b.dataset.k, u = UP[k], mx = u.m && L(k) >= u.m, ok = !mx && G.coin >= cost(k, L(k)); if (b._ok !== ok) { b._ok = ok; b.classList.toggle('ok', ok); b.setAttribute('aria-disabled', ok ? 'false' : 'true'); } const f = mx ? 0 : Math.min(1, G.coin / cost(k, L(k))); if (Math.abs((b._f || 0) - f) > .004 || f === 1 && b._f !== 1) { b._f = f; b.style.setProperty('--f', (f * 100).toFixed(1) + '%'); } });
  }
  function buy(k) {
    const u = UP[k], n = L(k); if (over || u.m && n >= u.m) return false; const c = cost(k, n); if (G.coin < c) { SND.no(); return false; } const t0 = toolLv(), b0 = bagLv(); G.coin -= c; spent += c; G.lv[k] = n + 1; SND.buy(); if (k === 'robo') robot(); if (k === 'tool' && toolLv() !== t0) { kit(); say(TOOLS[toolLv()][1] + ' 장만!', 1); P.cheer = 1; } else if (k === 'bag' && bagLv() !== b0) say(BAGS[bagLv()][1] + ' 장만!', 1); else if (!n && (k === 'robo' || k === 'gust' || k === 'pipe')) say(k === 'robo' ? '로봇청소기가 왔어요' : k === 'gust' ? '바람 훅! 스페이스바나 버튼을 누르세요' : '이제 알아서 비워져요', 1); if (k === 'pipe') { earn(bagC); bagN = bagC = 0; full = false; } if (k === 'bag') full = false; shopSig = ''; drawShop(); const b = shop.querySelector(`[data-k="${k}"]`); b && !calm && b.animate([{ transform: 'scale(.95)' }, { transform: 'none' }], 160); save(); return true;
  }
  shop.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && started) buy(b.dataset.k); if (b && e.detail) b.blur(); });
  const kit = () => { const n = toolLv(); KIT.forEach((g, i) => { g.visible = i === n; }); };
  $('.dugust').onclick = (e) => { gust(); e.currentTarget.blur(); }; const sb = $('.dusnd'), sdraw = () => { sb.textContent = SND.on ? '소리 켜짐' : '소리 꺼짐'; sb.setAttribute('aria-pressed', SND.on); }; sb.onclick = () => { SND.set(!SND.on); sdraw(); sb.blur(); }; sdraw();
  const put = (s, t) => { const e = $(s); if (e._t !== t) { e._t = t; e.textContent = t; } };
  function hud() {
    const l = left(), n = sum * VOL * Math.pow(3, G.day - 1), pc = Math.min(100, (1 - l) * 100); put('.dun', over ? '0' : won(n)); $('.dubar i').style.transform = `scaleX(${pc / 100})`; put('.dupc', (pc >= 99.95 && !over ? 99.9 : pc).toFixed(pc < 10 ? 2 : 1) + '%'); put('.dud', (over ? G.day - 1 : G.day) + '일째 · ' + theme[0]); put('.duco', won(coinShow)); const cap = val('bag'), auto = L('pipe'); $('.dubag').hidden = !!auto; put('.dubagt', won(bagN) + ' / ' + won(cap)); $('.dubag i').style.transform = `scaleX(${bagN / cap})`; $('.dubag').classList.toggle('full', full); const g = $('.dugust'); g.hidden = !L('gust') || over; g.style.setProperty('--g', Math.max(0, gustT / (8 - L('gust') * .7)) * 100 + '%'); drawShop();
  }
  const card = $('.ducard'), hush = (t) => { card.innerHTML = t; card.hidden = false; root.classList.add('idle'); };
  function intro() {
    const back0 = G.map && G.s0, touch = matchMedia('(pointer:coarse)').matches; started = false;
    hush(`<h2>먼지 대청소</h2><p>${back0 ? `${G.day}일째 청소를 이어서 해요.` : G.day > 1 ? `${G.day}일째, ${theme[0]}이에요. 별 ${G.star}개만큼 힘이 ${mul()}배예요.` : '매장이 먼지에 파묻혔어요.<br>주워서 비우고, 도구를 키워서 싹 치워 주세요.'}</p><ul class="duk">${touch ? '<li><kbd>왼쪽 끌기</kbd>걷기</li><li><kbd>오른쪽 끌기</kbd>둘러보기</li>' : '<li><kbd>방향키</kbd><kbd>W A S D</kbd>걷기</li><li><kbd>마우스 끌기</kbd>둘러보기</li><li><kbd>1</kbd>~<kbd>9</kbd>도구 키우기</li>'}</ul><button class="go">${back0 ? '이어서 청소하기' : '청소 시작'}</button>${G.day > 1 || back0 ? '<button class="re">처음부터 다시</button>' : ''}`);
    card.querySelector('.go').onclick = begin; const re = card.querySelector('.re'); if (re) re.onclick = () => { if (!re._k) { re._k = 1; re.textContent = '정말 지울까요? 한 번 더 누르면 처음부터'; return; } for (const k in G) delete G[k]; Object.assign(G, fresh()); setup(true); intro(); };
  }
  function begin() { if (started || over) return; started = true; card.hidden = true; root.classList.remove('idle'); SND.set(SND.on); say(bagN ? '이어서 해요' : '먼지를 주워서 분홍 깃발 쓰레기통에 비우세요', 0); }
  function finish() {
    over = true; winT = 0; RB.forEach((b) => { if (b.on && Math.random() < .5) puff(b.x, b.y, b.z, b.s * .6, 0); b.on = 0; }); full = false; sum = 0; h.fill(0); earn(bagC); bagN = bagC = 0; SND.hum(0, 0); SND.win(); P.cheer = 3; say('반짝반짝!', 1); gold.on = 0; gold.g.visible = false;
    const got = hid.filter((q) => q.got).length, mn = Math.floor(G.t / 60), sc = Math.floor(G.t % 60), hearts = o.hearts ? o.hearts(3) : 0, rec = { d: G.day, t: G.t, r: robots.length };
    G.star++; G.day++; const nx = DAYS[(G.day - 1) % DAYS.length]; G.coin = 0; G.all = 0; G.lv = {}; G.t = 0; delete G.map; delete G.s0; delete G.bag; delete G.hid; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {}
    setTimeout(() => { if (!on) return; hush(`<h2>매장이 깨끗해졌어요</h2><p>${mn ? mn + '분 ' : ''}${sc}초 걸렸어요. 분실물은 5개 중 ${got}개 찾았어요.${hearts ? `<br>하트 ${hearts}개를 받았어요.` : ''}</p><div class="dustar"><b>별 ${G.star}개</b><span>내일부터 힘과 단추가 ${mul()}배예요.<br>도구는 새로 장만해요.</span></div><button class="go">${G.day}일째 시작 · ${nx[0]}</button><a class="re" href="#/room">깨끗한 매장 둘러보기</a>`); card.querySelector('.go').onclick = () => { setup(true); card.hidden = true; root.classList.remove('idle'); started = true; say(G.day + '일째', 1); }; }, calm ? 300 : 2600);
    rec.lost = got; o.onWin && o.onWin(rec);
  }

  function setup(newDay) { panM.color.set(theme[2]);
    over = false; winT = -1; U.uW.value.z = -1; dayset(); [0, 1, 2].forEach((i) => U.uC.value[i].set(theme[i + 1])); pile(); bagN = bagC = 0; full = false; let hs = null; if (!newDay && G.map && G.s0) { const s = G.s0; if (unpack(G.map)) { sum0 = s; [bagN, bagC] = G.bag || [0, 0]; hs = G.hid; for (let k = 0; k < N; k++) if (!h[k]) cov[k] = 0; } }
    sum = 0; for (let k = 0; k < N; k++) sum += h[k]; robots.splice(0).forEach((r) => mine.remove(r.g)); for (let i = 0; i < L('robo'); i++) robot(); hide(hs); tuft(); rollers(); drawTufts(); kit(); P.x = BIN[0] - .38; P.z = BIN[1] - .1; P.y = 0; P.a = look.yaw = Math.PI; look.pit = .3; view.cy = 0; gold.on = 0; gold.next = 35; gustT = 0; coinShow = G.coin; shopSig = ''; dirtyTex(); hud();
  }

  // ---- 한 걸음 (dt초) ----
  let sfx = 0, tick = 0;
  function step(dt) {
    tick++; G.t += dt; gustT = Math.max(0, gustT - dt); steer(dt); const sp = val('shoe'), go = want[0] || want[1];
    const r = val('wide'), fx = P.x + Math.sin(P.a) * (.04 + r * .5), fz = P.z + Math.cos(P.a) * (.04 + r * .5), gy = surf(P.x, P.z), up = surf(P.x + want[0] * .1, P.z + want[1] * .1) - gy, slow = 1 - Math.min(.42, gy > .01 ? .12 + Math.max(0, up) * 3 : 0), k = Math.min(1, dt * 16);
    P.vx += (want[0] * sp * slow - P.vx) * k; P.vz += (want[1] * sp * slow - P.vz) * k; if (go) { let a = Math.atan2(want[0], want[1]) - P.a; a = Math.atan2(Math.sin(a), Math.cos(a)); P.a += a * Math.min(1, dt * 18); } move(P, P.x + P.vx * dt, P.z + P.vz * dt, .075); P.y += (Math.max(0, gy - .015) - P.y) * Math.min(1, dt * 16); const v = Math.hypot(P.vx, P.vz); P.step += dt * Math.min(v, 5) * 9;
    if (over) return;
    // 파기
    let act = 0; if (!full) { const d = dig(fx, fz, r, power(), dt, Math.min(.3, 1.4 / (r * r * 1257))); act = d[0]; if (act > 0) { takeBag(act, d[1]); comboT = .5; combo += dt * 14; if ((sfx -= dt) < 0) { sfx = .075; SND.pop(combo); } } } if ((comboT -= dt) < 0) combo = 0; SND.hum(act > 0 ? 1 : 0, toolLv());
    // 비우기
    const nb = nearBin(); if (nb.d < .36 && bagN > 0) { const cap = val('bag'), q = Math.min(bagN, Math.max(cap * dt * 2.4, 200 * dt)), c = bagC * q / bagN, B = nb.at, by = surf(B[0], B[1]) + .25; bagN -= q; bagC -= c; earn(c); full = false; nb.open = unload = .25; if (++dumpI % 3 === 0) { puff(P.x, P.y + .28, P.z, .012 + Math.random() * .014, 0, [B[0], by, B[1]]); if (dumpI % 6 === 0) { SND.coin(dumpI / 6 | 0); puff(B[0], by, B[1], .013, 1); } } if (bagN < 1) { earn(bagC); bagN = bagC = 0; save(); } }
    slump(dt); rollStep(dt, r, tick / 40);
    // 로봇
    robots.forEach((b) => { if (b.tx == null || (b.w -= dt) < 0) { let best = -1; for (let i = 0; i < 30; i++) { const k = Math.random() * N | 0; if (kind[k]) continue; const s = h[k] > 0 ? Math.min(h[k], .5) + .4 - .14 * Math.hypot(cx(k % NX) - b.x, cz(k / NX | 0) - b.z) : -1; if (s > best) { best = s; b.tx = cx(k % NX); b.tz = cz(k / NX | 0); } } b.w = 2.5 + Math.random() * 2; } const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz); if (d < .08) b.w = 0; else { let a = Math.atan2(dx, dz) - b.a; a = Math.atan2(Math.sin(a), Math.cos(a)); b.a += a * Math.min(1, dt * 7); const q = dig(b.x + Math.sin(b.a) * .05, b.z + Math.cos(b.a) * .05, .1 + r * .35, power() * .6, dt, .02); if (q[0]) { earn(q[1]); G.n += q[0]; } const s = .7 + sp * .22; if (move(b, b.x + Math.sin(b.a) * s * dt, b.z + Math.cos(b.a) * s * dt, .09)) b.w -= dt * 3; } });
    // 분실물
    hid.forEach((q) => { if (q.got) return; const d = Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z); if (h[q.k] < .12 && d < Math.max(.28, r * 1.2)) { q.got = 1; q.g.visible = false; if (!G.lost.includes(q.id)) G.lost.push(q.id); const c = Math.max(3000 * dayVal, G.all * .12); earn(c); SND.find(); P.cheer = 1; for (let i = 0; i < 14; i++) puff(q.g.position.x + Math.random() * .1, .06, q.g.position.z + Math.random() * .1, .012, 1); say(`${q.id} 찾았다! 단추 +${won(c)}`, 1); shopSig = ''; } });
    // 금먼지
    if (!gold.on) { if ((gold.next -= dt) < 0 && left() > .06) { let k = 0, n = 0; do { k = Math.random() * N | 0; } while ((kind[k] || Math.hypot(cx(k % NX) - P.x, cz(k / NX | 0) - P.z) > 1.9 || Math.hypot(cx(k % NX) - P.x, cz(k / NX | 0) - P.z) < .8) && n++ < 300); gold.on = 13; gold.x = cx(k % NX); gold.z = cz(k / NX | 0); gold.g.visible = true; say('금먼지가 나타났어요. 잡아요!'); } }
    else { gold.on -= dt; const dx = gold.x - P.x, dz = gold.z - P.z, d = Math.hypot(dx, dz); if (d < .2 + r * .5) { const c = Math.max(4000 * dayVal, G.all * .18); earn(c); gold.on = 0; SND.find(); say('금먼지 잡았다! 단추 +' + won(c), 1); P.cheer = 1; for (let i = 0; i < 22; i++) puff(gold.x + Math.random() * .14 - .07, surf(gold.x, gold.z) + .1, gold.z + Math.random() * .14 - .07, .014, 1); } else { if (d < 1) { const w = Math.atan2(dx, dz) + Math.sin(tick * .03) * .7; gold.a = w; if (move(gold, gold.x + Math.sin(w) * sp * .55 * dt, gold.z + Math.cos(w) * sp * .55 * dt, .08)) gold.a += 1; } gold.hop += dt * (d < 1 ? 13 : 6); } if (gold.on <= 0) { gold.on = 0; gold.g.visible = false; gold.next = 38 + Math.random() * 25; } }
    if (tick % 6 === 0) { sum = 0; for (let k = 0; k < N; k++) sum += h[k]; if (left() < .004) finish(); }
    if ((sinceSave += dt) > 8) { sinceSave = 0; save(); }
  }

  // ---- 그리기 ----
  const view = { x: P.x, y: .2, z: P.z, d: 3.4 }; cam.fov = 58; cam.near = .025; cam.far = 40; let last = 0, ratio = Math.min(devicePixelRatio || 1, 1.75), slowN = 0, fr = 0; R.setPixelRatio(ratio); bear.traverse((q) => { q.castShadow = false; }); bear.visible = false; bear.scale.multiplyScalar(K); bear.traverse((q) => { if (q.isInstancedMesh) q.count = 5; }); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; const sunI = Z.sun.intensity;
  S.fog = new T.FogExp2('#cfcac6', .02); S.background = new T.Color('#cfcac6');
  function size() { const w = W(), q = H(); if (!w || !q) return; R.setSize(w, q, false); cam.aspect = w / q; cam.updateProjectionMatrix(); }
  function pose(dt, t) {
    const v = Math.hypot(P.vx, P.vz), w = Math.min(1, v / 2), sw = Math.sin(P.step) * w, n = toolLv(), dug = combo > 0 ? 1 : 0; bear.position.set(P.x, P.y, P.z); bear.rotation.y = P.a; rig.position.set(P.x, P.y, P.z); rig.rotation.y = P.a; shade.position.set(P.x, P.y + .03, P.z);
    leg[0].rotation.x = sw * .7; leg[1].rotation.x = -sw * .7; const hold = n ? -1.05 : dug ? -1.1 + Math.sin(t * 22) * .5 : -sw * .6; arm[0].rotation.x = n ? hold : dug ? -1.1 - Math.sin(t * 22) * .5 : -sw * .6; arm[1].rotation.x = n ? hold : dug ? hold : sw * .6; bod.position.y = Math.abs(sw) * .05; bod.rotation.x = w * .1; bod.rotation.z = sw * .05;
    if (P.cheer > 0) { P.cheer = Math.max(0, P.cheer - dt); const c = Math.min(1, P.cheer); bod.position.y += Math.abs(Math.sin(P.cheer * 9)) * .14 * c; if (!n || over) { arm[0].rotation.z = -c * 2; arm[1].rotation.z = c * 2; } } else arm[0].rotation.z = arm[1].rotation.z = 0;
    hand.visible = !over; const g = KIT[n]; g.position.set(n ? -.3 : 0, bod.position.y, n ? .12 : 0); g.rotation.y = n === 1 && dug ? Math.sin(t * 15) * .38 : n === 2 && dug ? Math.sin(t * 10) * .16 : 0; const ws = Math.min(3.2, val('wide') / .13 * (n === 1 ? .8 : .55)); if (n < 3) g.scale.set(n ? Math.max(1, ws) : 1, 1, 1); else if (n === 3) g.children[1].scale.set(Math.max(1, ws), 1, 1); else twist.scale.set(Math.min(1.9, ws * .62), 1, Math.min(1.9, ws * .62)); if (n === 0) { g.children[0].position.z = .36 + (dug ? Math.sin(t * 22) * .12 : 0); g.children[1].position.z = .36 - (dug ? Math.sin(t * 22) * .12 : 0); g.visible = false; } if (n === 4) twist.rotation.y = t * 14;
    const f = bagN / val('bag'), bl = bagLv(), pv = bl < 2 && !L('pipe') && !over; pan.visible = pv; if (pv) { pan.children[0].visible = !bl; pan.children[1].visible = !!bl; pan.position.set(-.44, .56 + bod.position.y, .22); pan.rotation.set(-.15 + sw * .05, .25, 0); const q = Math.cbrt(f) * .24; heap.visible = f > .01; heap.scale.set(q, q * .8, q * .8); heap.position.y = bl ? .22 : .06; if (unload > 0) pan.rotation.x = 1; } const s = .32 + Math.cbrt(f) * .52; back.visible = bl > 1 && n < 3 && !L('pipe') && !over; unload = Math.max(0, unload - dt); sack.scale.set(s, s * (.94 + Math.sin(P.step * 2) * .03 * w), s * .9); sack.position.set(0, .62 + bod.position.y, -.3 - s * .16);
    const nb = nearBin(); bins.forEach((b, i) => { b.g.visible = i < binN() && !L('pipe'); b.g.position.y = surf(b.at[0], b.at[1]); b.lid.rotation.x += ((b.open > 0 ? -1.25 : 0) - b.lid.rotation.x) * Math.min(1, dt * 14); b.open = Math.max(0, b.open - dt); }); ring.position.set(nb.at[0], nb.g.position.y + .03, nb.at[1]); ring.visible = !L('pipe') && !over; ring.material.opacity = full ? .55 + Math.sin(t * 7) * .4 : .35; ring.scale.setScalar(full && !calm ? 1 + Math.sin(t * 7) * .06 : 1);
    robots.forEach((b) => { b.g.position.set(b.x, surf(b.x, b.z), b.z); b.g.rotation.y = b.a; if (over) { b.a += dt * 4; } });
    hid.forEach((q) => { if (!q.got) { q.g.rotation.y = t * 1.6; q.g.position.y = .07 + Math.sin(t * 3 + q.k) * .008; } }); if (gold.on) { gold.g.position.set(gold.x, surf(gold.x, gold.z) + Math.abs(Math.sin(gold.hop)) * .1, gold.z); gold.g.rotation.y = gold.a; }
    // 화살표: 꽉 차면 쓰레기통, 거의 끝나면 남은 먼지 쪽
    let to = null; if (full) to = nb.at; else if (!over && gold.on && Math.hypot(gold.x - P.x, gold.z - P.z) > .5) to = [gold.x, gold.z]; else if (!over && left() < .12) { if (!view.t || tick % 20 === 0) { let b = 1e9; view.t = null; for (let k = 0; k < N; k++) if (h[k] > .01 && kind[k] === 0) { const d = Math.hypot(cx(k % NX) - P.x, cz(k / NX | 0) - P.z) - h[k]; if (d < b) { b = d; view.t = [cx(k % NX), cz(k / NX | 0)]; } } } to = view.t; if (to && Math.hypot(to[0] - P.x, to[1] - P.z) < .4) to = null; }
    arrow.visible = !!to; if (to) { const a = Math.atan2(to[0] - P.x, to[1] - P.z), q = .34 + (calm ? 0 : Math.sin(t * 8) * .02); arrow.position.set(P.x + Math.sin(a) * q, P.y + .5, P.z + Math.cos(a) * q); arrow.rotation.y = a; arrow.scale.setScalar(K * (.95 + val('wide') * .7)); }
    FL.forEach((f, i) => { if (f.t > 1.5) return; f.t += dt / f.d; if (f.t >= 1) { fly.setMatrixAt(i, HIDE); f.t = 9; return; } const e = f.t * f.t, b = f.to || [P.x - Math.sin(P.a) * .08, P.y + .18, P.z - Math.cos(P.a) * .08], y = f.a[1] + (b[1] - f.a[1]) * e + Math.sin(f.t * Math.PI) * .13; fly.setMatrixAt(i, M4.compose(V1.set(f.a[0] + (b[0] - f.a[0]) * e, y, f.a[2] + (b[2] - f.a[2]) * e), Q.setFromEuler(E3.set(f.r + f.t * 5, f.r, 0)), V2.setScalar(f.s * (1.15 - e * .7)))); }); fly.instanceMatrix.needsUpdate = true;
  }
  function camera(dt, snap) {
    const ph = W() < 760, w = Math.min(1.5, val('wide')), idle = !started && !over, D = idle ? 2.1 : over ? 2.6 : (ph ? .78 : .62) + w * .85, q = Math.min(1, dt * 3), k = snap ? 1 : Math.min(1, dt * 14); if (over && !calm) look.yaw += dt * .35;   // 솔이 넓어지면 시야도 넓어짐
    view.x += (P.x - view.x) * k; view.z += (P.z - view.z) * k; view.y += (P.y - view.y) * (snap ? 1 : Math.min(1, dt * 9)); view.d += (D - view.d) * (snap ? 1 : q); const pit = over ? .5 : idle ? .2 : look.pit + w * .12;
    shake = Math.max(0, shake - dt); const s = shake * .06, r = () => s ? (Math.random() - .5) * s : 0, fx = Math.sin(look.yaw), fz = Math.cos(look.yaw), hy = view.y + .3; let d = view.d * Math.cos(pit), x = view.x - fx * d, z = view.z - fz * d, y = hy + view.d * Math.sin(pit);
    x = Math.max(-EX + .06, Math.min(EX - .06, x)); z = Math.max(-Z.RZ + .1, Math.min(idle ? 9 : EZ - .06, z)); y = Math.max(y, surf(x, z) + .16, surf((x + view.x) / 2, (z + view.z) / 2) + .1); view.cy = snap || !view.cy ? y : view.cy + (y - view.cy) * Math.min(1, dt * 10);
    cam.position.set(x + r(), view.cy + r(), z + r()); const f = .5 + view.d * .35; cam.lookAt(view.x + fx * f, hy + .04, view.z + fz * f); cam.setViewOffset(W(), H(), !ph && !card.hidden ? W() * .13 : 0, H() * (ph ? (idle ? .2 : 0) : .07), W(), H()); U.uB.value.set(P.x, P.y + .2, P.z, .17 + w * .1);
  }
  function light() { const p = over ? 1 : 1 - left(); Z.sun.intensity = sunI * (.62 + .38 * p); S.fog.density = .012 + .075 * (1 - p) * (1 - p); S.fog.color.set(theme[1]); S.background.set(theme[1]).lerp(C1.set('#f3eff8'), p * p); root.style.setProperty('--du', (1 - p).toFixed(3)); }
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden) { last = t; return; } const raw = Math.min(.25, (t - last) / 1000 || .016); last = t; fr++;
    let left0 = raw; if (started || over) while (left0 > 1e-4) { const d = Math.min(1 / 40, left0); step(d); left0 -= d; }
    if (winT >= 0) { winT += raw; U.uW.value.set(P.x, P.z, calm ? -1 : winT * 5); for (let k = 0; k < N; k++) if (cov[k] > 0) cov[k] = Math.max(0, cov[k] - raw * 1.6); if (winT > 3.4) U.uW.value.z = -1; }
    coinShow += (G.coin - coinShow) * Math.min(1, raw * 10); if (Math.abs(G.coin - coinShow) < 1) coinShow = G.coin; dirtyTex(); if (fr % 3 === 0) drawTufts(); drawRolls(); pose(raw, t / 1000); camera(raw); light(); if (fr % 4 === 0) hud(); if (fr === 3) { bear.visible = true; } R.render(S, cam);
    if (fr > 40) { slowN = raw > .026 ? slowN + 1 : Math.max(0, slowN - .5); if (slowN > 40 && ratio > .8) { ratio = Math.max(.8, ratio * .78); R.setPixelRatio(ratio); size(); slowN = 0; } }
  }
  setup(false); intro(); size(); camera(0, true); const ro = new ResizeObserver(size); ro.observe(el); requestAnimationFrame(frame);
  return { stop() { save(); on = false; ro.disconnect(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); removeEventListener('pagehide', save); document.removeEventListener('visibilitychange', vis); SND.stop(); fz.dispose(); tex.dispose(); Z.stop(); }, _: { look, surf, G, P, h, kind, step, buy, shown, cost, begin, gust, finish, setup, down, BIN, NX, NZ, cx, cz, val, L, robots, hid, gold, UP, BINS, get full() { return full; }, get over() { return over; }, get bag() { return [bagN, bagC]; }, left, R, freeAt, pause(v) { on = !v; } } };
}
