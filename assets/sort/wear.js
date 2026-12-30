// 옷 정리 게임의 옷 그림: 품목(t)·색(h,s)·소재(m)·무늬(p)·무드(d)를 받아 200x240 칸에 그림. 사진·글꼴 없이 전부 선으로 그림
export const NAME = {
  t: { hood: '후드', crew: '맨투맨', zip: '집업', shirt: '셔츠', tee: '반팔', puffer: '패딩', varsity: '바시티', pants: '팬츠', shorts: '반바지' },
  g: { top: '상의', bot: '하의', out: '아우터' },
  m: { denim: '데님', fleece: '뽀글이', leather: '가죽', cord: '코듀로이', nylon: '나일론', knit: '니트' },
  p: { check: '체크', stripe: '줄무늬', camo: '카모', tie: '타이다이', daisy: '꽃무늬', star: '별무늬' },
  d: { street: '스트릿', cute: '귀여운', sport: '스포티', vintage: '빈티지' },
  h: { red: '빨강', orange: '주황', yellow: '노랑', green: '초록', blue: '파랑', purple: '보라', pink: '분홍', brown: '갈색', gray: '무채색' }
};
export const GROUP = { hood: 'top', crew: 'top', shirt: 'top', tee: 'top', puffer: 'out', varsity: 'out', zip: 'out', pants: 'bot', shorts: 'bot' };
// 색: 옅은 색부터 진한 색까지 다섯 단계
export const HUE = {
  red: ['#f6a59c', '#ec6c62', '#dc3b38', '#b3242b', '#7c1822'], orange: ['#fbcf9f', '#f8ab62', '#ee832f', '#cb601a', '#914112'], yellow: ['#fbedaa', '#f8da62', '#efc02b', '#cc9716', '#94690f'],
  green: ['#c3dfb8', '#8fc286', '#52995a', '#2f7343', '#1c4c30'], blue: ['#bcd7f0', '#84b2e2', '#4684cb', '#285ba2', '#1a3a6e'], purple: ['#d9c9f1', '#b69ae2', '#8a66c9', '#65429f', '#42296e'],
  pink: ['#fbd3e1', '#f7a5c4', '#ed6fa0', '#cb4378', '#8f2a53'], brown: ['#e3d0b6', '#c9a880', '#a17a50', '#765434', '#4d3520'], gray: ['#f1efea', '#c9c9cb', '#8f9196', '#55575d', '#2a2b30']
};
const INK = '#17151c', rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const P = (d) => new Path2D(d);
const mix = (a, b, k) => { const f = (c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)), x = f(a), y = f(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lum = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)); return (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255; };

// ---- 본 ----
const SL = 'C168,64 176,78 180,104 L191,184 Q192,192 184,194 L167,197 Q160,197 158,190 L149,128', SR = 'M51,128 L42,190 Q40,197 33,197 L16,194 Q8,192 9,184 L20,104 C24,78 32,64 52,57';
const long = (neck, hem) => `${SR} L78,46 ${neck} L148,57 ${SL} L${hem} Z`;
const BODY = {
  crew: long('Q100,62 122,46', '151,212 Q100,220 49,212'), hood: long('Q100,58 122,46', '151,212 Q100,220 49,212'), zip: long('Q100,58 122,46', '151,212 Q100,220 49,212'),
  shirt: long('Q100,56 122,46', '152,206 Q138,226 100,220 Q62,226 48,206'), varsity: long('Q100,56 122,46', '150,206 Q100,212 50,206'),
  puffer: 'M50,130 L46,184 Q44,196 34,196 L16,193 Q5,190 7,178 L16,108 C20,76 32,60 56,54 L76,44 Q100,52 124,44 L144,54 C168,60 180,76 184,108 L193,178 Q195,190 184,193 L166,196 Q156,196 154,184 L150,130 L154,204 Q100,214 46,204 Z',
  tee: 'M52,116 L38,122 Q31,124 28,117 L12,90 Q9,84 15,79 L52,54 L78,46 Q100,64 122,46 L148,54 L185,79 Q191,84 188,90 L172,117 Q169,124 162,122 L148,116 L151,210 Q100,217 49,210 Z',
  pants: 'M58,48 L142,48 L148,74 L164,226 Q164,231 159,231 L117,232 Q112,232 111,227 L101,112 L99,112 L89,227 Q88,232 83,232 L41,231 Q36,231 36,226 L52,74 Z',
  shorts: 'M56,48 L144,48 L150,74 L166,152 Q167,158 161,159 L115,163 Q109,163 108,158 L101,112 L99,112 L92,158 Q91,163 85,163 L39,159 Q33,158 34,152 L50,74 Z'
};
const PATH = {}; Object.keys(BODY).forEach((k) => { PATH[k] = P(BODY[k]); });

