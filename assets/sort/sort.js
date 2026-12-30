// 옷 정리 게임 (#/sort). index.html의 renderSort()가 불러서 open()을 부름
// 섞인 옷을 같은 품목·색·소재·무늬·무드끼리 한 행거에 모음. 어느 행거에 모을지는 자유(이름표가 걸린 단계만 정해짐), 두 벌을 맞바꾸는 방식이라 막히는 일이 없음
import { draw, cover, swatch, NAME, GROUP, HUE } from './wear.js?v=196';

const RND = (seed) => { let s = (seed * 2654435761 >>> 0) % 2147483646 + 1; for (let i = 0; i < 5; i++) s = (s * 16807) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };

// ---- 단계 ---- g: 모을 것들(종류:값), c: 한 행거에 몇 벌, dec: 두 곳에 다 맞는 헷갈리는 옷, tag: 행거마다 이름표가 정해짐,
//               cov: 커버 씌운 옷, lock: 잠긴 행거, blind: 무엇끼리인지 안 알려 줌, grad: 색을 옅은 순서대로
export const LEVELS = [
  { g: 'g:top g:bot g:out', c: 3, tag: 1, nz: 0 }, { g: 'h:red h:blue h:yellow', c: 3, nz: 0 }, { g: 't:hood t:shirt t:pants', c: 4, nz: 0 }, { grad: 'blue pink green', c: 4, t: 'hood' },
  { g: 'p:check p:stripe p:daisy', c: 4, nz: 0 }, { g: 'm:denim m:fleece m:leather', c: 4, nz: 0 }, { g: 't:crew p:camo h:pink', c: 4, dec: 1 }, { g: 'd:street d:cute d:sport', c: 4, nz: 0 },
  { g: 'p:star p:tie p:camo p:check', c: 4, cov: 2, nz: .2 }, { grad: 'red orange yellow brown', c: 4, t: 'crew' }, { g: 't:hood m:denim p:stripe h:green', c: 4, dec: 2 }, { g: 'm:knit m:cord m:nylon m:fleece', c: 4, lock: 1, nz: .2 },
  { g: 'p:check m:leather t:shorts', c: 4, blind: 1, nz: .2 }, { g: 'd:vintage d:cute d:street d:sport', c: 4, cov: 3, nz: 0 }, { g: 't:puffer t:varsity t:zip t:shirt', c: 4, lock: 1, nz: .7 }, { grad: 'purple blue green gray', c: 5, t: 'puffer' },
  { g: 'h:gray p:daisy m:fleece t:pants', c: 4, dec: 3 }, { g: 'h:orange t:tee d:street p:camo', c: 4, blind: 1, nz: .3 }, { g: 'g:out p:star m:cord h:purple', c: 4, dec: 3, cov: 3 }, { grad: 'red pink purple blue', c: 5, t: 'zip' },
  { g: 't:hood t:pants m:denim p:check d:cute', c: 4, dec: 3 }, { g: 'm:nylon m:knit p:stripe p:tie h:red', c: 4, cov: 4, lock: 1 }, { g: 'g:bot d:vintage p:star m:leather', c: 4, blind: 1, dec: 1, nz: .3 }, { grad: 'pink red orange brown yellow', c: 4, t: 'pants' },
  { g: 'p:check p:stripe p:camo p:star p:daisy', c: 4, dec: 0, cov: 4, nz: .6 }, { g: 't:shirt h:blue m:cord p:daisy d:street', c: 4, dec: 4, lock: 1 }, { g: 'm:denim m:fleece m:leather m:nylon m:knit', c: 4, blind: 1, nz: .3 }, { grad: 'blue purple pink red orange', c: 4, t: 'tee' },
  { g: 't:varsity h:green p:tie d:sport m:fleece', c: 4, dec: 3, cov: 4, blind: 1 }, { g: 'g:out g:bot p:check m:knit d:cute h:gray', c: 4, dec: 4, cov: 4, lock: 1 }
];
const KIND = { g: '종류', t: '품목', h: '색깔', m: '소재', p: '무늬', d: '무드' };
function endless(n, daily) {
  const r = RND(n * 97 + 13), hard = daily ? 4 : 4 + (n % 3 === 0 ? 1 : 0);
  if (!daily && n % 5 === 0) return { grad: shuffle(r, Object.keys(HUE)).slice(0, 4).join(' '), c: 5, t: pick(r, ['hood', 'crew', 'zip', 'puffer', 'tee', 'shirt']) };
  const ks = shuffle(r, ['t', 'h', 'm', 'p', 'd', pick(r, ['t', 'p', 'm'])]), used = {}, g = [];
  for (const k of ks) { if (g.length >= hard) break; const v = pick(r, Object.keys(NAME[k]).filter((x) => !used[k + x])); used[k + v] = 1; g.push(k + ':' + v); }
  return { g: g.join(' '), c: 4, dec: 2 + (n % 3), cov: n % 2 ? 3 : 0, lock: n % 4 === 1 ? 1 : 0, blind: !daily && n % 4 === 3 ? 1 : 0, nz: .4 };
}

