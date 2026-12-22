// 08 Pacing: version 1 → version 4, then one long section with the tools and the feeling curve on the same x axis.
// Every x is a unit of the original section drawing (0–2600, 96 = one cell; area E, from 1920 on, is redrawn from the real level), so section, tool rows and curves always line up.
import { V1, V4, DYN } from './secdata.js';
import { cta } from './level.js';
import { url } from './media.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const FULL = 2600;
const COL = { A: '#FBFAF7', K: '#2E2B28', S: '#A39E96', O: '#E0A04F', B: '#EBC48D', R: '#C4362C', W: '#A9C3DB', G: '#6E9A6B', D: '#CFC9BE', L: '#CDEBE6', Y: '#E2B54E' };   // D = behind the cut, L = gravity light, Y = key
const draw = (v) => ['A', 'L', 'W', 'D', 'S', 'K', 'B', 'O', 'R', 'G', 'Y'].filter((k) => v[k]).map((k) => `<g fill="${COL[k]}"${k === 'K' || k === 'A' ? ` stroke="${COL[k]}" stroke-width=".7"` : ''}>${v[k].split('|').map((d) => `<path d="${d}"/>`).join('')}</g>`).join('');

// ---------- the five tools of version 4 ----------
const TOOL = { flip: ['Gravity flip', '#6B3FA0'], push: ['Push', '#4F6D8F'], brk: ['Breakable', '#D08A35'], move: ['Moving terrain', '#2F7D74'], climb: ['Climb', '#8A837A'] };
// beats = the red cards under the original drawing: [x, goal, tools, how]
const BEATS = [
  [47, 'Find the way', [], 'Walk toward the light'],
  [143, 'Find the way', ['push'], 'Push the crate out of the way'],
  [240, 'Find the way', ['push'], 'Push the crate into the pit and walk over it'],
  [384, 'Get back to the road', ['brk', 'climb'], 'The floor breaks. Climb out in two steps'],
  [528, 'Find the way', [], 'Walk up to the factory door'],
  [624, 'Clear the way', ['push', 'flip'], 'Push the floating block under the shaft'],
  [720, 'Discover the flip', ['flip'], 'Touch a block by accident: it falls up'],
  [816, 'Get across', ['move'], 'Stand on the cargo and ride it over'],
  [912, 'Go up', ['flip', 'brk', 'climb'], 'Flip a block through the ceiling, then climb it'],
  [1008, 'Get behind the machine', ['flip', 'brk'], 'Flip a block down to break the floor'],
  [1056, 'Repair the machine', ['push', 'flip'], 'Push the gear into place and flip it in'],
  [1104, 'Get across', ['move'], 'Ride the cargo that now moves again'],
  [1200, 'Get past', ['move'], 'Slip through the moving cargo'],
  [1296, 'Get across', ['move'], 'Hop over the water on the cargo'],
  [1392, 'Go up', ['flip', 'push', 'brk', 'climb'], 'Flip a block down, push it to the wall, climb'],
  [1488, 'Get across', ['flip', 'brk'], 'Flip the sunken slab: it floats up as a bridge'],
  [1584, 'Find the exit', [], 'Walk out of the hall'],
  [1700, 'Go up', ['flip'], 'Step on the platform and flip it'],
  [1852, 'Go down', ['flip'], 'Flip a block: its weight presses the platform down'],
  [1980, 'Get across', ['move'], 'Ride the line through thick fog'],
  [2092, 'Find the way in', [], 'Walk up into the building'],
  [2148, 'Clear the shaft', ['flip'], 'Flip the crate: it falls up to the ceiling'],
  [2202, 'Open a hole', ['push'], 'Push the slab over the shaft. It leaves a hole behind'],
  [2260, 'Get the key', ['flip', 'push', 'brk'], 'Drop the crate onto the slab, push it into the hole, break the roof'],
  [2400, 'Carry the key out', ['climb'], 'Through the last door and up the terraces'],
  [2520, 'Hand in the key', ['flip'], 'The light lifts the key. Flip yourself and follow it'],
];
const uses = (k) => BEATS.filter((b) => b[2].includes(k)).length;
const AREA = [
  { id: 'A', name: 'The Outskirts', x: [0, 192], v: 46, w: [240, 48], feel: 'Calm', note: 'One path and one crate. The player learns to walk and push with nothing at stake.' },
  { id: 'B', name: 'Gravity Canyon', x: [192, 288], v: 30, w: [240, 72], feel: 'Still calm', note: 'The same push solves something for the first time: the crate fills the pit.' },
  { id: 'C', name: 'Broken Bridge', x: [288, 576], v: 58, w: [340, 36], feel: 'The first jolt', note: 'The road breaks and drops the player into a lab. There is little to solve here and a lot to wonder about.' },
  { id: 'D', name: 'The Factory', x: [576, 1920], v: 84, w: [410, 0], feel: 'Up and down, again and again', note: 'The flip is found by accident, tried alone, then combined with everything learned before. After every peak, a ride or a walk lets the player breathe.' },
  { id: 'E', name: 'Fog Building', x: [1920, 2600], v: 74, w: [420, -52], feel: 'Quiet, then everything at once', note: 'A slow ride, then a building in the fog. The key lies under a roof that breaks. Flip, push and break only work in the right order, and every piece was learned long before.' },
];
// feeling along the road: [x, puzzle tension, exploration]
const FEEL = [[0, .03, .1], [96, .06, .13], [192, .12, .12], [240, .22, .15], [288, .1, .16], [330, .44, .5], [392, .16, .93], [460, .2, .6], [540, .05, .2], [624, .3, .16], [720, .42, .88], [816, .09, .26], [912, .5, .14], [1008, .62, .26], [1056, .93, .48], [1110, .36, .28], [1200, .07, .1], [1296, .14, .18], [1392, .7, .14], [1488, .46, .24], [1584, .05, .3], [1700, .38, .9], [1784, .5, .5], [1852, .76, .34], [1920, .18, .14], [1980, .04, .08], [2092, .08, .95], [2148, .34, .62], [2202, .62, .34], [2260, .98, .26], [2320, .5, .3], [2400, .12, .5], [2520, .34, .97], [2600, .12, .9]];
function feelAt(x, k) {   // smooth and never overshooting: the slope is zero at every peak
  let i = 1; while (i < FEEL.length - 1 && FEEL[i][0] < x) i++;
  const [a, b] = [FEEL[i - 1], FEEL[i]], h = b[0] - a[0], t = clamp((x - a[0]) / h);
  const sl = (j) => { if (j <= 0 || j >= FEEL.length - 1) return 0; const l = (FEEL[j][k] - FEEL[j - 1][k]) / (FEEL[j][0] - FEEL[j - 1][0]), r = (FEEL[j + 1][k] - FEEL[j][k]) / (FEEL[j + 1][0] - FEEL[j][0]); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * sl(i - 1) + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * sl(i);
}
const PEAK = [[392, 2, 'A lab under the road', 0], [720, 2, 'The flip is found', 0], [1056, 1, 'The machine runs again', 0], [1700, 2, 'Up the tower', 0], [2092, 2, 'Into the fog', 2], [2260, 1, 'Last puzzle', 0], [2520, 2, 'The end', 0]];

// ---------- how the player gets through each area ----------
// [x, feet y, how, beat, { part: [dx, dy, opacity, turn] }, seconds, upside down]   w walk · f fall · c climb · j hop · r ride · s stand still
const RUN = {
  A: [[8, 138, 's', 1, 0, .4], [92, 138, 'w', 1], [135, 138, 'w', 2], [169, 138, 'w', 2, { p2: [34, 0] }], [188, 138, 'j', 2], [192, 138, 'w', 2]],
  B: [[194, 138, 's', 3, 0, .4], [211, 138, 'w', 3], [237, 138, 'w', 3, { p3: [26, 0] }], [237, 138, 's', 3, { p3: [26, 15] }, .5], [286, 138, 'w', 3]],
  C: [[290, 138, 's', 4, 0, .3], [313, 138, 'w', 4], [313, 138, 's', 4, { brk4: [0, 0, 0] }, .25], [316, 203, 'f', 4], [377, 203, 'w', 4], [377, 203, 's', 4, { wall4: [0, 0, 0] }, .25], [392, 175, 'c', 4], [448, 175, 'w', 4], [462, 153, 'c', 4], [486, 138, 'c', 4], [528, 138, 'w', 5], [574, 109, 'w', 5]],
  D: [[580, 109, 's', 6, 0, .3], [623, 109, 'w', 6], [645, 109, 'w', 6, { big6: [22, 0] }], [645, 109, 's', 6, { big6: [22, -80, 0] }, .7],
    [711, 109, 'w', 7], [711, 109, 's', 7, { tr7: [0, -61] }, .8], [762, 109, 'w', 8, { pl8: [0, -4] }], [858, 109, 'r', 8, { pl8: [96, -4] }],
    [917, 109, 'w', 9], [917, 109, 's', 9, { tr9: [0, -61] }, .5], [912, 109, 's', 9, { tr9: [0, -61, 0], brk9: [0, 0, 0] }, .25], [912, 109, 's', 9, { blk9: [0, 72] }, .5], [933, 92, 'c', 9], [951, 81, 'c', 9],
    [982, 128, 'f', 10], [982, 128, 's', 10, { tr10: [18, 94] }, .6], [982, 128, 's', 10, { brk10: [0, 0, 0] }, .25], [984, 203, 'f', 10, { tr10: [18, 162] }], [1000, 196, 'j', 11], [1062, 196, 'w', 11], [1093, 196, 'j', 11], [1048, 196, 'w', 11, { gear: [-43, 0] }], [1048, 196, 's', 11, { gear: [-43, -33] }, .8],
    [975, 201, 'w', 12, { pl12: [6, 67] }], [975, 134, 'r', 12, { pl12: [6, 0] }], [1138, 134, 'r', 12, { pl12: [169, 0] }], [1156, 109, 'c', 12],
    [1186, 109, 'w', 13], [1186, 109, 's', 13, 0, .5], [1248, 109, 'w', 13], [1266, 112, 'j', 14], [1296, 112, 'j', 14], [1326, 112, 'j', 14], [1350, 138, 'j', 14],
    [1369, 138, 'w', 15], [1369, 138, 's', 15, { tr15: [0, -89] }, .5], [1388, 138, 'w', 15, { tr15: [0, -89, 0], brk15: [0, 0, 0] }], [1388, 138, 's', 15, { blk15: [0, 101] }, .5], [1349, 138, 'j', 15], [1399, 138, 'w', 15, { blk15: [50, 101] }], [1412, 121, 'c', 15], [1429, 109, 'c', 15],
    [1436, 109, 'w', 16], [1436, 109, 's', 16, { brk16: [0, 0, 0], slab16: [0, -8] }, .9], [1546, 109, 'w', 16], [1584, 138, 'w', 17], [1630, 138, 'w', 17],
    [1645, 203, 'f', 18], [1683, 203, 'w', 18], [1700, 168, 'c', 18], [1745, 168, 'w', 18], [1745, 168, 's', 18, 0, .4], [1745, 7, 'r', 18, { plat18: [0, -161], gate18: [0, 0, .15] }],
    [1846, 7, 'w', 19], [1846, 7, 's', 19, { blk19: [0, 40] }, .6], [1846, 72, 'f', 19, { grey19: [0, 0, 0], blk19: [0, 105] }], [1846, 72, 's', 19, { plat19: [0, 68], blk19: [0, 173] }, .8], [1866, 140, 'f', 19], [1902, 140, 'j', 19], [1918, 138, 'w', 19]],
  E: [[1922, 138, 's', 20, 0, .3], [1942, 139, 'j', 20], [2026, 139, 'r', 20, { pl20: [82, 0] }], [2046, 138, 'j', 20], [2076, 138, 'w', 21], [2112, 111, 'w', 21], [2146, 111, 'w', 21],
    [2146, 111, 's', 22, 0, .3], [2146, 111, 's', 22, { crate: [0, -110] }, 1], [2204, 111, 'w', 23], [2322, 73, 'w', 23], [2292, 73, 'w', 23], [2274, 73, 'w', 23, { slab: [-18, 0] }], [2274, 73, 's', 23, { slab: [-52, 0] }, .8],
    [2294, 73, 'w', 24], [2204, 53, 'w', 24], [2146, 39, 'w', 24], [2146, 39, 's', 24, { crate: [0, -69] }, .6], [2153, 69, 'f', 24], [2226, 69, 'w', 24, { crate: [74, -69] }],
    [2226, 69, 's', 24, { crate: [77, -31] }, .32], [2226, 69, 's', 24, { crate: [77, -26], roof: [0, 0, 0] }, .14], [2226, 69, 's', 24, { crate: [77, 0] }, .3], [2257, 138, 'f', 24], [2262, 138, 'w', 24],
    [2280, 138, 'w', 25, { key: [18, 0] }], [2292, 134, 'w', 25, { key: [30, -15] }], [2307, 120, 'w', 25, { key: [45, -27] }], [2307, 120, 's', 25, { door: [0, 0, .1] }, .4], [2318, 111, 'w', 25, { key: [56, -27] }], [2350, 111, 'w', 25, { key: [88, -27] }], [2384, 138, 'w', 25, { key: [122, 0] }], [2392, 138, 'w', 25, { key: [130, 0] }],
    [2392, 138, 's', 25, { key: [146, -14] }, .45], [2406, 138, 'w', 25], [2420, 124, 'c', 25, { key: [158, -14] }], [2428, 124, 'w', 25, { key: [166, -14] }], [2428, 124, 's', 25, { key: [184, -31] }, .45], [2442, 124, 'w', 25], [2456, 107, 'c', 25, { key: [194, -31] }],
    [2466, 107, 'w', 26, { key: [204, -31] }], [2466, 107, 's', 26, { key: [204, -143] }, 1.1], [2554, 107, 'w', 26], [2554, 107, 's', 26, 0, .4], [2554, -15, 'f', 26, 0, 1, 1], [2492, -15, 'w', 26, 0, 0, 1], [2458, -15, 'w', 26, { key: [170, -143] }, 0, 1], [2458, -15, 's', 26, { key: [156, -143, 0] }, .6, 1]],
};
function timeline(area) {   // turns a RUN list into steps with start times
  const R = RUN[area.id], out = []; let t = 0, off = {}, p = [R[0][0], R[0][1]];
  R.forEach(([x, y, how, beat, parts, secs, up]) => {
    const dx = x - p[0], dy = y - p[1], dist = Math.hypot(dx, dy);
    const d = secs || { w: dist / area.v, r: dist / (area.v * .8), f: .28 + Math.abs(dy) / 240, c: .55, j: .42 + Math.abs(dx) / 190 }[how];
    const to = { ...off }; for (const k in (parts || {})) { const q = parts[k]; to[k] = [q[0], q[1], q[2] ?? (off[k] ? off[k][2] : 1), q[3] || 0]; }
    out.push({ t, d, a: p, b: [x, y], how, beat, up, from: off, to }); t += d; p = [x, y]; off = to;
  });
  return { steps: out, len: t };
}
const eio = (t) => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

// ---------- build ----------
export function buildPacing(col) {
  const box = $('div', 'pac', null, col);

  // ===== version 1 → version 4 =====
  const it = $('div', 'pver rv', null, box);
  const c1 = $('div', 'pv one', '<div class="pvh"><b>Version 1</b><span>A new mechanic in almost every room</span></div>', it);
  const f1 = $('div', 'pfig', `<svg viewBox="0 -6 1250 226" role="img" aria-label="Section of version 1">${draw(V1)}</svg>`, c1);
  const PIN = [[528, 126, 'Vines cut. Push and flip stay, and the room gets longer'], [633, 126, 'Conveyor added'], [742, 34, 'Room moved to later'], [874, 48, 'Room cut'], [1046, 186, 'Too much at once: made simpler and split in two']];
  PIN.forEach(([x, y], i) => { const e = $('i', 'pin', String(i + 1), f1); e.style.left = x / 12.5 + '%'; e.style.top = (y + 6) / 2.26 + '%'; });
  $('ol', 'pfix', PIN.map((p, i) => `<li><i class="pin">${i + 1}</i>${p[2]}</li>`).join(''), c1);
  const c2 = $('div', 'pwhy', null, it);
  c2.innerHTML = `<div class="bad"><h4>What went wrong</h4><p>Vines, a spring, a water tank: each room taught something new, used it once and dropped it. Players spent the level learning rules instead of playing with them, and one puzzle ran straight into the next.</p></div>
    <div class="good"><h4>What version 4 does instead</h4><p>All five tools appear by beat 8. After that, every room is a new use of the same tools. The flip returns in ${uses('flip')} of ${BEATS.length} beats: first alone, then combined. Quiet walks in between leave time to breathe and look around.</p>
    <ol class="psteps"><li>Teach</li><li>Practise</li><li>Combine</li><li>Surprise</li></ol></div>`;

  // ===== learn first, need later =====
  const lf = $('div', 'plearn rv', null, box);
  $('div', 'pvh mid', '<b>Learn it first, need it later</b>', lf);
  $('p', 'plead', 'What a hard puzzle needs is always placed early on the road. Each mechanic first happens on its own: nothing to press, nothing to solve. The player sees the rule, and uses it on purpose later.', lf);
  const vid = (n, p) => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.src = url(`clips/${n}.mp4`); v.poster = url(`clips/${n}.jpg`); v.dataset.auto = 1; p.appendChild(v); };
  const lg = $('div', 'plg', null, lf);
  [['flip', 'p_flip', 'In the canyon lab, crates drift up inside the light. The camera turns to show it.', 'm_float', 'In the factory, the player flips a crate by hand to clear the way.'],
   ['brk', 'p_break', 'The bridge breaks under the player’s feet. This material does not hold.', 'p_key', 'The last key lies under a roof that breaks the same way. Push a crate in.'],
   ['move', 't_move', 'The machine line is already running when the player walks in.', 't_water', 'The same moving plates become the way across the water.']].forEach(([k, v1, t1, v2, t2]) => {
    const c = $('div', 'plc', `<h4 style="background:${TOOL[k][1]}">${TOOL[k][0]}</h4>`, lg);
    const a = $('div', 'plv', null, c); vid(v1, a); $('p', null, `<b>First, it just happens</b>${t1}`, c);
    $('div', 'par', '<svg viewBox="0 0 24 24"><path d="M12 3V20M5 13L12 20L19 13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', c);
    const b = $('div', 'plv', null, c); vid(v2, b); $('p', null, `<b class="r">Later, it solves a puzzle</b>${t2}`, c);
  });

  // ===== version 4: section, tools and feeling on one axis =====
  const main = $('div', 'pmain rv', null, box);
  $('div', 'pvh mid', '<b>Version 4</b><span>One mechanic, many variations</span>', main);
  const cw = $('div', 'ctaw', null, main), go = cta('Click an area: watch the player and the feeling move together', cw);
  const chart = $('div', 'pchart', null, main);
  const names = $('div', 'prow pnames', '<div class="pg"></div><div class="px"></div>', chart);
  const rs = $('div', 'prow psec', `<div class="pg"><b>Section</b><span><i style="background:${COL.R}"></i>Touch or push</span><span><i style="background:${COL.O}"></i>Flips or moves</span><span><i style="background:${COL.B}"></i>Breaks</span></div><div class="px"><svg viewBox="0 -60 ${FULL} 272" role="img" aria-label="Section of version 4">${draw(V4)}${Object.keys(DYN).map((k) => `<path d="${DYN[k][1]}" fill="${COL[DYN[k][0]]}"/>`).join('')}</svg></div>`, chart);
  const rt = $('div', 'prow ptool', `<div class="pg"><b>Tools used</b>${Object.keys(TOOL).map((k) => `<span><i style="background:${TOOL[k][1]}"></i>${TOOL[k][0]}<em>×${uses(k)}</em></span>`).join('')}<span class="fs"><i></i>First seen, no puzzle</span></div><div class="px"></div>`, chart);
  const pts = Array.from({ length: FULL / 5 + 1 }, (_, i) => i * 5), line = (k) => 'M' + pts.map((x) => `${x} ${(300 - feelAt(x, k) * 270).toFixed(1)}`).join('L');
  const rc = $('div', 'prow pcurve', `<div class="pg"><b>Feeling</b><span><i class="l t"></i>Puzzle tension</span><span><i class="l e"></i>Exploration</span></div><div class="px"><svg viewBox="0 0 ${FULL} 310" preserveAspectRatio="none" aria-hidden="true"><path d="${line(2)}L${FULL} 310L0 310Z" fill="#2F7D74" fill-opacity=".09"/><path d="${line(1)}L${FULL} 310L0 310Z" fill="#C4362C" fill-opacity=".08"/><path class="e" d="${line(2)}"/><path class="t" d="${line(1)}"/></svg></div>`, chart);
  const px = (r) => r.querySelector('.px'), pc = (x) => x / FULL * 100 + '%';
  AREA.forEach((a) => { const e = $('button', 'pn', `<span class="zl">${a.id}</span><b>${a.name}</b>`, px(names)); e.style.left = pc(a.x[0]); e.style.width = pc(a.x[1] - a.x[0]); e.onclick = () => { go.classList.add('done'); open(a.id); }; a.tab = e; });
  const keys = Object.keys(TOOL), pill = BEATS.map(([x, , tools], i) => {
    const e = $('div', 'pb', `<u>${i + 1}</u>`, px(rt)); e.style.left = pc(x);
    if (tools.length > 1) { const r = tools.map((k) => keys.indexOf(k)).sort((a, b) => a - b); const s = $('s', null, '', e); s.style.setProperty('--a', r[0]); s.style.setProperty('--n', r[r.length - 1] - r[0]); }
    tools.forEach((k) => { const q = $('i', null, '', e); q.style.background = TOOL[k][1]; q.style.setProperty('--a', keys.indexOf(k)); });
    if (!tools.length) e.classList.add('rest');
    return e;
  });
  [['flip', 240], ['move', 768]].forEach(([k, x]) => { const q = $('i', 'pf', '', px(rt)); q.style.left = pc(x); q.style.color = TOOL[k][1]; q.style.setProperty('--a', keys.indexOf(k)); });
  { const q = pill[3].querySelector('i'); q.className = 'ho'; q.style.color = TOOL.brk[1]; q.style.background = ''; }
  PEAK.forEach(([x, k, t, left]) => { const e = $('div', 'pk ' + (k === 1 ? 't' : 'e') + ['', ' lf', ' rt'][left], t, px(rc)); e.style.left = pc(x); e.style.top = (300 - feelAt(x, k) * 270) / 3.1 + '%'; });
  // the player on the overview, and the two dots that ride the curves
  const me = $('div', 'pme', null, px(rs)), d1 = $('div', 'pd t', null, px(rc)), d2 = $('div', 'pd e', null, px(rc)), now = $('div', 'pnow', null, chart);
  const hit = $('div', 'phit', null, chart);
  AREA.forEach((a) => { const e = $('button', 'ph', '', hit); e.setAttribute('aria-label', a.name); e.style.left = pc(a.x[0]); e.style.width = pc(a.x[1] - a.x[0]); e.onclick = () => { go.classList.add('done'); open(a.id); }; e.onmouseenter = () => a.tab.classList.add('hv'); e.onmouseleave = () => a.tab.classList.remove('hv'); a.hit = e; });

  // ===== the chosen area, close up =====
  const zoom = $('div', 'pzoom rv', null, box);
  const stage = $('div', 'pstage', null, zoom), side = $('div', 'pside', null, zoom), cards = $('div', 'pcards', null, box);
  const ASP = 1.9; let VW = 410, VH = VW / ASP, vy = 0;   // the window: how much of the section is shown
  stage.innerHTML = `<svg viewBox="0 -60 ${VW} ${VH}"><g class="w">${draw(V4)}${Object.keys(DYN).map((k) => `<path class="dy" data-k="${k}" d="${DYN[k][1]}" fill="${COL[DYN[k][0]]}"/>`).join('')}
    <g class="man"><circle class="hl" cy="-8" r="13"/><g class="fig"><path class="lg a" d="M0 -7L-2.600 0"/><path class="lg b" d="M0 -7L2.600 0"/><path d="M0 -7V-12"/><path d="M-3.200 -8L0 -11.500L3.200 -8"/><circle cy="-14.300" r="2.300"/></g></g></g></svg>`;
  const svg = stage.querySelector('svg'), man = stage.querySelector('.man'), lgA = stage.querySelector('.lg.a'), lgB = stage.querySelector('.lg.b');
  const parts = {}; stage.querySelectorAll('.dy').forEach((e) => { const b = DYN[e.dataset.k][1].match(/-?[\d.]+/g).map(Number); parts[e.dataset.k] = { e, c: [0, 0], b }; });
  let cur = null, tl = null, t0 = 0, last = 0, tnow = 0, seen = false, raf = 0, beat = 0, cardEl = [], view = null;
  const HOLD = 1.2;

  function open(id) {
    const a = cur = AREA.find((q) => q.id === id); tl = a.tl || (a.tl = timeline(a)); tnow = 0; beat = 0; view = null;
    AREA.forEach((q) => { q.tab.classList.toggle('on', q === a); q.hit.classList.toggle('on', q === a); });
    VW = a.w[0]; VH = VW / ASP; vy = a.w[1];
    side.innerHTML = `<div class="hd"><span class="zl big">${a.id}</span><div><div class="lab">${a.name}</div><h3>${a.feel}</h3></div></div><p>${a.note}</p>
      <div class="pm t"><span>Puzzle tension</span><b><i></i></b></div><div class="pm e"><span>Exploration</span><b><i></i></b></div><div class="pbt"></div>`;
    cards.innerHTML = ''; cardEl = [];
    BEATS.forEach((b, i) => {
      if (b[0] < a.x[0] || b[0] >= a.x[1]) return;
      const c = $('button', 'pc', `<div><i>${i + 1}</i><b>${b[1]}</b></div><p>${b[3]}</p><div class="chips">${b[2].length ? b[2].map((k) => `<span style="background:${TOOL[k][1]}">${TOOL[k][0]}</span>`).join('') : '<span class="rest">Rest</span>'}</div>`, cards);
      c.onclick = () => { const s = tl.steps.find((q) => q.beat === i + 1); if (s) tnow = s.t; }; cardEl[i + 1] = c;
    });
    const n = cards.children.length; cards.style.setProperty('--n', n > 8 ? 7 : n); cards.style.setProperty('--m', n > 8 ? 5 : n > 5 ? 4 : n);
    paint(0);
  }
  function paint(dt) {
    const t = Math.min(tnow, tl.len - 1e-3), s = tl.steps.find((q) => t < q.t + q.d) || tl.steps[tl.steps.length - 1], k = clamp((t - s.t) / s.d);
    let x = s.a[0] + (s.b[0] - s.a[0]) * k, y = s.a[1] + (s.b[1] - s.a[1]) * k;
    if (s.how === 'f') { x = s.a[0] + (s.b[0] - s.a[0]) * Math.min(1, k * 2); y = s.a[1] + (s.b[1] - s.a[1]) * k * k; }
    if (s.how === 'c') { const q = clamp(k / .65), w = clamp((k - .45) / .55); y = s.a[1] + (s.b[1] - s.a[1]) * eio(q) - Math.sin(Math.PI * w) * 2; x = s.a[0] + (s.b[0] - s.a[0]) * eio(w); }
    if (s.how === 'j') y -= Math.sin(Math.PI * k) * 24;
    const pk = s.how === 'w' || s.how === 'r' ? k : eio(k);
    for (const n in parts) {
      const o = parts[n], a = s.from[n] || [0, 0, 1, 0], b = s.to[n] || a, v = a.map((q, i) => q + (b[i] - q) * pk);
      if (n === 'cargo') v[1] = (tnow * 14) % 32.6;
      const cx = (o.b[0] + 30) + v[0], cy = o.b[1] + 2 + v[1];
      o.e.setAttribute('transform', `${v[3] ? `rotate(${v[3].toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})` : ''}translate(${v[0].toFixed(2)} ${v[1].toFixed(2)})`); o.e.style.opacity = v[2].toFixed(2);
    }
    const walk = s.how === 'w' ? Math.sin(tnow * 13) : s.how === 'j' || s.how === 'f' ? 1 : 0, dir = s.b[0] < s.a[0] ? -1 : 1;
    const flip = s.up ? (s.how === 'f' ? Math.cos(Math.PI * clamp(k * 1.4 - .2)) : -1) : 1;   // turned over = standing on the ceiling
    man.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${dir} ${flip.toFixed(3)})`);
    lgA.setAttribute('d', `M0 -7L${(-2.4 * (walk || 1)).toFixed(2)} 0`); lgB.setAttribute('d', `M0 -7L${(2.4 * (walk || 1)).toFixed(2)} 0`);
    // the window follows the player; short areas simply sit in the middle
    const [a0, a1] = cur.x, w = a1 - a0, tx = w <= VW ? a0 + w / 2 - VW / 2 : clamp(x - VW * .42, a0 - 14, Math.min(a1 - VW + 14, FULL - VW));
    view = view == null || !dt ? tx : view + (tx - view) * (1 - Math.exp(-dt * 5)); const ty = cur.id === 'D' && x > 1560 ? clamp(y - VH * .62, -60, 0) : cur.w[1]; vy = dt ? vy + (ty - vy) * (1 - Math.exp(-dt * 3.5)) : ty;
    svg.setAttribute('viewBox', `${clamp(view, -20, FULL - VW + (cur.id === 'E' ? 0 : 20)).toFixed(2)} ${vy.toFixed(2)} ${VW} ${VH.toFixed(2)}`);
    // the same moment on the big chart
    const p1 = feelAt(x, 1), p2 = feelAt(x, 2);
    me.style.left = pc(x); me.style.top = (y - 7 + 60) / 2.72 + '%'; now.style.setProperty('--x', x / FULL);
    [[d1, p1], [d2, p2]].forEach(([e, v]) => { e.style.left = pc(x); e.style.top = (300 - v * 270) / 3.1 + '%'; });
    side.querySelectorAll('.pm i').forEach((e, i) => { e.style.width = (i ? p2 : p1) * 100 + '%'; });
    if (s.beat !== beat) {
      beat = s.beat; const b = BEATS[beat - 1];
      cardEl.forEach((e, i) => e.classList.toggle('on', i === beat)); pill.forEach((e, i) => e.classList.toggle('on', i === beat - 1));
      side.querySelector('.pbt').innerHTML = `<small>Beat ${beat} of ${BEATS.length}</small><b>${b[1]}</b><span>${b[3]}</span>`;
    }
  }
  const tick = (n) => { if (!seen) { raf = 0; return; } const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; tnow += dt; if (tnow > tl.len + HOLD) { tnow = 0; view = null; } paint(dt); raf = requestAnimationFrame(tick); };
  open('D');
  const vis = new Set(); new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); seen = vis.size > 0; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: .05 }).observe(chart);
  new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); seen = vis.size > 0; if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { threshold: .05 }).observe(zoom);
  return { open, seek: (b) => { tnow = tl.steps.find((q) => q.beat === b).t; paint(0); }, at: (t) => { tnow = t; paint(0); }, len: () => tl.len };
}

export const PCSS = String.raw`
/* ---------- 08 pacing ---------- */
#ud #pacing .pac{--w:min(calc(100vw - var(--side) - 40px),1760px);width:var(--w);margin-left:max(calc((100% - 100vw) / 2 + 40px),calc((100% - var(--w)) / 2 - var(--side) / 2 + 20px));--g:clamp(142px,9.800vw,176px)}
#ud .pmain>.pvh.mid,#ud .pmain>.ctaw{padding-left:calc(var(--side) - 40px)}
#ud .pver{display:grid;grid-template-columns:minmax(0,1.500fr) minmax(0,1fr);gap:clamp(24px,2.600vw,48px);align-items:center;margin-bottom:clamp(52px,7vh,84px)}
#ud .pvh{display:flex;align-items:baseline;gap:14px;margin-bottom:18px;flex-wrap:wrap}#ud .pvh.mid{justify-content:center;margin-bottom:16px}
#ud .pvh b{font:800 clamp(22px,1.900vw,32px)/1.100 Figtree}#ud .pvh span{font:600 clamp(16px,1.200vw,20px)/1.250 Figtree;color:var(--red)}
#ud .pfig{position:relative}#ud .pfig svg{display:block;width:100%;height:auto}
#ud i.pin{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#C4362C;color:#fff;font:800 14px/1 Figtree;font-style:normal;flex:none;box-shadow:0 0 0 3px #EEEBE5}
#ud .pfig i.pin{position:absolute;transform:translate(-50%,-50%)}
#ud .pfix{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:10px 26px}#ud .pfix li{display:flex;align-items:center;gap:10px;font:600 clamp(14px,.950vw,16px)/1.300 Figtree}
#ud .pwhy{display:flex;flex-direction:column;gap:14px}
#ud .pwhy>div{border-radius:12px;padding:clamp(18px,1.500vw,26px)}#ud .pwhy .bad{background:#E3DED5}#ud .pwhy .good{background:#CDEBDA}
#ud .pwhy h4{font:800 clamp(17px,1.200vw,20px)/1.200 Figtree;margin:0 0 9px}#ud .pwhy p{font-size:clamp(15px,1vw,17px);line-height:1.520;margin:0;color:#34312D}
#ud .psteps{list-style:none;margin:16px 0 0;padding:0;display:flex;gap:6px}#ud .psteps li{flex:1;text-align:center;background:#2F7D74;color:#fff;font:700 clamp(12.500px,.900vw,15px)/1 Figtree;padding:11px 14px 11px 20px;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%,10px 50%)}#ud .psteps li:first-child{clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%);padding-left:12px}
#ud .plearn{margin-bottom:clamp(56px,8vh,92px)}#ud .plearn .pvh.mid,#ud .plearn .plead{position:relative;left:calc(var(--side) / 2 - 20px)}
#ud .plead{max-width:820px;margin:0 auto 26px;text-align:center;font-size:clamp(16px,1.100vw,19px);line-height:1.550;color:var(--ink2)}
#ud .plg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(16px,1.500vw,28px)}
#ud .plc{background:#F8F6F2;border-radius:12px;padding:clamp(14px,1.100vw,20px)}
#ud .plc h4{display:inline-block;color:#fff;font:800 clamp(15px,1vw,17px)/1 Figtree;border-radius:20px;padding:9px 15px;margin:0 0 13px}
#ud .plv{aspect-ratio:2.100;border-radius:8px;overflow:hidden;background:#2B2926}#ud .plv video{display:block;width:100%;height:100%;object-fit:cover}
#ud .plc p{font:500 clamp(14.500px,.980vw,16.500px)/1.450 Figtree;color:var(--ink2);margin:11px 0 0;min-height:4.900em}#ud .plc p b{display:block;font-weight:800;font-size:clamp(15px,1.050vw,17.500px);color:var(--ink);margin-bottom:3px}#ud .plc p b.r{color:#C4362C}
#ud .par{display:flex;justify-content:center;color:#C4362C;margin:4px 0 12px}#ud .par svg{width:26px;height:26px}
#ud .pchart{position:relative}
#ud .prow{display:grid;grid-template-columns:var(--g) minmax(0,1fr)}#ud .prow .px{position:relative}
#ud .prow .pg{padding-right:14px;display:flex;flex-direction:column;justify-content:center;font:600 clamp(12.500px,.850vw,14.500px)/1.200 Figtree}
#ud .prow .pg>b{font:800 clamp(15px,1vw,17px)/1.200 Figtree}
#ud .pnames .px{height:46px}
#ud .pn{position:absolute;top:0;height:38px;display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;border-radius:8px;transition:background .25s,color .25s}
#ud .pn .zl{width:26px;height:26px;font-size:14px}#ud .pn b{font:700 clamp(13px,.950vw,16px)/1 Figtree}
#ud .pn:nth-child(1) b,#ud .pn:nth-child(2) b{display:none}
@media (max-width:1700px){#ud .pn:nth-child(3) b{display:none}#ud .pn .zl{width:22px;height:22px;font-size:12.500px}#ud .pfig i.pin{width:21px;height:21px;font-size:12px;box-shadow:0 0 0 2px #EEEBE5}}
#ud .pn.hv,#ud .pn:hover{background:#F8F6F2}#ud .pn.on{background:#C4362C;color:#fff}#ud .pn.on .zl{background:#fff;color:#C4362C}
#ud .psec .pg{gap:7px}#ud .psec .pg span{display:flex;align-items:center;gap:8px}#ud .psec .pg i{width:11px;height:11px;border-radius:2px;flex:none}#ud .psec svg{display:block;width:100%;height:auto}
#ud .ptool{margin-top:14px;--rh:clamp(20px,1.450vw,25px)}#ud .ptool .pg{display:block;padding-top:0}
#ud .ptool .pg>b{display:block;height:28px;line-height:28px}#ud .ptool .pg span{display:flex;align-items:center;gap:8px;height:var(--rh);white-space:nowrap}
#ud .ptool .pg span i{width:11px;height:11px;border-radius:3px;flex:none}#ud .ptool .pg em{margin-left:auto;font-style:normal;font-weight:700;color:var(--ink2)}
#ud .ptool .px{height:calc(28px + var(--rh) * 5);background:linear-gradient(#0000 28px,#E6E1D8 28px) no-repeat;border-radius:8px}
#ud .pb{position:absolute;top:0;width:clamp(17px,1.350vw,24px);bottom:0;transform:translateX(-50%)}
#ud .pb u{display:grid;place-items:center;height:22px;text-decoration:none;font:700 clamp(11px,.780vw,13.500px)/1 Figtree;color:var(--ink2);border-radius:11px}
#ud .pb.on u{background:#C4362C;color:#fff}
#ud .pb i{position:absolute;left:2px;right:2px;height:calc(var(--rh) - 7px);top:calc(28px + var(--rh) * var(--a) + 3.500px);border-radius:5px}
#ud .pf{position:absolute;transform:translateX(-50%);width:clamp(13px,1.100vw,20px);height:calc(var(--rh) - 7px);top:calc(28px + var(--rh) * var(--a) + 3.500px);border-radius:5px}
#ud .pf,#ud .pb i.ho{background:#F8F6F2;box-shadow:inset 0 0 0 3px currentColor;z-index:1}
#ud .ptool .pg .fs i{background:#F8F6F2;box-shadow:inset 0 0 0 3px #55504A;width:13px;height:13px;margin-left:-1px}
#ud .pb s{position:absolute;left:50%;width:4px;margin-left:-2px;background:#161514;opacity:.5;top:calc(28px + var(--rh) * (var(--a) + .5));height:calc(var(--rh) * var(--n))}
#ud .pcurve{margin-top:14px}#ud .pcurve .pg{gap:9px}#ud .pcurve .pg span{display:flex;align-items:center;gap:8px}
#ud .pcurve .l{width:22px;height:4px;border-radius:2px;background:#C4362C;flex:none}#ud .pcurve .l.e{background:#2F7D74}
#ud .pcurve .px{height:clamp(170px,12.500vw,230px);background:#F8F6F2;border-radius:8px}#ud .pcurve svg{position:absolute;inset:0;width:100%;height:100%;border-radius:8px}
#ud .pcurve svg .t,#ud .pcurve svg .e{fill:none;stroke-width:3.500;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke:#C4362C}#ud .pcurve svg .e{stroke:#2F7D74}
#ud .pk{position:absolute;transform:translate(-50%,-100%);margin-top:-9px;font:700 clamp(12px,.830vw,14px)/1.150 Figtree;white-space:nowrap;color:#2F7D74}#ud .pk.t{color:#A92C23}#ud .pk.lf{transform:translate(-12%,-100%)}#ud .pk.rt{transform:translate(-78%,-100%)}
#ud .phit{position:absolute;left:var(--g);right:0;top:46px;bottom:0;z-index:4}
#ud .ph{position:absolute;top:0;bottom:0;background:#EEEBE5a6;transition:background .3s}#ud .ph:hover{background:#EEEBE54d}#ud .ph.on{background:none;border-radius:8px;box-shadow:0 0 0 2px #C4362C}
#ud .pnow{position:absolute;z-index:5;top:46px;bottom:0;left:calc(var(--g) + (100% - var(--g)) * var(--x,0));width:2px;margin-left:-1px;background:#6B3FA0;opacity:.35;pointer-events:none}
#ud .pme{position:absolute;z-index:6;width:14px;height:14px;margin:-7px;border-radius:50%;background:#6B3FA0;border:2.500px solid #fff;box-shadow:0 0 0 1.500px #6B3FA0;pointer-events:none}
#ud .pme:after{content:"";position:absolute;inset:-9px;border-radius:50%;background:#6B3FA0;opacity:.35;animation:udping 1.600s ease-out infinite}
#ud .psec .px,#ud .pcurve .px{z-index:auto}
#ud .pd{position:absolute;z-index:6;width:15px;height:15px;margin:-7.500px;border-radius:50%;background:#C4362C;border:3px solid #fff;box-shadow:0 1px 5px #0004;pointer-events:none}#ud .pd.e{background:#2F7D74}
#ud .pzoom{display:grid;grid-template-columns:minmax(0,1.620fr) minmax(0,1fr);gap:clamp(22px,2.200vw,42px);margin-top:clamp(30px,4vh,46px);align-items:center}
#ud .pstage{background:#DDD8CE;border-radius:10px;overflow:hidden}#ud .pstage svg{display:block;width:100%;height:auto}
#ud .man .hl{fill:#6B3FA0;opacity:.18;animation:udhl 1.500s ease-in-out infinite}@keyframes udhl{50%{opacity:.36}}
#ud .man .fig path{fill:none;stroke:#6B3FA0;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}#ud .man .fig circle{fill:#6B3FA0}
#ud .pside .hd{display:flex;align-items:center;gap:13px}#ud .pside h3{font:800 clamp(20px,1.500vw,26px)/1.150 Figtree;margin-top:5px}
#ud .pside>p{font-size:clamp(15px,1vw,17.500px);line-height:1.520;color:var(--ink2);margin:15px 0 18px}
#ud .pm{display:grid;grid-template-columns:118px 1fr;align-items:center;gap:12px;font:700 14.500px/1 Figtree;margin-bottom:11px}#ud .pm b{height:12px;border-radius:6px;background:#DDD8CE;overflow:hidden}#ud .pm i{display:block;height:100%;border-radius:6px;background:#C4362C}#ud .pm.e i{background:#2F7D74}
#ud .pbt{margin-top:18px;background:#EBB9AA;border-radius:10px;padding:13px 16px 15px;display:flex;flex-direction:column;gap:5px;min-height:104px}
#ud .pbt small{font:700 11.500px/1 Figtree;letter-spacing:.140em;text-transform:uppercase;color:#161514b8;margin-bottom:3px}#ud .pbt b{font:800 clamp(17px,1.200vw,20px)/1.200 Figtree}#ud .pbt span{font:600 clamp(14.500px,1vw,17px)/1.380 Figtree}
#ud .pcards{display:grid;grid-template-columns:repeat(var(--n),minmax(0,340px));justify-content:center;gap:12px;margin-top:22px}@media (max-width:1700px){#ud .pcards{grid-template-columns:repeat(var(--m),minmax(0,340px))}}@media (max-width:1000px){#ud .pcards{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}}
#ud .pc{text-align:left;background:#F8F6F2;border-radius:10px;padding:14px 15px 15px;display:flex;flex-direction:column;gap:8px;transition:box-shadow .25s,background .25s}
#ud .pc:hover{background:#fff}#ud .pc.on{box-shadow:0 0 0 2px #C4362C;background:#fff}
#ud .pc>div:first-child{display:flex;align-items:center;gap:9px}#ud .pc>div>i{display:grid;place-items:center;font:800 13px/1 Figtree;width:25px;height:25px;border-radius:50%;background:#161514;color:#F8F6F2;flex:none}#ud .pc.on>div>i{background:#C4362C}
#ud .pc b{font:800 clamp(15px,1vw,17px)/1.200 Figtree}#ud .pc p{font:500 clamp(14px,.930vw,16px)/1.400 Figtree;color:var(--ink2);margin:0;flex:1}
#ud .pc .chips{display:flex;flex-wrap:wrap;gap:5px}#ud .pc .chips span{font:700 12px/1 Figtree;color:#fff;padding:6px 9px;border-radius:20px}#ud .pc .chips .rest{background:#DDD8CE;color:#55504A}
@media (max-width:1000px){#ud #pacing .pac{width:100%;margin-left:0;--g:0px}#ud .pver,#ud .pzoom,#ud .plg{grid-template-columns:minmax(0,1fr)}#ud .prow{display:block}#ud .prow .pg{padding-bottom:8px}#ud .pn b,#ud .pk{display:none}}
@media (prefers-reduced-motion:reduce){#ud .pme:after,#ud .man .hl{animation:none}}
`;