// ---- 소재·무늬 ----
const line = (g, d, c, w, dash) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.stroke(P(d)); g.restore(); };
const MAT = {
  denim(g, c) { g.lineWidth = 1.1; for (let i = -240; i < 200; i += 4) { g.strokeStyle = i % 8 ? 'rgba(255,255,255,.2)' : 'rgba(8,14,40,.2)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 240, 240); g.stroke(); } [[74, 120, 34, 60], [126, 120, 34, 60], [28, 130, 12, 36], [172, 130, 12, 36]].forEach(([x, y, a, b]) => { const q = g.createRadialGradient(x, y, 0, x, y, b); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(a / b, 1); g.translate(-x, -y); g.fillRect(x - b, y - b, b * 2, b * 2); g.restore(); }); },
  fleece(g, c) { const r = rnd(11), dk = mix(c, '#1a1020', .32), lt = mix(c, '#ffffff', .5); for (let y = 6; y < 240; y += 9) for (let x = (y / 9 % 2) * 5; x < 204; x += 10) { const X = x + r() * 4, Y = y + r() * 4, a = r() * 6; g.lineWidth = 2.1; g.strokeStyle = r() < .5 ? lt : dk; g.beginPath(); g.arc(X, Y, 3.6, a, a + 4.2); g.stroke(); } },
  leather(g, c) { const r = rnd(5); [['M64,70 C58,110 66,150 58,200', 9], ['M140,66 C146,110 138,150 144,196', 7], ['M24,110 C22,140 20,160 18,186', 6], ['M178,110 C180,140 182,160 184,186', 6], ['M100,80 C96,120 104,160 98,204', 5], ['M70,120 C62,160 58,190 56,222', 7], ['M134,120 C142,160 144,190 148,222', 7]].forEach(([d, w]) => { line(g, d, 'rgba(255,255,255,.2)', w * 1.7); line(g, d, 'rgba(255,255,255,.6)', w * .42); }); g.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 260; i++) g.fillRect(r() * 200, r() * 240, 1.6, 1.6); },
  cord(g) { for (let x = 0; x < 204; x += 7) { g.fillStyle = 'rgba(0,0,0,.27)'; g.fillRect(x, 0, 2.2, 240); g.fillStyle = 'rgba(255,255,255,.24)'; g.fillRect(x + 3.4, 0, 1.8, 240); } },
  nylon(g) { const r = rnd(23); for (let i = 0; i < 26; i++) { const x = r() * 200, y = 40 + r() * 190, a = (r() - .5) * 2.2, l = 22 + r() * 34; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = i % 3 ? 'rgba(255,255,255,.3)' : 'rgba(10,8,30,.2)'; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(0, -5 - r() * 5); g.lineTo(l / 2, 0); g.lineTo(0, 2); g.fill(); g.restore(); } [['M62,64 L54,200', 5], ['M142,64 L148,196', 4]].forEach(([d, w]) => line(g, d, 'rgba(255,255,255,.55)', w)); },
  knit(g, c) { const dk = mix(c, '#140c1c', .34), lt = mix(c, '#ffffff', .34); g.lineWidth = 2; for (let y = 0; y < 240; y += 8) for (let x = 0; x < 204; x += 10) { g.strokeStyle = dk; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 6); g.lineTo(x + 10, y); g.stroke(); } [74, 126].forEach((x) => { for (let y = 50; y < 230; y += 22) { line(g, `M${x - 9},${y} C${x - 9},${y + 11} ${x + 9},${y + 11} ${x + 9},${y + 22}`, lt, 6); line(g, `M${x + 9},${y} C${x + 9},${y + 11} ${x - 9},${y + 11} ${x - 9},${y + 22}`, lt, 6); line(g, `M${x + 9},${y} C${x + 9},${y + 11} ${x - 9},${y + 11} ${x - 9},${y + 22}`, dk, 1.4); } }); }
};
const inkOn = (c) => lum(c) > .5 ? INK : '#fffdf8';
const PAT = {
  check(g, c) { const a = mix(c, '#120a18', .55), b = lum(c) > .62 ? mix(c, '#c22f3c', .62) : '#fff3dc'; g.save(); g.globalAlpha = .62; g.fillStyle = a; for (let i = 4; i < 240; i += 36) { g.fillRect(i, 0, 13, 240); g.fillRect(0, i, 200, 13); } g.globalAlpha = .9; g.fillStyle = b; for (let i = 28; i < 240; i += 36) { g.fillRect(i, 0, 2.6, 240); g.fillRect(0, i, 200, 2.6); } g.restore(); },
  stripe(g, c) { g.fillStyle = lum(c) > .6 ? mix(c, '#17151c', .78) : '#fffaf0'; for (let y = 8; y < 240; y += 24) g.fillRect(0, y, 200, 11); },
  camo(g, c) { const r = rnd(31), k = [mix(c, '#1c2416', .62), mix(c, '#f4ead0', .55), mix(c, '#5a4326', .55)]; for (let i = 0; i < 40; i++) { const x = r() * 200, y = 20 + r() * 215; g.fillStyle = k[i % 3]; g.beginPath(); for (let j = 0; j < 4; j++) { const u = x + (r() - .5) * 34, v = y + (r() - .5) * 18; g.moveTo(u + 13, v); g.ellipse(u, v, 9 + r() * 9, 6 + r() * 5, r() * 3, 0, 7); } g.fill(); } },
  tie(g, c) { const k = [mix(c, '#ffffff', .86), c, mix(c, '#ff5fa8', .55), mix(c, '#ffd84a', .62), mix(c, '#3ba7e8', .55)]; g.save(); g.translate(100, 128); for (let a = 0; a < 40; a++) for (let j = 0; j < 14; j++) { const t = a / 40 * 6.283 + j * .33, R = j * 13; g.fillStyle = k[(a >> 1) % 5]; g.beginPath(); g.moveTo(Math.cos(t) * R, Math.sin(t) * R); g.lineTo(Math.cos(t + .17) * R, Math.sin(t + .17) * R); g.lineTo(Math.cos(t + .51) * (R + 14), Math.sin(t + .51) * (R + 14)); g.lineTo(Math.cos(t + .33) * (R + 14), Math.sin(t + .33) * (R + 14)); g.fill(); } g.restore(); },
  daisy(g, c) { const w = lum(c) > .8 ? '#ff9cc4' : '#ffffff'; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = 14 + i * 38 + (j % 2) * 19, y = 24 + j * 34; g.save(); g.translate(x, y); g.rotate(i + j); g.fillStyle = w; for (let k = 0; k < 6; k++) { g.rotate(1.047); g.beginPath(); g.ellipse(0, -7.4, 4.2, 6.2, 0, 0, 7); g.fill(); } g.fillStyle = '#f5b91f'; g.beginPath(); g.arc(0, 0, 4.2, 0, 7); g.fill(); g.restore(); } },
  star(g, c) { g.fillStyle = lum(c) > .6 ? INK : '#fff6d8'; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = 16 + i * 36 + (j % 2) * 18, y = 28 + j * 33, R = (i + j) % 2 ? 11 : 7; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -1.571 + k * .628, q = k % 2 ? R * .44 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }
};
// 무드: 스트릿=스프레이 낙서, 귀여운=X 눈 곰(눈은 큰 X 하나), 스포티=옆줄과 등번호, 빈티지=덧댄 천과 바랜 자국
const MOOD = {
  street(g, c, o) { const y = o.cy, k = ['#ff3d8b', '#19c2f0', '#ffd400'], r = rnd(9); const dot = (x, v, R, q) => { g.fillStyle = q; g.beginPath(); g.arc(x, v, R, 0, 7); g.fill(); }; for (let i = 0; i < 70; i++) dot(100 + (r() - .5) * 92 * o.w, y + (r() - .5) * 74, r() * 1.9 + .5, k[i % 3]); g.save(); g.shadowBlur = 5; g.shadowColor = k[1]; line(g, `M${100 - 34 * o.w},${y + 20} C${100 - 44 * o.w},${y - 30} ${100 - 4 * o.w},${y - 34} ${100 - 8 * o.w},${y + 4} S${100 + 20 * o.w},${y + 30} ${100 + 36 * o.w},${y - 18}`, k[1], 11); g.shadowColor = k[0]; line(g, `M${100 - 26 * o.w},${y - 16} L${100 + 28 * o.w},${y + 22} M${100 + 24 * o.w},${y - 24} L${100 - 18 * o.w},${y + 26}`, k[0], 8.5); g.restore(); [[-20, 24, 26], [16, 22, 36], [27, 0, 22]].forEach(([x, v, l], i) => line(g, `M${100 + x * o.w},${y + v} v${l}`, k[i % 2], 3.4)); },
  cute(g, c, o) { const y = o.cy, w = o.w; g.save(); g.translate(100, y); g.scale(w, w); const f = lum(c) > .82 ? '#ff9cc8' : '#fff8f0'; g.fillStyle = f; g.strokeStyle = INK; g.lineWidth = 3; [[-22, -21], [22, -21]].forEach(([x, v]) => { g.beginPath(); g.arc(x, v, 11, 0, 7); g.fill(); g.stroke(); }); g.beginPath(); g.ellipse(0, 0, 34, 29, 0, 0, 7); g.fill(); g.stroke(); line(g, 'M-23,-11 L23,9 M23,-11 L-23,9', INK, 3.6); g.fillStyle = INK; g.beginPath(); g.ellipse(0, 9, 6, 4.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,90,140,.65)'; [[-22, 13], [22, 13]].forEach(([x, v]) => { g.beginPath(); g.arc(x, v, 4.6, 0, 7); g.fill(); }); g.restore(); },
  sport(g, c, o) { const q = inkOn(c); if (!o.bot) { [['M42,68 C28,84 26,110 14,192'], ['M158,68 C172,84 174,110 186,192']].forEach(([d]) => { line(g, d, q, 14); line(g, d, c, 5); }); } g.save(); g.lineJoin = 'round'; const y = o.cy, w = o.w; line(g, `M${100 - 20 * w},${y - 26} L${100 + 20 * w},${y - 26} L${100 - 4 * w},${y + 27}`, q, 13 * w); g.restore(); },
  vintage(g, c, o) { const r = rnd(17); g.save(); g.globalAlpha = .38; for (let i = 0; i < 16; i++) { const x = r() * 200, y = 40 + r() * 190, R = 12 + r() * 20, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, '#fff5dd'); q.addColorStop(1, 'rgba(255,245,221,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); } g.restore(); const pt = (x, y, a, w, h, f) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = f; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (let i = -w / 2 + 6; i < w / 2; i += 9) { g.beginPath(); g.moveTo(i, -h / 2); g.lineTo(i, h / 2); g.stroke(); } g.strokeStyle = '#fff3d4'; g.lineWidth = 2.6; g.setLineDash([5, 4]); g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); g.setLineDash([]); g.restore(); }; pt(100 - 25 * o.w, o.cy - 14, -.12, 38 * o.w, 36, '#a8553a'); pt(100 + 22 * o.w, o.cy + 24, .14, 42 * o.w, 32, '#3f5f7d'); if (!o.bot) pt(27, 150, .12, 24, 26, '#c79a3d'); }
};

// ---- 옷걸이 ----
function hanger(g, bot) {
  line(g, 'M100,31 C100,24 110,24 110,15 C110,7 103,3 97,4 C91,5 88,9 88,14', '#8b8f97', 4.2); line(g, 'M100,31 C100,24 110,24 110,15 C110,7 103,3 97,4 C91,5 88,9 88,14', '#e3e6ea', 1.5);
  if (bot) { line(g, 'M58,37 H142 M100,30 V37', '#8b8f97', 4.4); g.fillStyle = INK; g.fillRect(62, 33, 13, 21); g.fillRect(125, 33, 13, 21); g.fillStyle = '#8b8f97'; g.fillRect(65, 37, 7, 4); g.fillRect(128, 37, 7, 4); } else line(g, 'M100,31 C88,34 66,46 48,58 M100,31 C112,34 134,46 152,58', '#26232b', 8);
}
export function draw(g, o) {
  const { t, m, p, d } = o, bot = GROUP[t] === 'bot', c = HUE[o.h][o.s], dk = mix(c, '#140a1c', .42), out = mix(c, '#0b0710', .72), S = PATH[t];
  const cream = lum(c) > .75 ? '#3a3640' : '#f7efdf', bag = t === 'hood' || t === 'zip';
  g.lineJoin = g.lineCap = 'round';
  if (!bot) hanger(g, 0);
  if (bag) { const H = P('M66,56 C56,30 76,17 100,17 C124,17 144,30 134,56 C124,72 76,72 66,56 Z'), I = P('M78,55 C74,38 86,30 100,30 C114,30 126,38 122,55 C114,66 86,66 78,55 Z'); g.fillStyle = c; g.fill(H); g.save(); g.clip(H); if (m) MAT[m](g, c); if (p) PAT[p](g, c); g.restore(); g.strokeStyle = out; g.lineWidth = 3.4; g.stroke(H); g.fillStyle = dk; g.fill(I); g.lineWidth = 2; g.stroke(I); line(g, 'M100,31 C100,24 110,24 110,15 C110,7 103,3 97,4 C91,5 88,9 88,14', '#8b8f97', 4.2); line(g, 'M100,31 C100,24 110,24 110,15 C110,7 103,3 97,4 C91,5 88,9 88,14', '#e3e6ea', 1.5); }
  if (!bag && !bot && t !== 'puffer') { g.fillStyle = dk; g.fill(P('M78,46 Q100,37 122,46 Q100,64 78,46 Z')); }
  if (t === 'puffer') { const N = P('M74,48 L77,27 Q100,20 123,27 L126,48 Q100,58 74,48 Z'); g.fillStyle = mix(c, '#140a1c', .16); g.fill(N); g.strokeStyle = out; g.lineWidth = 3.4; g.stroke(N); line(g, 'M100,31 C100,24 110,24 110,15 C110,7 103,3 97,4 C91,5 88,9 88,14', '#8b8f97', 4.2); }
  // 몸판
  if (m === 'fleece') { const r = rnd(3); g.save(); g.setLineDash([.1, 7.4]); g.strokeStyle = out; g.lineWidth = 11.5; g.stroke(S); g.strokeStyle = c; g.lineWidth = 7.6; g.stroke(S); g.restore(); }
  g.fillStyle = c; g.fill(S);
  g.save(); g.clip(S);
  if (t === 'varsity') { g.fillStyle = cream; g.fill(P('M52,57 C32,64 24,78 20,104 L4,200 L44,200 L52,120 Z M148,57 C168,64 176,78 180,104 L196,200 L156,200 L148,120 Z')); g.save(); g.clip(P('M50,40 H150 V230 H50 Z')); if (m) MAT[m](g, c); if (p) PAT[p](g, c); g.restore(); if (m) { g.save(); g.globalAlpha = .5; MAT[m](g, cream); g.restore(); g.fillStyle = c; g.save(); g.clip(P('M50,40 H150 V230 H50 Z')); g.fillRect(50, 40, 100, 190); MAT[m](g, c); if (p) PAT[p](g, c); g.restore(); } }
  else { if (p) PAT[p](g, c); if (m) MAT[m](g, c); }
  if (d && bot) { if (d === 'sport') ['M55,60 L41,232', 'M145,60 L159,232'].forEach((l) => { line(g, l, inkOn(c), 13); line(g, l, c, 4.4); }); g.save(); g.translate(t === 'shorts' ? -26 : -28, 0); MOOD[d](g, c, { cy: t === 'shorts' ? 122 : 132, w: d === 'cute' ? .58 : .46, bot }); g.restore(); }
  else if (d) MOOD[d](g, c, { cy: t === 'zip' || t === 'varsity' ? 122 : 116, w: 1 });
  // 주름과 그늘
  let q = g.createLinearGradient(0, 0, 200, 0); q.addColorStop(0, 'rgba(20,8,30,.2)'); q.addColorStop(.3, 'rgba(20,8,30,0)'); q.addColorStop(.45, 'rgba(255,255,255,.13)'); q.addColorStop(.7, 'rgba(20,8,30,0)'); q.addColorStop(1, 'rgba(20,8,30,.26)'); g.fillStyle = q; g.fillRect(0, 0, 200, 240);
  if (!bot && t !== 'tee') line(g, 'M53,118 C52,150 48,180 45,214 M147,118 C148,150 152,180 155,214', 'rgba(20,8,30,.24)', 9);
  if (bot) line(g, 'M100,112 L92,150 M100,112 L108,150', 'rgba(20,8,30,.22)', 7);
  if (t === 'puffer') { for (let y = 74; y < 204; y += 25) { line(g, `M44,${y} Q100,${y + 9} 156,${y}`, 'rgba(255,255,255,.38)', 5); line(g, `M44,${y + 7} Q100,${y + 16} 156,${y + 7}`, out, 2.4); } for (let y = 92; y < 190; y += 24) { line(g, `M4,${y + 4} L50,${y + 12} M196,${y + 4} L150,${y + 12}`, out, 2.2); line(g, `M4,${y - 3} L50,${y + 5} M196,${y - 3} L150,${y + 5}`, 'rgba(255,255,255,.34)', 4); } }
  // 시보리
  const rib = (dd, f) => { g.save(); const R = P(dd); g.fillStyle = f; g.fill(R); g.clip(R); g.strokeStyle = 'rgba(15,5,25,.28)'; g.lineWidth = 1.6; for (let x = 0; x < 200; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 240); g.stroke(); } g.restore(); line(g, dd, out, 1.8); };
  if (/hood|crew|zip|varsity/.test(t)) { const f = t === 'varsity' ? cream : mix(c, '#140a1c', .18); rib(t === 'varsity' ? 'M46,192 Q100,199 154,192 L156,214 H44 Z' : 'M44,198 Q100,206 156,198 L158,222 H42 Z', f); rib('M6,176 L48,182 L46,202 H4 Z M194,176 L152,182 L154,202 H196 Z', f); if (t === 'varsity') line(g, 'M46,199 Q100,206 154,199 M7,186 L47,192 M193,186 L153,192', c, 4); }
  g.restore();
  // 박음질과 부속
  const st = m === 'denim' ? '#f0a742' : 'rgba(255,255,255,0)', sm = (dd) => { line(g, dd, dk, 2.2); if (m === 'denim') line(g, dd, st, 1.6, [5, 4]); };
  if (!bot && t !== 'puffer') sm(t === 'tee' ? 'M52,55 Q46,86 52,116 M148,55 Q154,86 148,116' : 'M52,58 Q42,90 51,128 M148,58 Q158,90 149,128');
  if (t === 'hood' || t === 'crew' || t === 'tee') line(g, t === 'hood' ? 'M76,50 Q100,74 124,50' : 'M77,48 Q100,72 123,48', dk, t === 'hood' ? 3 : 5);
  if (t === 'hood') { if (!d) { const K = P('M66,192 L74,152 Q100,146 126,152 L134,192'); g.save(); g.fillStyle = 'rgba(20,8,30,.12)'; g.fill(K); g.restore(); sm('M66,192 L74,152 Q100,146 126,152 L134,192'); } line(g, 'M90,62 L87,96 M110,62 L113,92', lum(c) > .75 ? dk : '#fffaf0', 3.6); }
  if (t === 'zip') { line(g, 'M100,62 V212', out, 8); line(g, 'M100,64 V210', '#d9dce1', 3.4, [2.4, 3.2]); line(g, 'M100,84 v9', '#f3f4f6', 6); if (!d) sm('M62,192 L72,150 L90,156 M138,192 L128,150 L110,156'); }
  if (t === 'puffer') { line(g, 'M100,30 V208', out, 7); line(g, 'M100,33 V206', '#d9dce1', 3, [2.4, 3.2]); }
  if (t === 'shirt') { line(g, 'M100,60 V219', dk, 2.2); line(g, 'M109,62 V218', dk, 1.3); const K = P('M78,45 L100,63 L84,82 L66,52 Z M122,45 L100,63 L116,82 L134,52 Z'); g.fillStyle = mix(c, '#ffffff', .18); g.fill(K); g.strokeStyle = out; g.lineWidth = 2.6; g.stroke(K); g.fillStyle = '#fffaf0'; g.strokeStyle = out; g.lineWidth = 1.4; [92, 122, 152, 182].forEach((y) => { g.beginPath(); g.arc(104.500, y, 3.3, 0, 7); g.fill(); g.stroke(); }); if (!d) sm('M118,98 H142 V122 L130,130 L118,122 Z'); }
  if (t === 'varsity') { line(g, 'M100,60 V206', out, 2.6); rib2(g, c, cream, out); g.fillStyle = cream; g.strokeStyle = out; g.lineWidth = 1.6; [82, 108, 134, 160, 184].forEach((y) => { g.beginPath(); g.arc(107, y, 4, 0, 7); g.fill(); g.stroke(); }); if (!d) { line(g, 'M66,92 V122 H72 Q86,120 86,107 Q86,92 72,92 Z', out, 9); line(g, 'M66,92 V122 H72 Q86,120 86,107 Q86,92 72,92 Z', cream, 5); } }
  if (bot) { hanger(g, 1); const W = P('M58,48 L142,48 L145,62 L55,62 Z'); g.fillStyle = mix(c, '#140a1c', .2); g.fill(W); line(g, 'M58,48 L142,48 L145,62 L55,62 Z', out, 2.4); sm('M57,82 Q72,82 78,63 M143,82 Q128,82 122,63'); line(g, 'M100,63 V112', dk, 2.4); if (m === 'denim') { line(g, 'M107,63 V88 Q106,98 100,100', st, 1.6, [5, 4]); g.fillStyle = '#d99a3c'; g.beginPath(); g.arc(100, 55, 3.6, 0, 7); g.fill(); } else line(g, 'M95,58 L91,86 M105,58 L109,84', lum(c) > .75 ? dk : '#fffaf0', 3.2); g.fillStyle = INK; g.fillRect(62, 35, 13, 19); g.fillRect(125, 35, 13, 19); }
  if (m !== 'fleece') { g.strokeStyle = out; g.lineWidth = 3.6; g.stroke(S); }
}
function rib2(g, c, cream, out) { const N = P('M74,47 Q100,40 126,47 L121,58 Q100,70 79,58 Z'); g.fillStyle = cream; g.fill(N); line(g, 'M78,53 Q100,64 122,53', c, 3.4); g.strokeStyle = out; g.lineWidth = 2.4; g.stroke(N); }
// 아직 안 풀린 옷(비닐 커버)
export function cover(g) {
  hanger(g, 0); const S = P('M100,32 C74,40 44,54 32,68 Q28,74 28,84 V220 Q28,228 36,228 H164 Q172,228 172,220 V84 Q172,74 168,68 C156,54 126,40 100,32 Z');
  const q = g.createLinearGradient(28, 0, 172, 0); q.addColorStop(0, '#2b2a31'); q.addColorStop(.35, '#4a4954'); q.addColorStop(1, '#25242b'); g.fillStyle = q; g.fill(S); line(g, 'M100,36 V226', '#121116', 7); line(g, 'M100,40 V224', '#c9ccd2', 3, [2.4, 3.2]); line(g, 'M48,84 C44,130 52,170 46,214 M152,84 C156,130 148,170 154,214', 'rgba(255,255,255,.2)', 5);
  g.fillStyle = '#ff9ccb'; g.beginPath(); g.arc(100, 134, 25, 0, 7); g.fill(); line(g, 'M91,127 C91,115 109,115 109,126 C109,134 100,134 100,142', INK, 6); g.fillStyle = INK; g.beginPath(); g.arc(100, 151, 3.6, 0, 7); g.fill(); g.strokeStyle = '#0d0c11'; g.lineWidth = 3.6; g.stroke(S);
}
export function swatch(g, k, v) {      // 이름표 옆 작은 견본 (40x40)
  g.save(); g.beginPath(); g.rect(0, 0, 40, 40); g.clip(); if (k === 'm' || k === 'p') { const c = k === 'm' ? { denim: '#4a78b8', fleece: '#e9d3b0', leather: '#2c2a30', cord: '#b5803f', nylon: '#58b7a5', knit: '#e27d6d' }[v] : { check: '#d8433f', stripe: '#4684cb', camo: '#7d8a4c', tie: '#8a66c9', daisy: '#52995a', star: '#285ba2' }[v]; g.fillStyle = c; g.fillRect(0, 0, 40, 40); g.translate(-46, -62); g.scale(.86, .86); (k === 'm' ? MAT : PAT)[v](g, c); }
  else if (k === 'h') HUE[v].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 8, 0, 8.5, 40); });
  else { const o = k === 't' ? { t: v, h: 'gray', s: 1 } : k === 'g' ? { t: { top: 'crew', bot: 'pants', out: 'puffer' }[v], h: 'gray', s: 1 } : { t: 'crew', h: { street: 'gray', cute: 'pink', sport: 'blue', vintage: 'brown' }[v], s: v === 'street' ? 4 : 1, d: v }; g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 40); if (k === 'd') { g.translate(-31, -38); g.scale(.51, .51); } else { g.translate(3, 0); g.scale(.168, .168); } draw(g, o); }
  g.restore();
}