const has = (o, k, v) => k === 'g' ? GROUP[o.t] === v : o[k] === v;
function sane(o, kinds) {      // 어색하거나 헷갈리는 조합은 안 만듦
  const { t, m, p, d, h, s } = o, bot = GROUP[t] === 'bot';
  if (d && (m || p)) return false; if (m && p && !((m === 'knit' && /stripe|star/.test(p)) || (m === 'nylon' && /check|star/.test(p)))) return false;
  if (m === 'denim' && !(h === 'blue' || (h === 'gray' && s > 2))) return false; if (m === 'leather' && !((h === 'gray' && s === 4) || (/brown|red/.test(h) && s > 2))) return false; if (m === 'cord' && !(/brown|green|orange|red|yellow/.test(h) && s > 0 && s < 4)) return false;
  if (m && t === 'tee') return false; if (m && t === 'shirt' && !/denim|cord/.test(m)) return false; if (m && t === 'puffer' && !/leather|nylon/.test(m)) return false; if (m && t === 'varsity' && !/leather|cord/.test(m)) return false; if (m === 'knit' && !/crew|zip|hood|pants/.test(t)) return false; if (m === 'fleece' && h === 'gray' && s === 4) return false;
  if (m === 'nylon' && (t === 'crew' || s === 0)) return false; if (p && t === 'varsity') return false; if (p === 'camo' && !(/green|brown|gray/.test(h) && s < 4)) return false; if (p === 'tie' && s > 2) return false; if (p && s === 4 && p !== 'star' && p !== 'stripe') return false;
  if (p === 'check' && t === 'puffer') return false; if (d && (t === 'shirt' || t === 'puffer')) return false; if (d && d !== 'vintage' && (t === 'zip' || t === 'varsity')) return false;
  if (d === 'cute' && s > 1) return false; if (d === 'street' && s < 3) return false; if (d === 'vintage' && !(/brown|green|blue|yellow|orange/.test(h) && s > 0 && s < 3)) return false;
  if (kinds.h && /tie|camo/.test(p || '') && !(kinds.p)) return false;
  return true;
}
function build(L, seed) {
  const r = RND(seed), c = L.c; let goals, out = [];
  if (L.grad) {
    goals = L.grad.split(' ').map((h) => ({ k: 'h', v: h, grad: 1 }));
    goals.forEach((g, i) => { const ss = [0, 1, 2, 3, 4]; if (c === 4) ss.splice(pick(r, [0, 4]), 1); ss.forEach((s) => out.push({ t: L.t, h: g.v, s, goal: i })); });
  } else {
    goals = L.g.split(' ').map((x) => { const [k, v] = x.split(':'); return { k, v }; }); const kinds = {}; goals.forEach((g) => { kinds[g.k] = 1; }); const nz = L.nz == null ? .5 : L.nz, seen = {}, K = (k) => Object.keys(NAME[k]);
    let dec = L.dec || 0;
    goals.forEach((g, i) => { for (let j = 0; j < c; j++) { const wantD = dec > 0 && j > 0 && r() < .75; let o = null;
      for (let n = 0; n < 6000 && !o; n++) {
        const q = { t: pick(r, K('t')), h: pick(r, K('h')), s: Math.floor(r() * 5) }, x = r();
        if (x < nz * .4) q.m = pick(r, K('m')); else if (x < nz * .8) q.p = pick(r, K('p')); else if (x < nz) q.d = pick(r, K('d')); if (q.m && r() < .15) q.p = pick(r, K('p'));
        if (wantD && n < 3500) { const g2 = pick(r, goals); if (g2 !== g && g2.k !== 'g') q[g2.k] = g2.v; }
        if (g.k === 'g') q.t = pick(r, K('t').filter((t) => GROUP[t] === g.v)); else q[g.k] = g.v;
        if (g.k === 'm') { if (r() < .8) { delete q.p; } delete q.d; } if (g.k === 'p') { delete q.d; if (r() < .8) delete q.m; } if (g.k === 'd') { delete q.m; delete q.p; }
        if (!sane(q, kinds)) continue; const m = goals.filter((z) => has(q, z.k, z.v)).length, sig = [q.t, q.h, q.s, q.m, q.p, q.d].join();
        if (seen[sig] || m > 2 || (m === 2 && (!wantD || n >= 3500)) || (m === 1 && wantD && n < 3500)) continue; if (m === 2) dec--; seen[sig] = 1; q.goal = i; o = q;
      }
      if (!o) throw new Error('옷을 못 만듦 ' + g.k + ':' + g.v); out.push(o); } });
  }
  // 섞기: 처음부터 맞춰진 행거가 없고, 되도록 한 행거에 같은 게 두 벌을 넘지 않게
  const N = goals.length; let best = null, bv = 99, lock = -1;
  for (let n = 0; n < 300 && bv > 0; n++) { const a = shuffle(r, out.slice()); let v = 0; for (let i = 0; i < N; i++) { const m = {}; a.slice(i * c, i * c + c).forEach((o) => { m[o.goal] = (m[o.goal] || 0) + 1; }); v += Math.max(0, Math.max(...Object.values(m)) - Math.ceil(c / 2)); if (Math.max(...Object.values(m)) >= c) v += 20; }
    v += Math.max(0, Math.ceil(N * c * .7) - misplaced({ goals, rails: goals.map((g, i) => a.slice(i * c, i * c + c)) }, L)) * .3;
    if (L.lock) { let k = -1; for (let i = 0; i < N; i++) if (!a.slice(i * c, i * c + c).some((o) => o.goal === 0)) k = i; if (k < 0) v += 5; else if (v < bv) lock = k; } if (v < bv) { bv = v; best = a; } }
  const rails = []; for (let i = 0; i < N; i++) rails.push(best.slice(i * c, i * c + c));
  if (L.lock && lock >= 0 && !rails[lock].some((o) => o.goal === 0)) rails[lock].lock = 1;
  // 커버: 첫 번째 묶음에는 안 씌우고, 앞 묶음부터 두 벌씩 벗겨짐 → 언제나 정리할 수 있는 행거가 하나는 있음
  let cv = L.cov || 0, k = 1; for (let i = 1; i < N && cv > 0; i++) { const S = shuffle(r, out.filter((o) => o.goal === i && !rails.some((R) => R.lock && R.indexOf(o) >= 0))).slice(0, Math.min(2, cv)); S.forEach((o) => { o.cov = k; cv--; }); if (S.length) k++; }
  if (check({ goals, rails, c }, L).some((x) => x >= 0)) throw new Error('처음부터 맞춰짐');
  return { goals, rails, c };
}
// 행거마다 어떤 묶음이 맞춰졌는지(겹치면 서로 다른 묶음으로 나눠 줌)
function check(G, L) {
  const can = G.rails.map((R, i) => R.lock || R.some((o) => o.cov) ? [] : G.goals.map((g, j) => j).filter((j) => { const g = G.goals[j]; if (L.tag && j !== i) return false; if (!R.every((o) => has(o, g.k, g.v))) return false; if (!g.grad) return true; const s = R.map((o) => o.s), up = s.every((x, n) => !n || x > s[n - 1]), dn = s.every((x, n) => !n || x < s[n - 1]); return up || dn; }));
  const own = {}, res = can.map(() => -1), go = (i, seen) => can[i].some((j) => { if (seen[j]) return false; seen[j] = 1; if (own[j] == null || go(own[j], seen)) { own[j] = i; return true; } return false; });
  can.forEach((x, i) => { if (x.length) go(i, {}); }); Object.keys(own).forEach((j) => { res[own[j]] = +j; }); return res;
}
// 지금 상태에서 가장 덜 옮기는 행거↔묶음 짝
function assign(G, L) {
  const N = G.goals.length, w = G.rails.map((R) => G.goals.map((g, j) => R.filter((o) => o.goal === j).length)); if (L.tag) return G.goals.map((g, i) => i);
  let best = -1, res = null; const cur = [], used = {}; (function f(i, s) { if (i === N) { if (s > best) { best = s; res = cur.slice(); } return; } for (let j = 0; j < N; j++) if (!used[j]) { used[j] = 1; cur[i] = j; f(i + 1, s + w[i][j]); used[j] = 0; } })(0, 0); return res;
}
const misplaced = (G, L) => { const a = assign(G, L); let n = 0; G.rails.forEach((R, i) => R.forEach((o) => { if (o.goal !== a[i]) n++; })); return n; };

// ---- 소리: 옷걸이가 봉에 걸리는 소리와 종소리(파일 없이 만듦) ----
const SND = (() => {
  let ac = null, on = ls('dj_srsnd') !== '0'; const ctx = () => { if (!on) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; };
  const tone = (f, at, d, v, type, to) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .03); };
  const slide = (d, v) => { const a = ctx(); if (!a) return; const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(i / n * 3.14); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 1.4; g.gain.value = v; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); };
  const N = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
  return { get on() { return on; }, set on(v) { on = v; ls('dj_srsnd', v ? '1' : '0'); if (v) tone(880, 0, .3, .05); },
    up() { tone(2350, 0, .07, .035); tone(3520, .01, .05, .02); }, clink() { tone(1980, 0, .11, .045); tone(3140, .012, .09, .03); tone(4430, .02, .05, .014); slide(.09, .05); }, no() { tone(210, 0, .14, .05, 'triangle', 150); },
    rail(k) { slide(.34, .07); [0, 2, 4].forEach((d, i) => { tone(N[Math.min(8, k + d)], .05 + i * .075, .6, .06); tone(N[Math.min(8, k + d)] * 2, .05 + i * .075, .3, .016); }); }, open() { tone(420, 0, .2, .05, 'triangle', 900); slide(.24, .08); }, win() { [0, 2, 3, 4, 5, 7, 8].forEach((d, i) => { tone(N[d], i * .09, .9, .055); tone(N[d] * 1.5, i * .09, .5, .018); }); } };
})();
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

const CSS = `
.srt.stp {padding-bottom:0 !important;} .srt {display:flex; flex-direction:column; overflow:hidden !important; background:#f1ede6 !important; user-select:none; -webkit-user-select:none;}
.srt, .srt * {box-sizing:border-box;} .srt button {font-family:inherit; border-radius:0 !important; cursor:pointer;}
.srt .stop, .srt .secb {flex:none; position:relative;}
.srh {flex:none; display:flex; align-items:center; gap:10px 28px; padding:16px var(--ed) 12px;}
.srh h1 {margin:0; font-size:24px; font-weight:600; letter-spacing:-.04em; line-height:1.2; white-space:nowrap;} .srh h1 small {display:block; margin-bottom:2px; font-size:13px; font-weight:500; letter-spacing:-.01em; color:#5a5f69;}
.srg {flex:1; min-width:0; display:flex; flex-wrap:wrap; gap:6px;}
.srg span {display:flex; align-items:center; gap:8px; height:36px; padding:0 12px 0 4px; background:#fff; font-size:14px; font-weight:500; letter-spacing:-.02em; white-space:nowrap; transition:background .25s, color .25s;}
.srg canvas {width:28px; height:28px; display:block;} .srg .q {width:28px; line-height:28px; text-align:center; background:#0a0a0a; color:#fff; font-weight:600;}
.srg .on {background:#0a0a0a; color:#fff;} .srg .on.pop {animation:srpop .45s cubic-bezier(.3,1.7,.5,1);}
.srm {flex:none; font-size:14px; color:#5a5f69; white-space:nowrap;} .srm b {font-size:20px; font-weight:600; color:#0a0a0a;}
.srb {position:relative; flex:1; min-height:0; margin:0 var(--ed); touch-action:none;}
.srw {position:absolute; inset:0; background:#f1ede6 url(assets/street/brick.webp) 0 0 / 520px auto; opacity:.5; pointer-events:none; -webkit-mask-image:linear-gradient(#000 70%, transparent); mask-image:linear-gradient(#000 70%, transparent);}
.srl {position:absolute; left:0; top:0; z-index:1;} .srl.sl {z-index:4;} .srl::before {content:''; position:absolute; left:0; right:0; top:0; height:7px; background:#141318; box-shadow:0 9px 9px -4px rgba(30,20,40,.28); transition:background .3s;}
.srl i {position:absolute; top:-7px; width:9px; height:21px; background:#141318; transition:background .3s;} .srl i:first-child {left:0;} .srl i:nth-child(2) {right:0;}
.srl.ok::before, .srl.ok i {background:#ff5c9d;}
.srt em.tg {position:absolute; z-index:3; left:20px; top:-32px; height:28px; padding:0 11px 0 22px; background:#fff; color:#0a0a0a; font-style:normal; font-size:13px; font-weight:600; line-height:28px; letter-spacing:-.02em; white-space:nowrap; box-shadow:0 2px 5px rgba(30,20,40,.2); transform-origin:11px 50%; clip-path:polygon(9px 0, 100% 0, 100% 100%, 9px 100%, 0 50%);}
.srt em.tg::before {content:''; position:absolute; left:10px; top:11px; width:6px; height:6px; border-radius:50%; background:#f1ede6; box-shadow:inset 0 0 0 1.5px #8b8f97;}
.srl.ok em.tg {background:#ff5c9d;} .srl.ok em.tg.pop {animation:srtag .6s cubic-bezier(.3,1.5,.5,1);} .srl.near::after {content:'한 벌만 더'; position:absolute; right:20px; top:-28px; z-index:3; padding:0 9px; background:#ffd84a; font-size:12px; font-weight:600; line-height:24px;}
.srk {position:absolute; z-index:4; left:0; right:0; top:7px; bottom:0; display:grid; place-items:center; background:repeating-linear-gradient(90deg, rgba(20,19,24,.86) 0 5px, rgba(20,19,24,.34) 5px 22px); transition:transform .5s cubic-bezier(.6,0,.8,.4), opacity .4s .15s; transform-origin:50% 0;}
.srk b {padding:0 14px; background:#0a0a0a; color:#fff; font-size:13px; font-weight:600; line-height:38px; white-space:nowrap;} .srk.go {transform:scaleY(0); opacity:0;}
.srx {position:absolute; left:0; top:0; z-index:2; padding:0; border:0; background:none; touch-action:none; transition:transform .36s cubic-bezier(.3,1.25,.5,1); outline:none; -webkit-tap-highlight-color:transparent;}
.srx img {display:block; width:100%; height:auto; pointer-events:none; transform-origin:50% 5%; filter:drop-shadow(0 5px 4px rgba(40,25,50,.2)); transition:translate .18s, scale .18s;}
@media (hover:hover) { .srx:hover img {translate:0 -3px;} }
.srx.up {z-index:8;} .srx.up img {translate:0 -7px; scale:1.1; filter:drop-shadow(0 14px 10px rgba(40,25,50,.3));}
.srx.dr {z-index:9; transition:none; cursor:grabbing;} .srx.to img {scale:.9; filter:drop-shadow(0 0 0 #ff5c9d) drop-shadow(0 0 5px #ff5c9d);} .srx.lk {pointer-events:none;}
.srx:focus-visible img {outline:2px solid #1b6fe0; outline-offset:-2px;} .srx.sw img {animation:srsw .95s ease-out;} .srx.hi img {animation:srhi .7s ease-in-out infinite alternate;} .srx.nw img {animation:srnw .55s cubic-bezier(.3,1.5,.5,1);}
@keyframes srsw {0% {rotate:0deg;} 16% {rotate:var(--a,8deg);} 38% {rotate:calc(var(--a,8deg) * -.62);} 60% {rotate:calc(var(--a,8deg) * .34);} 80% {rotate:calc(var(--a,8deg) * -.14);} 100% {rotate:0deg;}}
@keyframes srhi {to {translate:0 -8px; scale:1.07; filter:drop-shadow(0 0 7px #ff3d8b);}} @keyframes srnw {0% {scale:.2 1;} 100% {scale:1;}} @keyframes srpop {40% {transform:scale(1.14);}} @keyframes srtag {0% {rotate:-70deg; opacity:0;} 60% {rotate:14deg; opacity:1;} 100% {rotate:0deg;}}
.srp {position:absolute; z-index:10; width:10px; height:10px; border-radius:50%; pointer-events:none; animation:srdot .75s cubic-bezier(.15,.7,.4,1) forwards;} @keyframes srdot {to {translate:var(--x) var(--y); scale:.2; opacity:0;}}
.srn {flex:none; display:flex; gap:6px; justify-content:center; padding:10px var(--ed) calc(16px + env(safe-area-inset-bottom));}
.srn button {height:48px; padding:0 20px; border:1px solid #0a0a0a; background:#fff; color:#0a0a0a; font-size:14px; font-weight:600; letter-spacing:-.02em; white-space:nowrap;} .srn button:disabled {opacity:.35; cursor:default;} .srn .dk {background:#0a0a0a; color:#fff;}
.srs {position:absolute; z-index:20; left:50%; bottom:calc(76px + env(safe-area-inset-bottom)); transform:translateX(-50%); padding:0 16px; background:#0a0a0a; color:#fff; font-size:14px; font-weight:500; line-height:42px; white-space:nowrap; pointer-events:none; transition:opacity .25s, translate .25s; opacity:0; translate:0 8px;} .srs.on {opacity:1; translate:0 0;}
.sro {position:absolute; inset:0; z-index:30; display:grid; place-items:center; padding:20px; background:rgba(20,16,26,.5); opacity:0; animation:srfd .25s forwards;} @keyframes srfd {to {opacity:1;}}
.srq {position:relative; width:100%; max-width:380px; max-height:100%; overflow:auto; background:#fff; color:#0a0a0a;}
.srq h2 {margin:0; font-size:24px; font-weight:600; letter-spacing:-.04em; line-height:1.25;} .srq p {margin:6px 0 0; font-size:14px; line-height:1.55; color:#3d3d42; word-break:keep-all;}
.srv {display:flex; align-items:flex-end; justify-content:center; height:190px; background:#ffd3e6; overflow:hidden;} .srv img {height:176px; width:176px; object-fit:contain; animation:srin .6s .15s cubic-bezier(.3,1.5,.5,1) both;} @keyframes srin {from {translate:0 100%;}}
.src {padding:20px 22px 22px;} .srz {display:flex; gap:4px; margin:0 0 12px;} .srz svg {width:34px; height:34px; fill:#e2e4e7;} .srz .on {fill:#ffc21a; animation:srpop .5s cubic-bezier(.3,1.7,.5,1) both;}
.sra {display:flex; gap:6px; margin-top:20px;} .sra button {flex:1; height:50px; padding:0 8px; border:1px solid #0a0a0a; background:#fff; color:#0a0a0a; font-size:14px; font-weight:600; white-space:nowrap;} .sra .dk {flex:1.5; background:#0a0a0a; color:#fff;}
.srx2 {position:absolute; right:0; top:0; width:52px; height:52px; border:0; background:none; display:grid; place-items:center; color:#0a0a0a;}
.srq.lv {max-width:520px;} .srq.lv .src {padding-top:24px;} .srd {display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; margin:18px 0 0; padding:14px 16px; border:0; background:#ffd3e6; color:#0a0a0a; text-align:left;} .srd b {display:block; font-size:16px; font-weight:600;} .srd small {font-size:13px; color:#3d2a36;}
.sri {display:grid; grid-template-columns:repeat(6, minmax(0,1fr)); gap:6px; margin-top:14px;} .sri button {height:62px; padding:0; border:0; background:#f1f2f4; color:#0a0a0a; font-size:17px; font-weight:600;} .sri button small {display:block; margin-top:3px; font-size:11px; line-height:12px; letter-spacing:0; color:#c98a00; height:12px;} .sri button:disabled {color:#b4b8bf; cursor:default;} .sri .now {background:#0a0a0a; color:#fff;} .sri .now small {color:#ffc21a;}
.srt :is(.srn, .sra, .sri, .srd, .srx2) button:focus-visible, .srt .srd:focus-visible {outline:2px solid #1b6fe0; outline-offset:2px;}
@media (max-width:759px) {
.srt .secb {display:none;} .srh {flex-wrap:wrap; justify-content:space-between; padding:12px 16px 14px;} .srh h1 {font-size:20px;} .srh h1 small {display:inline; margin:0 6px 0 0; font-size:14px;} .srg {order:3; flex:0 0 100%; gap:4px;} .srg span {height:32px; padding:0 9px 0 3px; font-size:13px; gap:6px;} .srg canvas, .srg .q {width:26px; height:26px; line-height:26px;} .srb {margin:0 14px 26px;} .srs {bottom:calc(66px + env(safe-area-inset-bottom)); padding:0 12px; font-size:13px; line-height:30px;}
.srn {padding:8px 14px calc(12px + env(safe-area-inset-bottom));} .srn button {flex:1; height:46px; padding:0 4px;} .srt em.tg {font-size:12px; height:24px; line-height:24px; left:12px; top:-26px;} .srt em.tg::before {top:9px;} .sri {grid-template-columns:repeat(5, minmax(0,1fr));} }
@media (prefers-reduced-motion:reduce) { .srx, .srx img, .srk {transition-duration:.01s;} .srx.sw img, .srx.nw img, .srv img, .srl.ok em.tg.pop {animation:none;} .srx.hi img {animation:none; scale:1.08;} }
`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.300-6.700-5-4.600 6.800-.800z"/></svg>';
const BEARS = ['hanger', 'tango', 'mj', 'hiphop', 'ballet', 'dj', 'wave', 'magic', 'tramp', 'photo'];

// opt: { root, day, hearts(n) → 실제로 받은 하트, gacha(), today: 'YYYY-MM-DD', toast }
export function open(opt) {
  const root = opt.root, $ = (q) => root.querySelector(q); if (!document.getElementById('srcss')) { const s = document.createElement('style'); s.id = 'srcss'; s.textContent = CSS; document.head.appendChild(s); }
  let sv = {}; try { sv = JSON.parse(ls('dj_sort') || '{}') || {}; } catch (e) {} sv.st = sv.st || {}; const save = () => ls('dj_sort', JSON.stringify(sv));
  let lv = 0, day = false, L = null, G = null, els = new Map(), rl = [], moves = 0, hist = [], sel = null, hints = 3, done = [], opened = 0, par = 0, geo = null, over = false, dead = false, tmr = [], tipOn = false;
  const later = (f, ms) => { const t = setTimeout(() => { if (!dead) f(); }, ms); tmr.push(t); }, dpr = Math.min(2, window.devicePixelRatio || 1), board = $('.srb');
  const top1 = () => { let n = 0; while (sv.st[n + 1]) n++; return n + 1; };
  const label = (g) => g.grad ? NAME.h[g.v] + ' 순서대로' : NAME[g.k][g.v] + (g.k === 'h' ? (g.v === 'gray' ? '' : ' 계열') : '');
  const title = () => { if (L.grad) return '옅은 색부터 차례로'; if (L.blind) return '무엇끼리일까?'; const k = [...new Set(G.goals.map((g) => g.k))]; return k.length === 1 ? KIND[k[0]] + '끼리' : '섞어서 정리'; };
  const says = (o) => o.cov ? '커버 씌운 옷' : [NAME.h[o.h], o.m && NAME.m[o.m], o.p && NAME.p[o.p], o.d && NAME.d[o.d], NAME.t[o.t]].filter(Boolean).join(' ');
  const pic = (o) => { const c = document.createElement('canvas'), k = geo.gw / 200 * dpr * 1.15; c.width = Math.ceil(200 * k); c.height = Math.ceil(240 * k); const g = c.getContext('2d'); g.scale(k, k); if (o.cov) cover(g); else draw(g, o); return c.toDataURL('image/png'); };
  const say = (t, ms) => { const s = $('.srs'); s.textContent = t; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), ms || 2400); };

  function measure() {
    const W = board.clientWidth, H = board.clientHeight, N = G.goals.length, c = G.c, pad = W < 700 ? 6 : 22; let b = null;
    for (let cols = 1; cols <= 3; cols++) { const rows = Math.ceil(N / cols), gap = W < 700 ? 14 : 44, w = (W - gap * (cols - 1)) / cols, gw = Math.min((w - pad * 2) / (c * .92 + .08), (H / rows - 38) / 1.2, 168); if (!b || gw > b.gw + 1) b = { cols, rows, gap, w, gw, pad }; }
    b.gh = b.gw * 1.2; b.rw = b.gw * (c * .92 + .08) + b.pad * 2; b.rowH = Math.min(H / b.rows, b.gh + 74); b.x0 = (W - b.rw * b.cols - b.gap * (b.cols - 1)) / 2; b.y0 = Math.max(W < 700 ? 27 : 33, (H - b.rowH * b.rows) / 2 + (b.rowH - b.gh - 8) / 2); geo = b;
  }
  const railAt = (i) => { const col = i % geo.cols, row = Math.floor(i / geo.cols), last = row === geo.rows - 1 ? G.goals.length - row * geo.cols : geo.cols; return [geo.x0 + (geo.cols - last) * (geo.rw + geo.gap) / 2 + col * (geo.rw + geo.gap), geo.y0 + row * geo.rowH]; };
  const slotAt = (i, j) => { const [x, y] = railAt(i); return [x + geo.pad + j * geo.gw * .92, y - geo.gh * .02 - 1]; };
  const find = (o) => { for (let i = 0; i < G.rails.length; i++) { const j = G.rails[i].indexOf(o); if (j >= 0) return [i, j]; } };
  const put = (o, sw) => { const e = els.get(o), [i, j] = find(o), [x, y] = slotAt(i, j); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.classList.toggle('lk', !!G.rails[i].lock); e.style.zIndex = ''; if (sw) swing(e, sw); };
  const swing = (e, a) => { e.style.setProperty('--a', a + 'deg'); e.classList.remove('sw'); void e.offsetWidth; e.classList.add('sw'); };
  function layout() { measure(); rl.forEach((r, i) => { const [x, y] = railAt(i); r.style.cssText = `width:${geo.rw}px;height:${geo.gh + 8}px;transform:translate(${x}px,${y}px)`; }); els.forEach((e, o) => { e.style.width = geo.gw + 'px'; e.style.height = geo.gh + 'px'; put(o); }); }
  function paintImgs() { els.forEach((e, o) => { e.firstChild.src = pic(o); }); }

  function start(n, isDay) {
    tmr.forEach(clearTimeout); tmr = []; day = !!isDay; lv = n; const seed = day ? +opt.today.replace(/-/g, '') : n * 7919 + 17; L = day ? endless(seed, true) : LEVELS[n - 1] || endless(n);
    for (let k = 0; k < 20; k++) { try { G = build(L, seed + k * 101); break; } catch (e) { if (k === 19) throw e; if (day || !LEVELS[n - 1]) L = endless(seed + k * 101 + 1, day); } }
    moves = 0; hist = []; sel = null; hints = 3; opened = 0; over = false; done = G.rails.map(() => -1); const m0 = misplaced(G, L); par = L.grad ? G.goals.length * G.c : Math.ceil(m0 * .62) + (L.blind ? 3 : 1) + (L.cov || L.lock ? 1 : 0);
    [].forEach.call(root.querySelectorAll('.srl, .srx, .srp, .sro'), (e) => e.remove()); els = new Map(); measure();
    $('.srh h1').innerHTML = `<small>${day ? '오늘의 정리' : n + '단계'}</small>${title()}`;
    const gs = $('.srg'); gs.innerHTML = ''; G.goals.forEach((g, i) => { const s = document.createElement('span'); if (L.blind) s.innerHTML = '<i class="q" style="font-style:normal">?</i><b style="font-weight:500">아직 몰라요</b>'; else { chip(s, g); } gs.appendChild(s); });
    rl = G.goals.map((g, i) => { const r = document.createElement('div'); r.className = 'srl' + (G.rails[i].lock ? ' sl' : ''); r.innerHTML = '<i></i><i></i>' + (L.tag ? `<em class="tg">${label(g)}</em>` : '') + (G.rails[i].lock ? '<div class="srk"><b>한 줄 정리하면 열려요</b></div>' : ''); board.appendChild(r); return r; });
    G.rails.forEach((R) => R.forEach((o) => { const e = document.createElement('button'); e.className = 'srx'; e.setAttribute('aria-label', says(o)); const im = new Image(); im.alt = ''; im.src = pic(o); im.draggable = false; e.appendChild(im); e._o = o; board.appendChild(e); els.set(o, e); }));
    layout(); let k = 0; els.forEach((e) => { later(() => swing(e, k % 2 ? 5 : -5), k++ * 18); }); bar();
    tipOn = !day && n === 1 && !sv.st[1]; if (tipOn) later(() => { hint(true); say('반짝이는 두 벌을 차례로 눌러 바꿔 보세요', 6000); }, 900);
    else later(() => say(L.grad ? '왼쪽부터 색이 점점 진해지거나 옅어지게 걸어요' : L.blind ? '무엇끼리 모을지 맞혀 보세요' : L.lock ? '잠긴 행거는 한 줄을 정리하면 열려요' : L.cov ? '커버는 한 줄을 정리할 때마다 벗겨져요' : L.dec ? '두 곳에 다 어울리는 옷이 섞여 있어요' : '같은 것끼리 한 행거에 모아 주세요', 3200), 500);
  }
  function chip(s, g) { s.innerHTML = ''; const c = document.createElement('canvas'); c.width = c.height = 80; const x = c.getContext('2d'); x.scale(2, 2); swatch(x, g.k, g.v); s.appendChild(c); s.appendChild(document.createTextNode(label(g))); }
  function bar() { $('.srm').innerHTML = `<b>${moves}</b>번 옮김`; $('[data-s=undo]').disabled = !hist.length || over; const h = $('[data-s=hint]'); h.textContent = '힌트 ' + hints; h.disabled = !hints || over; }
  function mark(o) { if (sel) els.get(sel).classList.remove('up'); sel = o; if (o) { els.get(o).classList.add('up'); SND.up(); buzz(6); } }
  const clearHint = () => els.forEach((e) => e.classList.remove('hi'));

  function swap(a, b, undo) {
    const [i, j] = find(a), [k, l] = find(b); if (G.rails[i].lock || G.rails[k].lock) { SND.no(); return; }
    G.rails[i][j] = b; G.rails[k][l] = a; if (!undo) { hist.push([a, b]); moves++; } clearHint(); const ea = els.get(a), eb = els.get(b), dir = slotAt(k, l)[0] > slotAt(i, j)[0] ? 1 : -1;
    ea.classList.remove('up', 'dr'); eb.classList.remove('up', 'to'); sel = null; put(a); put(b); ea.style.zIndex = eb.style.zIndex = 7; later(() => { ea.style.zIndex = eb.style.zIndex = ''; swing(ea, 9 * -dir); swing(eb, 9 * dir); SND.clink(); buzz(9); }, 230); later(judge, 330); bar();
  }
  function judge() {
    const now = check(G, L); let fresh = 0; const cnt = now.filter((x) => x >= 0).length;
    now.forEach((g, i) => {
      const r = rl[i], was = done[i]; r.classList.toggle('ok', g >= 0);
      if (g !== was) { let t = r.querySelector('.tg'); if (!L.tag) { if (t) t.remove(); if (g >= 0) { t = document.createElement('em'); t.className = 'tg'; t.textContent = label(G.goals[g]); r.appendChild(t); } } if (g >= 0) { fresh++; t.classList.add('pop'); burst(i); G.rails[i].forEach((o, n) => later(() => swing(els.get(o), 11), n * 70)); } }
      const R = G.rails[i]; r.classList.toggle('near', g < 0 && !R.lock && !!L.blind && !R.some((o) => o.cov) && G.goals.some((z, n) => now.indexOf(n) < 0 && R.filter((o) => has(o, z.k, z.v)).length === R.length - 1));
    });
    [].forEach.call($('.srg').children, (s, j) => { const ok = now.indexOf(j) >= 0; if (ok && !s.classList.contains('on')) { if (L.blind) chip(s, G.goals[j]); s.classList.add('on', 'pop'); } else if (!ok) s.classList.remove('on', 'pop'); });
    done = now; if (fresh) { SND.rail(cnt - 1); buzz(20); }
    if (cnt > opened) { opened = cnt; later(() => { let any = 0; els.forEach((e, o) => { if (o.cov && o.cov <= opened) { delete o.cov; any = 1; e.firstChild.src = pic(o); e.setAttribute('aria-label', says(o)); e.classList.add('nw'); later(() => e.classList.remove('nw'), 700); } }); G.rails.forEach((R, i) => { if (R.lock) { R.lock = 0; any = 1; const k = rl[i].querySelector('.srk'); k.classList.add('go'); later(() => { k.remove(); rl[i].classList.remove('sl'); }, 700); R.forEach((o) => put(o, 6)); } }); if (any) { SND.open(); later(judge, 60); } }, 520); }
    if (cnt === G.goals.length && !over) { over = true; mark(null); bar(); later(win, 950); }
    else if (fresh && tipOn) { tipOn = false; say('좋아요! 나머지도 이렇게 정리해요', 2600); }
  }
  function burst(i) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const [x, y] = railAt(i); for (let n = 0; n < 22; n++) { const p = document.createElement('i'); p.className = 'srp'; const a = Math.random() * 6.283, d = 40 + Math.random() * 90; p.style.cssText = `left:${x + geo.rw * Math.random()}px;top:${y + geo.gh * .3 * Math.random()}px;background:${['#ff5c9d', '#19c2f0', '#ffd400', '#7a4fd0', '#ff8a2a'][n % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;scale:${.6 + Math.random()}`; board.appendChild(p); setTimeout(() => p.remove(), 800); } }

  function hint(free) {
    clearHint(); const a = assign(G, L); let best = null;
    G.rails.forEach((R, i) => { if (R.lock || done[i] >= 0) return; const want = a[i]; let T = null; if (L.grad) { T = [...els.keys()].filter((o) => o.goal === want).sort((x, y) => x.s - y.s); }
      R.forEach((o, j) => { if (T ? T[j] === o : o.goal === want) return; const cand = T ? [T[j]] : [...els.keys()].filter((q) => q.goal === want && find(q)[0] !== i); cand.forEach((q) => { const [k, l] = find(q); if (G.rails[k].lock || (done[k] >= 0 && !L.grad)) return; const sc = (a[k] === o.goal ? 4 : 0) + (o.cov || q.cov ? -3 : 2) + (T ? 0 : R.filter((z) => z.goal === want).length); if (!best || sc > best.sc) best = { sc, o, q }; }); }); });
    if (!best) { say('지금은 알려줄 게 없어요'); return; } if (!free) { hints--; say('반짝이는 두 벌을 바꿔 보세요'); } mark(null); els.get(best.o).classList.add('hi'); els.get(best.q).classList.add('hi'); bar();
  }
  function win() {
    SND.win(); buzz([20, 40, 20]); let k = 0; G.rails.forEach((R) => R.forEach((o) => later(() => swing(els.get(o), 13), k++ * 34)));
    const st = moves <= par ? 3 : moves <= Math.ceil(par * 1.7) ? 2 : 1; let want = 0, note = '';
    if (day) { if (sv.day !== opt.today) { const y = new Date(new Date(opt.today + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10); sv.run = sv.day === y ? (sv.run || 0) + 1 : 1; sv.day = opt.today; want = 5; } sv.dm = sv.dd === opt.today ? Math.min(sv.dm, moves) : moves; sv.dd = opt.today; note = sv.run > 1 ? `${sv.run}일째 이어서 정리했어요.` : '내일 새로운 옷이 들어와요.'; }
    else { const old = sv.st[lv] || 0; want = Math.max(0, st - old); sv.st[lv] = Math.max(old, st); note = st === 3 ? '깔끔하게 끝냈어요.' : `${par}번 안에 끝내면 별 세 개예요.`; } save();
    const got = want ? opt.hearts(want) : 0; if (want) note += got ? ` 하트 ${got}개를 받았어요.` : ' 오늘 하트는 다 받았어요.';
    later(() => { const id = BEARS[Math.floor(Math.random() * BEARS.length)], w = sheet(`<div class="srv"><img src="assets/chunho/dex/${id}.webp" alt=""></div><div class="src"><div class="srz" role="img" aria-label="별 ${st}개">${[1, 2, 3].map((n) => STAR.replace('<svg', `<svg class="${n <= st ? 'on' : ''}" style="animation-delay:${.2 + n * .14}s"`)).join('')}</div><h2>${moves}번 만에 정리 끝</h2><p>${note}</p><div class="sra">${day ? '<button class="dk" data-w="share">친구에게 도전</button><button data-w="lv">단계 고르기</button>' : '<button class="dk" data-w="next">다음 단계</button><button data-w="re">다시</button>'}<button data-w="ga">천호 뽑기</button></div></div>`, day ? null : () => start(lv + 1));
      w.addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (!b) return; const a = b.dataset.w; if (a === 'share') { share(); return; } if (a === 'ga') { opt.gacha(); return; } w.remove(); if (a === 'next') start(lv + 1); else if (a === 're') start(lv); else levels(); }); }, 900);
  }
  function share() { const d = { title: '오늘의 옷 정리', text: `오늘의 옷 정리를 ${sv.dm}번 만에 끝냈어요. 더 적게 옮길 수 있어요?`, url: 'https://dbjd.ch/#/sort/day' }; if (navigator.share) navigator.share(d).catch(() => {}); else { try { navigator.clipboard.writeText(d.text + ' ' + d.url); opt.toast('도전장을 복사했어요'); } catch (e) { opt.toast(d.url); } } }
  function sheet(html) { [].forEach.call(root.querySelectorAll('.sro'), (e) => e.remove()); const w = document.createElement('div'); w.className = 'sro'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.innerHTML = '<div class="srq">' + html + '</div>'; root.appendChild(w); const f = w.querySelector('.dk, .now'); if (f) f.focus({ preventScroll: true }); return w; }
  function levels() {
    const t = top1(), n = Math.max(30, Math.ceil((t + 5) / 30) * 30), from = Math.max(1, n - 29), dd = sv.day === opt.today, tot = Object.values(sv.st).reduce((a, b) => a + b, 0);
    const w = sheet(`<button class="srx2" data-l="x" aria-label="닫기"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="src"><h2>단계 고르기</h2><p>모은 별 ${tot}개</p><button class="srd" data-l="day"><span><b>오늘의 정리</b><small>${dd ? `오늘은 ${sv.dm}번 만에 끝냈어요` : '모두에게 똑같은 문제가 나와요. 끝내면 하트 5개'}</small></span>${sv.run > 1 ? `<b>${sv.run}일째</b>` : ''}</button><div class="sri">${Array.from({ length: n - from + 1 }, (_, i) => i + from).map((i) => `<button data-l="${i}"${i > t ? ' disabled' : ''} class="${!day && i === lv ? 'now' : ''}" aria-label="${i}단계${sv.st[i] ? ' 별 ' + sv.st[i] + '개' : ''}">${i}<small>${'★'.repeat(sv.st[i] || 0)}</small></button>`).join('')}</div></div>`); w.firstChild.classList.add('lv');
    w.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (e.target === w || (b && b.dataset.l === 'x')) { if (!over) w.remove(); else { w.remove(); start(lv, day); } return; } if (!b) return; w.remove(); if (b.dataset.l === 'day') start(0, true); else start(+b.dataset.l); });
  }

  // ---- 손 ---- 눌러서 고르고 다른 옷을 누르거나, 끌어다 놓기
  let dg = null; const near = (x, y, me) => { let b = null, bd = 1e9; els.forEach((e, o) => { if (o === me || G.rails[find(o)[0]].lock) return; const [i, j] = find(o), [a, c] = slotAt(i, j), d = Math.hypot(a + geo.gw / 2 - x, (c + geo.gh / 2 - y) * .8); if (d < bd) { bd = d; b = o; } }); return bd < geo.gw * .72 ? b : null; };
  const tap = (o) => { if (over) return; if (!sel) mark(o); else if (sel === o) mark(null); else swap(sel, o); };
  board.addEventListener('pointerdown', (e) => { const b = e.target.closest('.srx'); if (!b) { if (sel) mark(null); return; } if (over || dg || e.button > 0) return; const [i, j] = find(b._o), [x, y] = slotAt(i, j); dg = { o: b._o, el: b, id: e.pointerId, x: e.clientX, y: e.clientY, x0: x, y0: y, lx: e.clientX, r: 0, on: false, to: null }; try { b.setPointerCapture(e.pointerId); } catch (er) {} });
  board.addEventListener('pointermove', (e) => { if (!dg || e.pointerId !== dg.id) return; const dx = e.clientX - dg.x, dy = e.clientY - dg.y; if (!dg.on) { if (Math.hypot(dx, dy) < 7) return; dg.on = true; mark(null); dg.el.classList.add('dr', 'up'); SND.up(); }
    dg.r += (Math.max(-16, Math.min(16, (e.clientX - dg.lx) * -1.3)) - dg.r) * .3; dg.lx = e.clientX; dg.el.style.transform = `translate(${dg.x0 + dx}px,${dg.y0 + dy}px) rotate(${dg.r.toFixed(1)}deg)`; const t = near(dg.x0 + dx + geo.gw / 2, dg.y0 + dy + geo.gh / 2, dg.o); if (t !== dg.to) { if (dg.to) els.get(dg.to).classList.remove('to'); if (t) els.get(t).classList.add('to'); dg.to = t; } });
  const drop = (e) => { if (!dg || e.pointerId !== dg.id) return; const d = dg; dg = null; if (!d.on) { if (e.type === 'pointerup') { d.skip = true; tap(d.o); } return; } d.el.classList.remove('dr', 'up'); void d.el.offsetWidth; if (d.to && e.type === 'pointerup') { swap(d.o, d.to); } else { if (d.to) els.get(d.to).classList.remove('to'); put(d.o, 8); SND.clink(); } };
  board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
  board.addEventListener('keydown', (e) => { const b = e.target.closest('.srx'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!G.rails[find(b._o)[0]].lock) tap(b._o); } });
  board.addEventListener('contextmenu', (e) => e.preventDefault());
  $('.srn').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s; if (a === 'undo' && hist.length && !over) { const [x, y] = hist.pop(); swap(x, y, true); } else if (a === 'hint' && hints && !over) hint(); else if (a === 'lv') levels(); else if (a === 'snd') { SND.on = !SND.on; b.textContent = SND.on ? '소리 켜짐' : '소리 꺼짐'; } });
  $('[data-s=snd]').textContent = SND.on ? '소리 켜짐' : '소리 꺼짐';
  const key = (e) => { if (e.key === 'Escape') { const w = $('.sro'); if (w && !over) w.remove(); else if (sel) mark(null); } }; document.addEventListener('keydown', key);
  let rs = 0; const onSize = () => { clearTimeout(rs); rs = setTimeout(() => { if (dead) return; const w = geo.gw; layout(); if (Math.abs(w - geo.gw) > w * .12) paintImgs(); }, 120); }; addEventListener('resize', onSize);
  start(top1(), opt.day);
  return { stop() { dead = true; tmr.forEach(clearTimeout); removeEventListener('resize', onSize); document.removeEventListener('keydown', key); }, start, _t: { hint: () => hint(true), get G() { return G; }, get L() { return L; }, els, assign: () => assign(G, L), get moves() { return moves; }, get par() { return par; }, get over() { return over; } } };
}
export const _test = { build, check, assign, misplaced, endless, has };
