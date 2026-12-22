// 06 Level Map + 07 Mission Flow.
// The plan (clips/plan*.webp) and the side cut (clips/side.png) are drawn from the real meshes of Area1-1.unity.
// Everything placed on them is written in world metres (x, z) and turned into map px by m(): 1 px = 0.5 m.
import { url } from './media.js';
import { ZPATH, UNDER, CEIL, WALK, WLEN } from './leveldata.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const INK = '#161514', RED = '#C4362C', PUR = '#6B3FA0', GRN = '#2F7D74', PAPER = '#F8F6F2';
const MW = 1166, MH = 1024;
const m = ([x, z]) => [(x + 138) * 2, (112 - z) * 2];
const sec = (t) => { const [a, b] = t.split(':'); return +a * 60 + +b; };
const root = () => document.getElementById('ud');
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// one look for every "you can click this" line on the page
const HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V4.8a1.8 1.8 0 0 1 3.6 0V10l5.3 1.1a2.4 2.4 0 0 1 1.9 2.7l-.7 4.2a4 4 0 0 1-4 3.4h-2.7a4 4 0 0 1-3.2-1.6L4.9 14.500a1.700 1.700 0 0 1 2.600-2.200L9 13.600Z" fill="currentColor"/></svg>';
export const cta = (text, parent) => $('div', 'cta', `<i>${HAND}</i><span>${text}</span>`, parent);

// ---------- icons (drawn inside a r=15 badge, centred on 0,0) ----------
const st = (c = INK, w = 2.2) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const IC = {
  save: `<path d="M-4 8V-8L7 -4L-4 0" fill="${RED}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
  push: `<rect x="-8" y="-6" width="9" height="12" fill="#C9C3B9" stroke="${INK}" stroke-width="2"/><path d="M3 0H9M6 -3L9 0L6 3" ${st()}/>`,
  climb: `<path d="M-9 8H-1V1H5V-6H9" ${st(INK, 2.4)}/><path d="M-6 1V-7M-9 -4L-6 -7L-3 -4" ${st(RED, 2.1)}/>`,
  down: `<path d="M-8 -6H-2V0H4V6H9" ${st(INK, 2.4)}/><path d="M-6 1V8M-8.500 5.500L-6 8L-3.500 5.500" ${st(RED, 2)}/>`,
  hidden: `<path d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z" fill="#7FB8B2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
  view: `<path d="M-9 0Q0 -8 9 0Q0 8 -9 0Z" ${st()}/><circle r="2.8" fill="${INK}"/>`,
  key: `<rect x="-6" y="-6" width="12" height="12" fill="#E2B54E" stroke="${INK}" stroke-width="2.2" transform="rotate(45)"/>`,
  flip: `<path d="M-4 8V-7M-7.500 -3.500L-4 -7L-.5 -3.500M4 -8V7M.5 3.500L4 7L7.500 3.500" ${st()}/>`,
  smash: `<rect x="-5" y="-9" width="10" height="8" fill="#C9C3B9" stroke="${INK}" stroke-width="2"/><path d="M-9 5L-4 2L0 6L4 2L9 5" ${st(RED)}/>`,
  line: `<path d="M-8 3H8" stroke="${INK}" stroke-width="2.2"/><circle cx="-6" cy="5.500" r="2.400" fill="${INK}"/><circle cx="6" cy="5.500" r="2.400" fill="${INK}"/><rect x="-4" y="-6" width="8" height="7" fill="#C9C3B9" stroke="${INK}" stroke-width="1.800"/>`,
  gear: `<circle r="4.600" ${st(INK, 2.4)}/><path d="M0 -9V-5M0 5V9M-9 0H-5M5 0H9M-6.400 -6.400L-3.600 -3.600M3.600 3.600L6.400 6.400M-6.400 6.400L-3.600 3.600M3.600 -3.600L6.400 -6.400" ${st()}/>`,
  water: `<path d="M-9 1Q-4.500 -3 0 1T9 1M-9 7Q-4.500 3 0 7T9 7" ${st('#4F78A8', 2.3)}/><rect x="-5" y="-7" width="10" height="4" fill="#C96458" stroke="${INK}" stroke-width="1.800"/>`,
  // the player, upside down on a ceiling line / back on the floor
  self: `<path d="M-9 -9H9" stroke="${PUR}" stroke-width="2.600" stroke-linecap="round"/><path d="M-3 -8L0 -3V2M3 -8L0 -3M-4 2L0 0L4 2" ${st(PUR)}/><circle cy="6" r="3" fill="${PUR}"/>`,
  selfback: `<path d="M-9 9H9" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/><path d="M-3 8L0 3V-2M3 8L0 3M-4 -2L0 0L4 -2" ${st(RED)}/><circle cy="-6" r="3" fill="${RED}"/>`,
  lift: `<rect x="-8" y="-2" width="16" height="4" fill="#C96458" stroke="${INK}" stroke-width="1.800"/><path d="M0 -4.500V-10M-2.800 -7.500L0 -10L2.800 -7.500M0 4.500V10M-2.800 7.500L0 10L2.800 7.500" ${st(INK, 2)}/>`,
  puzzle: `<path d="M-7 -7H7V7H-7Z" ${st()}/><path d="M-7 0H7M0 -7V7" stroke="${RED}" stroke-width="2"/>`,
  final: `<path d="M0 -9L2.600 -3H9L4 1L6 8L0 4L-6 8L-4 1L-9 -3H-2.600Z" fill="${RED}" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/>`,
};
const badge = (k, r, cls = '') => `<circle r="${r}" class="bg ${cls}"/><g transform="scale(${(r / 15).toFixed(3)})">${IC[k]}</g>`;
const smallIcon = (k, fl = '') => `<svg viewBox="-17 -17 34 34" aria-hidden="true"><circle r="15" fill="${fl === 'up' ? '#E9DDF6' : fl === 'opt' ? '#CDEBDB' : PAPER}" stroke="${INK}" stroke-width="2.200"/>${IC[k]}</svg>`;

// markers of the whole level
const PRIM = [['save', 118, -369.5], ['hidden', -41, -341], ['hidden', -8, -205], ['key', 0, -97], ['hidden', 0, 4], ['self', -103, 31], ['selfback', 85, 4], ['key', 350, -26], ['final', 400, 1]];

// ---------- the road (world metres), laid out square through the real doorways ----------
const ROAD = {
  A: [[118, -369.5], [82, -369.5], [66, -353.5], [66, -339], [50, -323], [37, -323], [28, -314], [28, -306]],
  B: [[28, -306], [21, -299], [-3, -299], [3, -293], [3, -281], [24, -281], [24, -259], [9, -259], [9, -244]],
  C: [[9, -244], [9, -227], [0, -218], [0, -178], [18, -178], [24, -172], [24, -155], [0, -155], [0, -145]],
  D: [[0, -145], [0, -97], [-51, -97], [-51, -116], [29, -116], [29, -87], [0, -87], [0, -60], [39, -60], [39, -38], [17, -38], [17, -18], [-21, -18], [-21, -9], [5, -9], [5, 12], [-13, 12], [-13, -3], [-36.5, -3], [-36.5, 56], [-100, 56], [-103, 53], [-103, 31]],
  up: [[-103, 31], [-93, 41], [65, 42], [77, 42], [89, 30], [89, 22.5], [85, 18.5], [85, 4]],
  D3: [[85, 4], [85, -12.5], [97, -12.5], [97, -3], [105.5, 5.5], [112, 5.5]],
  E: [[112, 5.5], [287, 5.5], [293, -0.5], [322, -0.5], [322, 34], [352, 34], [352, -26], [345, -26], [345, -0.5], [376, -0.5], [386, 9.5], [425, 9.5], [425, -10], [396.5, -10], [396.5, 1]],
  spur: [[-3, -299], [-41, -337], [-41, -341]],
};
const TRIP = { A: ROAD.A, B: [...ROAD.B.slice(0, 3), ...ROAD.spur.slice(1), ...ROAD.spur.slice(0, 2).reverse(), ...ROAD.B.slice(3)], C: ROAD.C, D: [...ROAD.D, ...ROAD.up.slice(1), ...ROAD.D3.slice(1)], E: ROAD.E };
// polyline with rounded corners
function round(pts, r = 9) {
  const p = pts.map(m); let d = `M${p[0].join(' ')}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q = Math.min(r, l1 / 2, l2 / 2);
    d += `L${(b[0] + (a[0] - b[0]) / l1 * q).toFixed(1)} ${(b[1] + (a[1] - b[1]) / l1 * q).toFixed(1)}Q${b.join(' ')} ${(b[0] + (c[0] - b[0]) / l2 * q).toFixed(1)} ${(b[1] + (c[1] - b[1]) / l2 * q).toFixed(1)}`;
  }
  return d + `L${p[p.length - 1].join(' ')}`;
}

// ---------- areas ----------
// box = world window of the enlarged plan; steps: [time in the playthrough, x, z, text, icon, flag]  (opt = detour, up = upside down)
const ZONES = [
  { id: 'A', name: 'The Outskirts', role: 'Tutorial', label: [30, 985, 'l'], box: [-2, 140, -392, -284], vids: ['A'],
    intent: 'Fog keeps the first space small and lit pillars point one way. Two lessons need no words: push, and the limit of a fall.',
    steps: [['0:01', 118, -369.5, 'Wake up at the save point', 'save'], ['0:31', 66, -349, 'Learn to push (E) on a crate', 'push'], ['0:46', 52, -325, 'Look out from the ledge', 'view'], ['1:08', 37, -323, '“Too high…”: find a way down', 'down'], ['1:22', 28, -308, 'Walk on into the canyon', 'view']] },
  { id: 'B', name: 'Gravity Canyon', role: 'First puzzle', label: [30, 760, 'l'], box: [-62, 56, -364, -230], vids: ['B'],
    intent: 'A light and a camera turn pull the player off the road into a hidden lab. The first real puzzle asks only for the push they already know.',
    steps: [['1:33', -41, -339, 'A pillar lab, found by light', 'hidden', 'opt'], ['1:56', -3, -299, 'Back on the road', 'view'], ['2:14', 24, -281, 'Small crate too low, push the big block', 'push'], ['2:26', 9, -258, 'Climb across it', 'climb']] },
  { id: 'C', name: 'Broken Bridge', role: 'Discovery', label: [30, 600, 'l'], box: [-62, 72, -260, -128], vids: ['C'],
    intent: 'The road gives way under the player. The lab below is the first sign of the experiments, and climbing out frames the factory for the first time.',
    steps: [['2:34', 9, -242, 'An arch frames the factory', 'view'], ['2:48', 2, -220, 'The bridge gives way', 'smash'], ['2:55', 0, -203, 'The lab underneath', 'hidden', 'opt'], ['3:12', 18, -178, 'Climb back out', 'climb'], ['3:20', 6, -155, 'The factory, right ahead', 'view']] },
  { id: 'D', name: 'The Factory', role: 'Puzzle core', label: [432, 420, 'r'], box: [-138, 126, -160, 112], vids: ['D', 'D2'],
    intent: 'The flip is unlocked here and then reused: clear a path, build a road, smash a floor. In the second half it turns on the player, who crosses the hall on its ceiling.',
    steps: [['3:34', 0, -97, 'Key item: the flip', 'key'], ['3:58', -51, -105, 'Flip: a crate floats away', 'flip'], ['4:13', 0, -116, 'Flip: a slab falls into a road', 'flip'], ['4:51', 0, -62, 'Machine hall: the line still runs', 'gear'], ['5:40', 39, -60, 'Jump on a plate, ride it up', 'line'], ['7:19', -19, -18, 'Flip a block: the floor breaks', 'smash'], ['7:37', 5, 8, 'In the cellar, push the gear home', 'gear'], ['8:33', -13, 3, 'Ride the restored line', 'line'], ['9:21', -36.5, 22, 'Hop the plates across the water', 'water'], ['9:57', -84, 56, 'Climb the west terraces', 'climb'],
      ['10:04', -103, 31, 'Flip yourself: fall onto the ceiling', 'self', 'up'], ['10:30', -4, 41.5, 'Ride plates under the water', 'water', 'up'], ['10:47', 32, 41.8, 'Flip a block through the glass', 'smash', 'up'], ['11:26', 89, 24, 'Call the plate and ride it down', 'lift', 'up'], ['11:36', 85, 4, 'Second device: back on your feet', 'selfback'], ['11:42', 97, -12.5, 'Flip the next plate: to the ground', 'lift'], ['11:55', 112, 5.5, 'Jump on the line, into the fog', 'line']] },
  { id: 'E', name: 'Fog Building', role: 'Finale', label: [800, 58, 'c'], box: [98, 445, -82, 82], vids: ['E'], wide: true,
    intent: 'A quiet ride into thick fog, then a building that only appears up close. The last puzzle mixes push, flip and climb, and the final flip hands in the key.',
    steps: [['12:01', 150, 5.5, 'Ride the line into thick fog', 'line'], ['12:50', 262, 5.5, 'The fog thins: a building', 'view'], ['13:19', 322, 24, 'Find the way up inside', 'climb'], ['13:55', 352, 8, 'Push and flip: smash the floor', 'puzzle'], ['14:09', 350, -26, 'Grab the key', 'key'], ['14:16', 366, -0.5, 'The last door opens', 'view'], ['14:23', 380.5, 4, 'Climb the tube terraces', 'climb'], ['14:38', 425, 1.5, 'Flip yourself once more', 'self', 'up'], ['14:49', 396.5, 1, 'Hand in the key: it all falls', 'final']] },
];

// ---------- time: playthrough second -> [video index, second in that video] ----------
function clipAt(vids, t) {
  for (let i = 0; i < vids.length; i++) for (const [a, e, d] of WALK[vids[i]]) if (t < a + d) return [i, e + Math.max(0, t - a)];
  return [vids.length - 1, WLEN[vids[vids.length - 1]]];
}
const editTime = (vids, t) => { const [i, e] = clipAt(vids, t); return vids.slice(0, i).reduce((s, k) => s + WLEN[k], 0) + e; };
const FILE = { A: 'walk_a', B: 'walk_b', C: 'walk_c', D: 'walk_d', D2: 'walk_d2', E: 'walk_e' };

// ---------- side cut of the upside-down crossing ----------
// [playthrough time, x, y] in side.png px (8 px = 1 m)
const SIDE = [['10:02', 136, 408], ['10:05', 136, 240], ['10:12', 262, 196], ['10:20', 381, 163], ['10:23', 465, 163], ['10:26', 645, 238], ['10:28', 690, 238], ['10:30', 750, 210], ['10:44', 1180, 206], ['10:50', 1340, 238], ['11:01', 1500, 163], ['11:17', 1605, 108], ['11:24', 1710, 78], ['11:26', 1754, 78], ['11:30', 1754, 254], ['11:35', 1921, 262], ['11:37', 1921, 348], ['11:41', 2070, 354], ['11:45', 2070, 500]];
const SW = 2122, SH = 624;
export function sideFig(parent, big) {
  const f = $('div', 'sfig' + (big ? ' big' : ''), null, parent);
  const P = (a) => 'M' + a.map(([, x, y]) => `${x} ${y}`).join('L');
  const man = (x, y, up, c) => `<g transform="translate(${x} ${y}) scale(${big ? 1.5 : 2.3} ${(up ? -1 : 1) * (big ? 1.5 : 2.3)})"><path d="M-7 0L0 -14V-26M7 0L0 -14M-8 -20L0 -26L8 -20" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-35" r="6.500" fill="${c}"/></g>`;
  const ar = (x, y0, y1, c = INK) => { const s = Math.sign(y1 - y0); return `<path d="M${x} ${y0}V${y1}M${x - 13} ${y1 - 15 * s}L${x} ${y1}L${x + 13} ${y1 - 15 * s}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const ghost = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="8" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="9 7"/>`;
  const s0 = SIDE.slice(0, 16), s1 = SIDE.slice(15);
  f.innerHTML = `<div class="pic"><img src="${url('clips/side.png')}" alt="Side cut through the factory along the upside-down road"><svg viewBox="0 0 ${SW} ${SH}">
    <path d="${P(s0)}" class="cas"/><path d="${P(s1)}" class="cas"/><path d="${P(s0)}" class="up"/><path d="${P(s1)}" class="dn"/>
    ${[820, 960, 1100].map((x) => `<rect x="${x - 34}" y="190" width="68" height="10" fill="#C96458" stroke="${INK}" stroke-width="3"/>`).join('')}
    ${ghost(1716, 68, 76)}${ghost(2030, 498, 86)}
    ${ar(1410, 262, 420, RED)}
    ${man(190, 410, false, RED)}${man(330, 198, true, PUR)}${man(1030, 204, true, PUR)}${man(1650, 110, true, PUR)}${man(1985, 350, false, RED)}
    <g class="me"><circle r="${big ? 15 : 22}"/></g></svg></div>`;
  const L = [[11, 'Flip yourself', 'fall onto the ceiling'], [47, 'Walk the ceiling', 'plates below hanging water'], [84, 'Ride a plate, flip back', 'then down to the ground']];
  const LB = [[7.5, 'Flip yourself', 'and fall onto the ceiling'], [30, 'Walk the ceiling', 'stairs and floors, reversed'], [47, 'Ride the plates', 'the water hangs above the hall'], [65, 'Flip a block', 'it breaks the glass below'], [80.5, 'Call the plate', 'step on, flip it, ride down'], [94, 'Flip back', 'then ride to the ground']];
  const cap = $('div', 'scap', null, f); (big ? LB : L).forEach(([x, a, b]) => { const e = $('span', null, `<b>${a}</b>${b}`, cap); e.style.left = x + '%'; });
  const me = f.querySelector('.me'), K = SIDE.map(([t, x, y]) => [sec(t), x, y]);
  me.style.opacity = 0;
  return { at(t) { if (t < K[0][0] || t > K[K.length - 1][0]) { me.style.opacity = 0; return; } let i = 1; while (i < K.length - 1 && K[i][0] < t) i++; const [a, b] = [K[i - 1], K[i]], k = clamp((t - a[0]) / (b[0] - a[0])); me.style.opacity = 1; me.setAttribute('transform', `translate(${a[1] + (b[1] - a[1]) * k} ${a[2] + (b[2] - a[2]) * k})`); me.classList.toggle('u', t < sec('11:37')); } };
}

// layers shared by the whole plan and the enlarged areas
const CEILG = `<g class="ceil"><path d="${CEIL.tube}${CEIL.floor}${CEIL.stair}${CEIL.dock}"/><path class="w" d="${CEIL.water}"/><path class="pl" d="${CEIL.plate}"/>
  <path class="tick" d="${Array.from({ length: 10 }, (_, i) => `M${152 + i * 4} 131V149`).join('')}M206 131V149M210 131V149"/></g>`;
const UNDERG = `<g class="under"><path d="${UNDER.lab}"/><path d="${UNDER.cel}"/></g>`;
const plates = [[-36.5, 8], [-36.5, 24], [-36.5, 40]].map((p) => { const [x, y] = m(p); return `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" class="mp"/>`; }).join('') + [135, 170, 205, 240].map((x) => { const [a, b] = m([x, 5.5]); return `<rect x="${a - 10}" y="${b - 8}" width="20" height="16" class="mp"/>`; }).join('');
const lines = (r) => { const main = [...['A', 'B', 'C', 'D'].map((k) => round(ROAD[k], r)), round(ROAD.D3, r), round(ROAD.E, r)].join(''); return `<path class="rcase" d="${main}"/><path class="rcase" d="${round(ROAD.spur, r)}"/><path class="spur" d="${round(ROAD.spur, r)}"/><path class="rt" d="${main}"/><path class="rcase thin" d="${round(ROAD.up, r)}"/><path class="rup" d="${round(ROAD.up, r)}"/>`; };

export function buildMap(col) {
  const wrap = $('div', 'lmapw', null, col);
  // ===== the whole level =====
  const over = $('div', 'lover rv', null, wrap);
  const map = $('div', 'lmap', null, over);
  const img = $('img', 'base', null, map); img.src = url('clips/plan.webp'); img.alt = 'Plan of Area 1, cut from the Unity scene';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${MW} ${MH}`); svg.setAttribute('class', 'ov'); map.appendChild(svg);
  svg.innerHTML = `${UNDERG}${CEILG}${plates}<g class="zas">${ZONES.map((z) => `<path class="za" data-z="${z.id}" fill-rule="evenodd" d="${ZPATH[z.id]}"/>`).join('')}</g><g class="rds">${lines(9)}</g>
    <g class="prim">${PRIM.map(([k, x, z]) => { const [a, b] = m([x, z]); return `<g class="pm ${k}" transform="translate(${a} ${b}) scale(.72)"><path class="mkd" d="M0 -23L23 0L0 23L-23 0Z"/>${IC[k]}</g>`; }).join('')}</g>
    <g class="nsc" transform="translate(436 650)"><path d="M0 -30L8 -5L0 -10L-8 -5Z" fill="${INK}"/><path d="M28 -8H128" stroke="${INK}" stroke-width="3.500"/><path d="M28 -14V-2M128 -14V-2" stroke="${INK}" stroke-width="3"/><text x="28" y="18" text-anchor="middle">0</text><text x="128" y="18" text-anchor="middle">50 m</text></g>`;
  const labs = ZONES.map((z) => { const b = $('button', `zlab ${z.label[2]}`, `<span class="zl">${z.id}</span><span class="tx"><b>${z.name}</b><small>${z.role}</small></span>`, map); b.dataset.z = z.id; b.style.left = (z.label[0] / MW * 100) + '%'; b.style.top = (z.label[1] / MH * 100) + '%'; return b; });
  // open paper on the lower right: what to do, the five areas, the side cut
  const pan = $('div', 'lpan', null, map);
  cta('Click an area to walk through it', pan);
  const lst = $('div', 'llist', null, pan);
  const T = (z) => z.vids.reduce((s, k) => s + WLEN[k], 0);
  const rows = ZONES.map((z) => { const b = $('button', null, `<span class="zl">${z.id}</span><b>${z.name}</b><em>${z.steps.length} steps</em><span class="pl"></span><small>${mmss(T(z))}</small>`, lst); b.dataset.z = z.id; return b; });
  const sc = $('div', 'lsec', '<h4>Over the factory, upside down</h4>', pan);
  sideFig(sc, false);
  const sw = (c, t, x = '') => `<span><i class="sw" style="background:${c}${x}"></i>${t}</span>`;
  $('div', 'lkey', `<span><i class="ln rt"></i>Main road</span><span><i class="ln up"></i>On the ceiling</span><span><i class="ln sp"></i>Detour</span>${sw('#F8EED3', 'Building')}${sw('#ECE8DF', 'Outdoor ground')}${sw('#4F4B47', 'Wall, column')}${sw('#C4D1E1', 'Water')}${sw('#C96458', 'Moves or flips')}${sw('#E6B280', 'Breaks')}${sw('#C4DAD4', 'Gravity tube')}${sw('#6B3FA030', 'Ceiling route', ';border-color:#6B3FA0')}${['save', 'key', 'hidden', 'self', 'final'].map((k) => `<span><svg viewBox="-25 -25 50 50"><g class="pm ${k}"><path class="mkd" d="M0 -23L23 0L0 23L-23 0Z"/>${IC[k]}</g></svg>${{ save: 'Start', key: 'Key item', hidden: 'Hidden space', self: 'Flip device', final: 'Final point' }[k]}</span>`).join('')}`, over);

  // ===== one area =====
  const det = $('div', 'ldet', null, wrap); det.hidden = true;
  const tabs = $('div', 'ltabs', null, det);
  const back = $('button', 'back', '← Whole map', tabs);
  const tb = ZONES.map((z) => { const b = $('button', 'tab', `<span class="zl">${z.id}</span>${z.name}`, tabs); b.onclick = () => open(z.id); return b; });
  const body = $('div', null, null, det);
  let cur = null, live = null;

  function open(id) {
    if (live) live.stop();
    const z = cur = ZONES.find((q) => q.id === id) || null;
    over.hidden = !!z; det.hidden = !z; live = null; body.innerHTML = '';
    if (!z) return;
    tb.forEach((b, i) => b.classList.toggle('on', ZONES[i] === z));
    body.className = 'lz' + (z.wide ? ' wide' : '');
    const [x0, x1, z0, z1] = z.box, [bx, by] = m([x0, Math.min(z1, 112)]), bw = (x1 - x0) * 2, bh = (Math.min(z1, 112) - z0) * 2;
    const k = z.wide ? 1.25 : bw / 300;               // icon size follows the zoom, so badges look the same in every area
    const R = (z.wide ? 11 : 10 * k) * .76;
    const left = $('div', 'lzm', null, body);
    const fig = $('div', 'lmap zoom', null, left); fig.style.aspectRatio = `${bw}/${bh}`; fig.style.setProperty('--k', (z.wide ? 1.05 : bw / 420).toFixed(3)); fig.style.setProperty('--r', z.wide ? .62 : 1);
    const im = $('img', 'base', null, fig); im.src = url(`clips/plan_${id.toLowerCase()}.webp`); im.alt = `Plan of ${z.name}`;
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`); sv.setAttribute('class', 'ov'); fig.appendChild(sv);
    sv.innerHTML = `${UNDERG}${id === 'D' ? CEILG : ''}${plates}<g class="rds">${lines(7)}</g>${z.steps.map(([, x, zz, , ic, fl], i) => { const [a, b] = m([x, zz]); return `<g class="bt ${fl || ''}" data-i="${i}" transform="translate(${a} ${b})"><circle class="halo" r="${R * 1.7}"/>${badge(ic, R)}</g>`; }).join('')}<g class="me"><circle class="pulse" r="${R * .62}"/><circle class="dot" r="${R * .55}"/></g>`;
    const right = $('div', 'lzv', null, body);
    const c = cta('Click a step or an icon: the video jumps there', right);
    const scr = $('div', 'wscr', null, right);
    const vids = z.vids.map((v, i) => { const e = document.createElement('video'); Object.assign(e, { muted: true, playsInline: true, preload: i ? 'none' : 'auto' }); e.setAttribute('muted', ''); e.setAttribute('playsinline', ''); e.src = url(`clips/${FILE[v]}.mp4`); e.poster = url(`clips/${FILE[v]}.jpg`); e.dataset.auto = 0; scr.appendChild(e); return e; });
    const off = z.vids.map((_, i) => z.vids.slice(0, i).reduce((s, q) => s + WLEN[q], 0)), total = T(z);
    const pp = $('button', 'wpp', '', scr); pp.setAttribute('aria-label', 'Play or pause');
    const fs = $('button', 'wfs', '<svg viewBox="0 0 16 16"><path d="M1 6V1H6M10 1H15V6M15 10V15H10M6 15H1V10" fill="none" stroke="currentColor" stroke-width="2"/></svg>', scr); fs.setAttribute('aria-label', 'Full screen'); fs.onclick = () => { const v = vids[vi]; (v.requestFullscreen || v.webkitRequestFullscreen || (() => {})).call(v); };
    const bar = $('div', 'wbar', '<i class="r"></i><i class="f"></i>', right);
    $('p', 'lint', z.intent, right);
    const at = z.steps.map(([t]) => editTime(z.vids, sec(t)));
    at.forEach((t) => { const q = $('b', null, null, bar); q.style.left = (t / total * 100) + '%'; });
    const ol = $('ol', 'zsteps' + (z.wide ? '' : ' across'), z.steps.map(([, , , t, ic, fl], i) => `<li data-i="${i}" class="${fl || ''}">${smallIcon(ic, fl)}<span>${t}${fl === 'opt' ? '<em>detour</em>' : ''}</span><small>${mmss(at[i])}</small></li>`).join(''), z.wide ? right : body);
    // map and video end on the same line, whatever the window width
    if (!z.wide) { const W = Math.min(innerWidth - 2 * parseFloat(getComputedStyle(root()).getPropertyValue('--sidepx') || 212), 1560) - 30, asp = bw / bh; const a = clamp((.5625 * W + 205) / (1 / asp + .5625), W * .38, W * .56); body.style.gridTemplateColumns = `minmax(0,${(a / W).toFixed(3)}fr) minmax(0,${(1 - a / W).toFixed(3)}fr)`; } else body.style.gridTemplateColumns = '';
    let side = null;
    if (id === 'D') { const s = $('div', 'lsec wide', '<h4>The same crossing from the side: gravity turned over, then set right again</h4>', body); side = sideFig(s, true); }
    // distance along the trip at every step (searching forward, so loops stay in order)
    const pts = TRIP[id].map(m), Ls = [0]; for (let i = 1; i < pts.length; i++) Ls.push(Ls[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const len = Ls[Ls.length - 1], P = (d) => { d = clamp(d, 0, len); let i = 1; while (i < Ls.length - 1 && Ls[i] < d) i++; const q = (d - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q]; };
    let from = 0; const dist = z.steps.map(([, x, zz]) => { const [a, b] = m([x, zz]); let best = from, bd = 1e9; for (let d = from; d <= len; d += 2) { const [u, w] = P(d), e = Math.hypot(u - a, w - b); if (e < bd - .5) { bd = e; best = d; } if (bd < 5 && e > bd + 30) break; } from = best; return best; });
    const KT = [0, ...at, total], KD = [0, ...dist, len];
    const upA = editTime(z.vids, sec('10:05')), upB = editTime(z.vids, sec('11:37'));
    const me = sv.querySelector('.me'), lis = [...ol.children], bts = [...sv.querySelectorAll('.bt')];
    let vi = 0, hot = -1, raf = 0, want = true, seen = false;
    const now = () => off[vi] + vids[vi].currentTime;
    const playIcon = () => { pp.classList.toggle('p', !want); };
    const go = () => { if (want && seen) vids[vi].play().catch(() => {}); };
    function seek(t) { let i = 0; while (i < vids.length - 1 && t >= off[i + 1]) i++; if (i !== vi) { vids[vi].pause(); vi = i; } vids.forEach((v, q) => v.classList.toggle('on', q === vi)); const v = vids[vi], x = t - off[vi]; if (v.readyState) v.currentTime = x; else { v.preload = 'auto'; v.addEventListener('loadedmetadata', () => { v.currentTime = x; }, { once: true }); v.load(); } want = true; playIcon(); go(); }
    vids.forEach((v, i) => { v.onended = () => seek(i < vids.length - 1 ? off[i + 1] : 0); v.onclick = () => pp.click(); });
    vids[0].classList.add('on'); playIcon();
    pp.onclick = () => { want = !want; playIcon(); if (want) go(); else vids[vi].pause(); };
    bar.onclick = (e) => { const r = bar.getBoundingClientRect(); seek(clamp((e.clientX - r.left) / r.width) * total); };
    lis.forEach((li, i) => { li.onclick = () => { c.classList.add('done'); seek(at[i] + .02); }; });
    bts.forEach((b, i) => { b.onclick = () => { c.classList.add('done'); seek(at[i] + .02); }; });
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = now(); let i = 1; while (i < KT.length - 1 && KT[i] <= t) i++;
      const q = clamp((t - KT[i - 1]) / ((KT[i] - KT[i - 1]) || 1)), [x, y] = P(KD[i - 1] + (KD[i] - KD[i - 1]) * q);
      me.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); me.classList.toggle('u', id === 'D' && t >= upA && t < upB);
      bar.querySelector('.f').style.width = (t / total * 100) + '%';
      const h = i - 2; if (h !== hot) { hot = h; lis.forEach((l, n) => l.classList.toggle('on', n === h)); bts.forEach((l, n) => l.classList.toggle('hot', n === h)); }
      if (side) { let pt = 0; const seg = WALK[z.vids[vi]], v = vids[vi].currentTime; for (const [a, e, d] of seg) if (v >= e - .01) pt = a + Math.min(d, v - e); side.at(pt); }
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else vids[vi].pause(); }, { threshold: .1 }); io.observe(scr);
    raf = requestAnimationFrame(tick);
    live = { stop() { cancelAnimationFrame(raf); io.disconnect(); vids.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); }, seek, at };
  }
  // bring the top of the section content into view when switching
  const jump = (id) => { open(id); const r = document.getElementById('ud'), y = wrap.getBoundingClientRect().top; if (r) r.scrollTo({ top: r.scrollTop + y - 24, behavior: 'smooth' }); };
  back.onclick = () => jump(null);
  const hz = (id) => { if (id) map.dataset.hz = id; else delete map.dataset.hz; };
  [...svg.querySelectorAll('.za'), ...labs, ...rows].forEach((e) => { e.addEventListener('click', () => jump(e.dataset.z)); e.addEventListener('mouseenter', () => hz(e.dataset.z)); e.addEventListener('mouseleave', () => hz(null)); });
  return { open };
}

// ---------- 07 mission flow ----------
// The chart stands on the left, the moment itself plays on the right.
// Black = the place the player reaches. Red-pink under it = how they get through. Green = a hidden space. Yellow beside it = what they find there.
// node: { p place, t time, s solution, st its time, n note, e end, cut [from, to] skipped, x hidden: { p, t, f what they find, n, e } }
// A box plays from its own time to the next place on the road (or to e), then starts over.
const FLOW = [
  { groups: [['A', 'The Outskirts', 3], ['B', 'Gravity Canyon', 1]], n: [
    { p: 'Foggy save point', t: '0:01', s: 'Walk toward the only light', st: '0:03', n: 'The shift starts here. Fog hides everything but one lit pillar, so there is one way to go.' },
    { p: 'Crate path', t: '0:25', s: 'Push the crate out of the way', st: '0:31', n: 'A crate blocks the way, and a drawing in the air shows what to do with it (E).' },
    { p: 'Cliff ledge', t: '0:46', s: 'Too high to jump: find a way down', st: '1:08', n: '“Too high…” The drop is too deep, so the player looks for ledges to climb down.' },
    { p: 'Canyon entrance', t: '1:29', cut: ['1:39', '1:56'], s: 'Follow the road down past the crates', st: '1:56', n: 'The road drops into a canyon. A light on the side invites the player to leave it.',
      x: { p: 'Pillar lab', t: '1:39', e: '1:53.9', f: 'Crates float inside glowing tubes. Someone has been testing gravity here.', n: 'A light and a turn of the camera point at a room off the road. It can be skipped.' } }] },
  { groups: [['B', 'Gravity Canyon', 1], ['C', 'Broken Bridge', 3]], n: [
    { p: 'Ravine', t: '2:09', s: 'Push the big block in, climb over it', st: '2:14', n: 'The small crate falls in and is still too low. The big block fills the gap, and the player climbs across.' },
    { p: 'Rock arch', t: '2:31', s: 'Walk through and look up', st: '2:35', n: 'The arch frames where the road is heading: the factory, seen for the first time.' },
    { p: 'Broken bridge', t: '2:46', s: 'It gives way: fall into the pit', st: '2:48', n: 'The bridge breaks under the player and drops them below the road.',
      x: { p: 'Lab under the bridge', t: '2:54', f: 'Underground ruins with the same glowing tubes. The tests began long before this shift.', n: 'The player can leave at once, or look around at what was being tested.' } },
    { p: 'Pit exit', t: '3:08', s: 'Climb two ledges, up to the factory', st: '3:12', n: 'Two climbs lead out of the pit, straight to the factory door.' }] },
  { groups: [['D', 'The Factory', 4]], n: [
    { p: 'Main hall', t: '3:25', s: 'Take the flip from its glass case', st: '3:33', n: 'The case in the middle of the hall holds the tool that changes gravity (F).' },
    { p: 'Side passage', t: '3:57', s: 'Flip a crate up, a slab down into a road', st: '4:13', n: 'One key, two results: a crate floats out of the way, and a slab becomes the floor of the next room.' },
    { p: 'First machine hall', t: '4:50', s: 'Jump on a moving plate, ride it up', st: '5:40', n: 'This machine still runs. Its plates cross the hall, and one of them is the way up.' },
    { p: 'Second machine hall', t: '6:23', s: 'Smash the floor, push the gear home', st: '7:19', n: 'This machine is dead. A dropped block opens the floor, and the missing gear is down there.',
      x: { p: 'Cellar under the machines', t: '7:26', e: '7:51.4', f: 'A whole room of machinery under the floor. The line can still run, but nobody is left to run it.', n: 'The broken floor opens into a space the player never knew was there.' } }] },
  { groups: [['D', 'The Factory', 4]], n: [
    { p: 'Water channel', t: '9:09', s: 'Jump from plate to plate', st: '9:21', n: 'The line runs on outside. Fall in, and the water puts the player back upstairs.' },
    { p: 'West gravity tube', t: '9:55', s: 'Flip yourself, fall onto the ceiling', st: '10:04', n: 'A device in the tube turns the player over. The way on is the ceiling.' },
    { p: 'Ceiling of the hall', t: '10:30', s: 'Ride the plates, drop a block through the glass', st: '10:47', n: 'The same hall, crossed on its ceiling, with the water hanging above it.',
      x: { p: 'The hall upside down', t: '10:33', f: 'The hall works both ways up. In this world, “down” was never fixed.', n: 'The way in is now far overhead. Time to stop and look.' } },
    { p: 'East dock', t: '11:17', s: 'Ride a plate down, flip back on your feet', st: '11:26', n: 'Still upside down, the player calls a plate and rides it to the second device, which turns them back.' }] },
  { groups: [['E', 'Fog Building', 4]], n: [
    { p: 'Water in the fog', t: '12:01', s: 'Stay on the line until something appears', st: '12:33', n: 'A quiet ride. Everything behind disappears, and nothing ahead is visible yet.' },
    { p: 'Fog building', t: '12:50', s: 'Go in and find the way up', st: '13:19', n: 'The fog thins only up close: rows of tubes, then a whole building.' },
    { p: 'Key room', t: '13:40', e: '14:22', s: 'Push, flip, smash the floor, take the key', st: '13:55', n: 'The last puzzle puts everything together: push a plate, stand a crate on it, flip.',
      x: { p: 'Tube terraces', t: '14:23', f: 'Tubes like the ones in every lab, all in one place. This is where the tests were leading.', n: 'Behind the last door. The player can walk around the tubes before going up.' } },
    { p: 'Final point', t: '14:33', s: 'Flip once more, hand in the key', st: '14:49', n: 'The key goes in, and the order the player was hired to keep falls apart.' }] },
];

export function buildFlow(col) {
  const box = $('div', 'mflow rv', null, col);
  const left = $('div', 'fleft', null, box);
  const top = $('div', 'ftop', null, left);
  cta('Click any box: it plays on the right', top);
  $('div', 'flegend', '<span><i class="k"></i>Place the player reaches</span><span><i class="k sol"></i>How they get through</span><span><i class="k opt"></i>Hidden space, optional</span><span><i class="k fnd"></i>What they find there</span>', top);
  const stage = $('div', 'fstage', null, left);
  const w = document.createElementNS(NS, 'svg'); w.setAttribute('class', 'fwires'); stage.appendChild(w);
  const plate = $('div', 'fplate', null, stage);   // thin red frame around the chosen pair of boxes: it slides to every new choice
  const all = [];
  const item = (d, z, opt) => {
    const o = { d, z, opt, t: sec(d.t), t2: opt ? sec(d.t) : sec(d.st) };
    o.el = $('button', 'fn' + (opt ? ' opt' : ''), `<span>${d.p}</span><i class="pl"></i>`, stage);
    o.sub = $('button', 'fn ' + (opt ? 'fnd' : 'sol'), `<span>${opt ? d.f : d.s}</span>`, stage);
    o.el.onclick = () => { used(); show(o, o.t); }; o.sub.onclick = () => { used(); show(o, o.t2); };
    [o.el, o.sub].forEach((e) => { e.onmouseenter = () => { o.el.classList.add('hv'); o.sub.classList.add('hv'); }; e.onmouseleave = () => { o.el.classList.remove('hv'); o.sub.classList.remove('hv'); }; });
    all.push(o); return o;
  };
  FLOW.forEach((R) => {
    R.hd = []; let i = 0; const zs = [];
    R.groups.forEach(([id, name, n]) => { R.hd.push({ el: $('div', 'fh', `<span class="zl">${id}</span>${name}`, stage), a: i, b: i + n - 1 }); i += n; for (let q = 0; q < n; q++) zs.push(id); });
    R.o = []; R.x = {}; R.n.forEach((d, k) => { R.o.push(item(d, zs[k])); if (d.x) R.x[k] = item(d.x, zs[k], true); });
  });

  // ---- the moment itself, always beside the chart ----
  const view = $('div', 'fview', null, box);
  const scr = $('div', 'fscr', null, view), v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.auto = 0; scr.appendChild(v);
  const tx = $('div', 'ftx', null, view), nav = $('div', 'fnav', null, view);
  const prev = $('button', null, '← Before', nav), next = $('button', null, 'Next →', nav);
  let sel = null, t0 = 0, t1 = 1e9, hole = null, file = '', seen = false, stale = false;
  const used = () => { top.querySelector('.cta').classList.add('done'); };
  const play = () => { if (seen) v.play().catch(() => {}); };
  function load() {
    if (!seen || !sel) { stale = true; return; } stale = false;
    const zone = ZONES.find((q) => q.id === sel.z), [i, t] = clipAt(zone.vids, t0at), f = FILE[zone.vids[i]]; t0 = t; range(sel);
    if (f !== file) { file = f; v.poster = url(`clips/${f}.jpg`); v.src = url(`clips/${f}.mp4`); v.preload = 'auto'; v.addEventListener('loadedmetadata', () => { v.currentTime = t0; }, { once: true }); } else v.currentTime = t0;
    play();
  }
  let t0at = 0;
  const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  function place() {
    if (!sel || !sel.el.offsetWidth) return;
    const b = [sel.el, sel.sub].map((e) => [e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight]), p = 2;
    const x = Math.min(b[0][0], b[1][0]) - p, y = Math.min(b[0][1], b[1][1]) - p;
    Object.assign(plate.style, { left: x + 'px', top: y + 'px', width: Math.max(b[0][2], b[1][2]) + p - x + 'px', height: Math.max(b[0][3], b[1][3]) + p - y + 'px' });
  }
  v.onplay = () => stage.classList.remove('pau'); v.onpause = () => stage.classList.add('pau');
  function show(o, t) {
    if (sel) [sel.el, sel.sub].forEach((e) => e.classList.remove('on'));
    sel = o; t0at = t; [o.el, o.sub].forEach((e) => { e.classList.add('on'); again(e, 'pop'); }); o.el.style.setProperty('--p', 0); place(); again(view, 'swap');
    const zone = ZONES.find((q) => q.id === o.z);
    tx.innerHTML = `<div class="hd"><span class="zl big">${o.z}</span><div><div class="lab">${zone.name}${o.opt ? ' · hidden space' : ''}</div><h3>${o.d.p}</h3></div></div>
      <div class="how ${o.opt ? 'fnd' : 'sol'}"><b>${o.opt ? 'What they find' : 'How they get through'}</b>${o.opt ? o.d.f : o.d.s}</div><p>${o.d.n}</p>`;
    const k = all.indexOf(o); prev.disabled = !k; next.disabled = k === all.length - 1; load();
  }
  // play the whole moment: up to the next place on the road, then start over
  function range(o) {
    const vids = ZONES.find((q) => q.id === o.z).vids, [i] = clipAt(vids, t0at), nx = all.find((q) => !q.opt && q.z === o.z && q.t > o.t);
    const at = (x) => { const [j, e] = clipAt(vids, x); return j === i ? e : WLEN[vids[i]]; };
    t1 = o.d.e ? at(sec(o.d.e)) : nx ? at(nx.t) : WLEN[vids[i]];
    hole = o.d.cut ? o.d.cut.map((x) => at(sec(x))) : null;
  }
  v.ontimeupdate = () => { const c = v.currentTime; if (v.seeking) return; if (sel) sel.el.style.setProperty('--p', clamp((c - t0) / (t1 - t0)).toFixed(3)); if (c > t1 - .12) v.currentTime = t0; else if (hole && c > hole[0] && c < hole[1]) v.currentTime = hole[1]; };
  v.onended = () => { v.currentTime = t0; play(); };
  v.onclick = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const step = (n) => { used(); const o = all[all.indexOf(sel) + n]; show(o, o.t); };
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  show(all[0], all[0].t);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) v.pause(); else if (stale) load(); else play(); }, { threshold: .1 }).observe(scr);

  function layout() {
    const W = stage.clientWidth, N = 4, pad = 20; if (!W) return;
    const cw = (W - pad * 2) / N, gap = clamp(cw * .17, 24, 42), bw = cw - gap, HH = 44, og = 30, lane = 24, sg = 5;
    const X = (i) => pad + i * cw + gap / 2;
    const put = (e, x, y, ww, h) => Object.assign(e.style, { left: x + 'px', top: y + 'px', width: ww + 'px', height: h ? h + 'px' : 'auto' });
    const tall = (list, min) => Math.max(min, ...list.map((e) => e.offsetHeight));
    let y = 0, d = '', g = '', a = '', ag = '';
    const ar = (x, yy, k) => k === 'r' ? `M${x - 8} ${yy - 6}L${x} ${yy}L${x - 8} ${yy + 6}` : k === 'd' ? `M${x - 6} ${yy - 8}L${x} ${yy}L${x + 6} ${yy - 8}` : `M${x - 6} ${yy + 8}L${x} ${yy}L${x + 6} ${yy + 8}`;
    FLOW.forEach((R, r) => {
      const X0 = Object.keys(R.x).map(Number);
      // widths first, then every box in a row takes the height of the tallest text
      R.o.forEach((o, i) => { put(o.el, X(i), 0, bw); put(o.sub, X(i), 0, bw); });
      X0.forEach((i) => { put(R.x[i].el, X(i), 0, bw); put(R.x[i].sub, X(i - 2), 0, X(i) - X(i - 2) - sg); });
      const bh = tall(R.o.map((o) => o.el), 46), sh = tall(R.o.map((o) => o.sub), 40), oh = tall(X0.flatMap((i) => [R.x[i].el, R.x[i].sub]), 46);
      const by = y + HH, my = by + bh / 2, sy = by + bh + sg, base = sy + sh, oy = base + og, om = oy + oh / 2, xr = X(N - 1) + bw + gap / 2 + 4, xl = X(0) - gap / 2 - 4, q = 11;
      R.hd.forEach((h) => Object.assign(h.el.style, { left: X(h.a) + 'px', top: y + 'px' }));
      R.o.forEach((o, i) => { put(o.el, X(i), by, bw, bh); put(o.sub, X(i), sy, bw, sh); if (i) { d += `M${X(i - 1) + bw} ${my}H${X(i) - 3}`; a += ar(X(i) - 3, my, 'r'); } });
      X0.forEach((i) => {
        put(R.x[i].el, X(i), oy, bw, oh); put(R.x[i].sub, X(i - 2), oy, X(i) - X(i - 2) - sg, oh);
        const c = X(i) + bw / 2; g += `M${c} ${base}V${oy - 3}`; ag += ar(c, oy - 3, 'd');
        if (i < N - 1) { const nx = X(i + 1) + bw / 2; g += `M${X(i) + bw} ${om}H${nx - 10}Q${nx} ${om} ${nx} ${om - 10}V${base + 3}`; ag += ar(nx, base + 3, 'u'); }
        else { g += `M${X(i) + bw} ${om}H${xr - 4}`; ag += ar(xr - 4, om, 'r'); }   // last in the row: back onto the road itself
      });
      const bot = oy + oh;
      if (r < FLOW.length - 1) {
        // the row is full: out to the right, down, back along the lane between the rows, and in from the left
        R.wrap = [my, bot + lane, xr, xl, q]; y = bot + lane * 2;
      } else y = bot + 6;
      R.my = my;
    });
    FLOW.forEach((R, r) => { if (!R.wrap || r === FLOW.length - 1) return; const [my, ly, xr, xl, q] = R.wrap, ny = FLOW[r + 1].my; d += `M${X(N - 1) + bw} ${my}H${xr - q}Q${xr} ${my} ${xr} ${my + q}V${ly - q}Q${xr} ${ly} ${xr - q} ${ly}H${xl + q}Q${xl} ${ly} ${xl} ${ly + q}V${ny - q}Q${xl} ${ny} ${xl + q} ${ny}H${X(0) - 3}`; a += ar(X(0) - 3, ny, 'r'); });
    stage.style.height = y + 'px'; place(); w.setAttribute('viewBox', `0 0 ${W} ${y}`);
    const s = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
    w.innerHTML = `<path d="${d}${a}" ${s} stroke="${INK}" stroke-width="2.600"/><path d="${g}" ${s} stroke="${GRN}" stroke-width="2.500" stroke-dasharray="2 6.500"/><path d="${ag}" ${s} stroke="${GRN}" stroke-width="2.500"/>`;
  }
  return layout;
}

export const LCSS = String.raw`
/* ---------- the one "click here" sign used on every page ---------- */
#ud .cta{display:inline-flex;align-items:center;gap:12px;padding:11px 22px 11px 12px;border-radius:40px;background:#C4362C;color:#fff;font:700 16px/1.2 Figtree;box-shadow:0 8px 22px #C4362C40;animation:udcta 2.200s ease-in-out infinite}
#ud .cta i{flex:none;width:28px;height:28px;border-radius:50%;background:#fff;color:#C4362C;display:grid;place-items:center;animation:udtap 2.200s ease-in-out infinite}
#ud .cta svg{width:19px;height:19px}
#ud .cta.done{animation:none}#ud .cta.done i{animation:none}
#ud .ctaw{display:flex;justify-content:center;margin:0 0 24px}
@keyframes udcta{50%{box-shadow:0 0 0 8px #C4362C2b,0 8px 22px #C4362C40}}
@keyframes udtap{50%{transform:scale(.84)}}
@media (prefers-reduced-motion:reduce){#ud .cta,#ud .cta i{animation:none}}
/* ---------- 06 level map ---------- */
#ud #map .lmapw{--w:min(calc(100vw - var(--side) * 2),1560px);width:var(--w);margin-left:calc((100% - var(--w)) / 2)}
#ud [hidden]{display:none!important}
#ud .lover{width:min(100%,calc((100vh - 40px) * 1.150 * ${MW / MH}));margin:0 auto;container-type:inline-size}
#ud .lmap{position:relative;aspect-ratio:${MW}/${MH}}
#ud .lmap .base,#ud .lmap .ov{position:absolute;inset:0;width:100%;height:100%;display:block}
#ud .lmap.zoom{overflow:hidden;--k:1;-webkit-mask:linear-gradient(90deg,#0000,#000 5%,#000 95%,#0000),linear-gradient(#0000,#000 5%,#000 95%,#0000);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,#0000,#000 5%,#000 95%,#0000) intersect,linear-gradient(#0000,#000 5%,#000 95%,#0000)}
#ud .lmap .za{fill:#C4362C;fill-opacity:0;stroke:#C4362C;stroke-width:3;stroke-opacity:0;stroke-linejoin:round;cursor:pointer;transition:fill-opacity .3s,stroke-opacity .3s}
${['A', 'B', 'C', 'D', 'E'].map((z) => `#ud .lmap[data-hz="${z}"] .za[data-z="${z}"]`).join(',')}{fill-opacity:.14;stroke-opacity:1}
${['A', 'B', 'C', 'D', 'E'].map((z) => `#ud .lmap[data-hz="${z}"] .zlab[data-z="${z}"] .zl,#ud .lmap[data-hz="${z}"] .llist button[data-z="${z}"] .zl`).join(',')}{background:#C4362C}
#ud .rds,#ud .prim,#ud .ceil,#ud .under,#ud .lmap .mp{pointer-events:none}
#ud .rds path{fill:none;stroke-linecap:round;stroke-linejoin:round}
#ud .rds .rcase{stroke:#F8F6F2;stroke-width:4.600;opacity:.8}
#ud .rds .rt{stroke:#C4362C;stroke-width:2.400}
#ud .rds .rup{stroke:#6B3FA0;stroke-width:2.500;stroke-dasharray:7 5}
#ud .rds .spur{stroke:#2F7D74;stroke-width:2.500;stroke-dasharray:1 5}
#ud .rds .rcase.thin{opacity:.45}
#ud .zoom .rds .rcase{stroke-width:calc(4px * var(--k) * var(--r, 1))}
#ud .zoom .rds .rt,#ud .zoom .rds .rup{stroke-width:calc(2.200px * var(--k) * var(--r, 1))}
#ud .zoom .rds .rup{stroke-width:calc(2.700px * var(--k) * var(--r, 1));stroke-dasharray:calc(7px * var(--k) * var(--r, 1)) calc(4px * var(--k) * var(--r, 1))}
#ud .zoom .rds .spur{stroke-width:calc(2px * var(--k) * var(--r, 1));stroke-dasharray:calc(1px * var(--k) * var(--r, 1)) calc(6px * var(--k) * var(--r, 1))}
#ud .ceil path{fill:#6B3FA0;fill-opacity:.17;stroke:#6B3FA0;stroke-width:1.600;stroke-linejoin:round}
#ud .ceil .w{fill:#5B7FC0;fill-opacity:.2}
#ud .ceil .pl{fill:#C96458;fill-opacity:.85}
#ud .ceil .tick{fill:none;stroke-width:1;opacity:.75}
#ud .under path{fill:#2F7D74;fill-opacity:.07;stroke:#2F7D74;stroke-width:1.800;stroke-dasharray:6 5;stroke-linejoin:round}
#ud .lmap .mp{fill:#C96458;stroke:#161514;stroke-width:1.200}
#ud .mkd{fill:#F8F6F2;stroke:#161514;stroke-width:2.400;stroke-linejoin:round}
#ud .pm.key .mkd{fill:#F6E2A8}#ud .pm.hidden .mkd{fill:#CDEBDB}#ud .pm.self .mkd{fill:#E9DDF6}
#ud .lmap .nsc text{font:700 14px Figtree,sans-serif;fill:#161514}
#ud .zl{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#161514;color:#F8F6F2;font:800 15px/1 Figtree;flex:none;transition:background .25s}
#ud .zl.big{width:46px;height:46px;font-size:22px;background:#C4362C}
#ud .zlab{position:absolute;transform:translateY(-50%);display:flex;align-items:center;gap:9px;text-align:left;white-space:nowrap}
#ud .zlab.c{transform:translate(-50%,-50%)}
#ud .zlab .tx{display:flex;flex-direction:column;gap:3px}
#ud .zlab b{font:800 clamp(13px,1.550cqw,19px)/1.100 Figtree}
#ud .zlab small{font:500 clamp(11.500px,1.250cqw,15px)/1.100 Figtree;color:var(--mute)}
#ud .zlab .zl{width:clamp(28px,3.200cqw,40px);height:clamp(28px,3.200cqw,40px);font-size:clamp(14px,1.600cqw,20px);animation:udlab 2.200s ease-in-out infinite}
@keyframes udlab{50%{box-shadow:0 0 0 7px #C4362C38}}
#ud .lpan{position:absolute;left:51.500%;right:0;top:36.500%;bottom:0;display:flex;flex-direction:column;align-items:flex-start;gap:clamp(12px,1.700cqw,24px)}
#ud .llist{align-self:stretch;display:flex;flex-direction:column}
#ud .llist button{display:flex;align-items:center;gap:12px;padding:clamp(5px,.650cqw,10px) 12px clamp(5px,.650cqw,10px) 8px;text-align:left;border-radius:30px;transition:background .25s}
#ud .llist button:hover{background:#F8F6F2}
#ud .llist b{font:700 clamp(15px,1.650cqw,20px)/1.200 Figtree;flex:1}
#ud .llist em{font:500 clamp(12.500px,1.300cqw,15px)/1 Figtree;color:var(--mute)}
#ud .llist small{font:600 clamp(12.500px,1.300cqw,15px)/1 Figtree;color:var(--ink2);font-variant-numeric:tabular-nums;width:34px;text-align:right}
#ud .llist .pl{width:0;height:0;border-left:10px solid #C4362C;border-top:6.500px solid transparent;border-bottom:6.500px solid transparent;margin-left:8px}
#ud .lsec{align-self:stretch}
#ud .lsec h4{font:800 clamp(14px,1.500cqw,18px)/1.250 Figtree;margin-bottom:10px}
#ud .sfig{position:relative}
#ud .sfig .pic{position:relative;aspect-ratio:${SW}/${SH};border-radius:4px;overflow:hidden}
#ud .sfig img,#ud .sfig svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#ud .sfig path.cas{fill:none;stroke:#F8F6F2;stroke-width:22;stroke-linejoin:round;stroke-linecap:round}
#ud .sfig path.up{fill:none;stroke:#6B3FA0;stroke-width:11;stroke-dasharray:24 17;stroke-linejoin:round;stroke-linecap:round}
#ud .sfig path.dn{fill:none;stroke:#C4362C;stroke-width:11;stroke-linejoin:round;stroke-linecap:round}
#ud .sfig.big path.cas{stroke-width:13}#ud .sfig.big path.up,#ud .sfig.big path.dn{stroke-width:6.500}#ud .sfig.big path.up{stroke-dasharray:15 11}
#ud .sfig .me circle{fill:#C4362C;stroke:#F8F6F2;stroke-width:6}#ud .sfig .me.u circle{fill:#6B3FA0}
#ud .scap{position:relative;height:50px;margin-top:9px}
#ud .scap span{position:absolute;transform:translateX(-50%);text-align:center;width:31%;font:500 clamp(11px,1.080cqw,13.500px)/1.250 Figtree;color:var(--mute)}
#ud .scap b{display:block;font-weight:700;color:var(--ink);font-size:1.080em}
#ud .sfig.big .scap span{width:15.500%;font-size:14px}
#ud .lkey{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 24px;margin-top:26px}
#ud .lkey span{display:inline-flex;align-items:center;gap:8px;font:500 14px/1.200 Figtree;color:var(--ink2)}
#ud .lkey svg{width:26px;height:26px}
#ud .lkey .sw{width:20px;height:15px;border:1.500px solid #262422}
#ud .lkey .ln{width:28px;height:0;border-top:4px solid #C4362C}#ud .lkey .ln.up{border-top:4px dashed #6B3FA0}#ud .lkey .ln.sp{border-top:4px dotted #2F7D74}
/* one area, enlarged */
#ud .ltabs{display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:clamp(4px,.550vw,8px);margin-bottom:22px}
#ud .ltabs button{display:inline-flex;align-items:center;gap:clamp(6px,.620vw,9px);padding:6px clamp(9px,1.100vw,16px) 6px 7px;border-radius:30px;font:600 clamp(13px,1.040vw,15px)/1 Figtree;white-space:nowrap;background:#F8F6F2;transition:background .25s,color .25s}
#ud .ltabs button:hover{background:#fff}
#ud .ltabs .back{padding:10px clamp(20px,1.700vw,30px);background:#161514;color:#F8F6F2;min-height:clamp(52px,3.300vw,62px);font-size:clamp(17px,1.200vw,21px);font-weight:700;margin-right:clamp(6px,.700vw,14px)}#ud .ltabs .back:hover{background:#34312D}
#ud .ltabs .tab.on{background:#C4362C;color:#fff}#ud .ltabs .tab.on .zl{background:#fff;color:#C4362C}
#ud .lz{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.080fr);gap:26px clamp(24px,2vw,36px);align-items:start}
#ud .lz.wide{grid-template-columns:minmax(0,1fr)}
#ud .lz .lint{font-size:16.500px;line-height:1.500;color:var(--ink2);text-align:center;max-width:60ch}
#ud .lzv{display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0}
#ud .wscr{position:relative;width:100%;aspect-ratio:16/9;background:#C9C5BD;overflow:hidden;border-radius:4px}
#ud .wscr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;cursor:pointer}#ud .wscr video.on{opacity:1}
#ud .wpp,#ud .wfs{position:absolute;bottom:12px;width:42px;height:42px;border-radius:50%;background:#F8F6F2!important;color:#161514;display:grid;place-items:center;box-shadow:0 4px 14px #0004}
#ud .wpp{left:12px}#ud .wfs{right:12px}#ud .wfs svg{width:15px}
#ud .wpp:before{content:"";width:12px;height:14px;border:solid #161514;border-width:0 4px}
#ud .wpp.p:before{width:0;height:0;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent #161514;margin-left:3px}
#ud .wbar{position:relative;width:100%;height:22px;cursor:pointer}
#ud .wbar i{position:absolute;left:0;top:8px;height:6px;border-radius:3px}#ud .wbar .r{right:0;background:#D3CDC3}#ud .wbar .f{background:#C4362C}
#ud .wbar b{position:absolute;top:5px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#F8F6F2;border:3px solid #161514}
#ud .zsteps{list-style:none;width:100%;display:grid;gap:2px 14px}
#ud .zsteps.across{grid-column:1/-1;grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
#ud .zsteps li{display:flex;align-items:center;gap:10px;padding:5px 10px 5px 6px;border-radius:24px;cursor:pointer;font:600 15px/1.250 Figtree;transition:background .2s}
#ud .zsteps li span{flex:1}
#ud .zsteps svg{width:30px;height:30px;flex:none}
#ud .zsteps small{font:500 12.500px/1 Figtree;color:var(--mute);font-variant-numeric:tabular-nums}
#ud .zsteps em{font:600 12.500px/1 Figtree;color:#2F7D74;margin-left:8px}
#ud .zsteps li:hover{background:#F8F6F2}
#ud .zsteps li.on{background:#C4362C;color:#fff}#ud .zsteps li.on small,#ud .zsteps li.on em{color:#ffffffcc}
#ud .zsteps li.up.on{background:#6B3FA0}
#ud .lz.wide .lzv{display:grid;grid-template-columns:minmax(0,1.350fr) minmax(0,1fr);grid-template-rows:auto auto auto 1fr;gap:12px 30px;justify-items:center;align-items:start}
#ud .lz.wide .lzv .wscr{grid-column:1;grid-row:1/3}#ud .lz.wide .lzv .wbar{grid-column:1;grid-row:3}
#ud .lz.wide .lzv .cta{grid-column:2;grid-row:1}#ud .lz.wide .lzv .zsteps{grid-column:2;grid-row:2/5}#ud .lz.wide .lzv .lint{grid-column:1;grid-row:4}
#ud .lz .lsec.wide{grid-column:1/-1;margin-top:6px}#ud .lz .lsec.wide h4{text-align:center;font-size:19px;margin-bottom:14px}
#ud .lmap .bt{cursor:pointer}
#ud .lmap .bt .bg{fill:#F8F6F2;stroke:#161514;stroke-width:calc(1.500px * var(--k))}
#ud .lmap .bt.opt .bg{fill:#CDEBDB}#ud .lmap .bt.up .bg{fill:#E9DDF6}
#ud .lmap .bt .halo{fill:#C4362C;opacity:0;transition:opacity .3s}
#ud .lmap .bt:hover .halo,#ud .lmap .bt.hot .halo{opacity:.32}
#ud .lmap .bt.up .halo{fill:#6B3FA0}
#ud .lmap .me{pointer-events:none}
#ud .lmap .me .dot{fill:#C4362C;stroke:#F8F6F2;stroke-width:calc(2px * var(--k))}#ud .lmap .me.u .dot{fill:#6B3FA0}
#ud .lmap .me .pulse{fill:none;stroke:#C4362C;stroke-width:calc(2px * var(--k));animation:udmap 1.600s ease-out infinite;transform-box:fill-box;transform-origin:center}#ud .lmap .me.u .pulse{stroke:#6B3FA0}
@keyframes udmap{0%{transform:scale(1);opacity:.9}100%{transform:scale(2.600);opacity:0}}
/* ---------- 07 mission flow: chart on the left, video on the right ---------- */
#ud #flow .mflow{--w:min(calc(100vw - var(--side) - 40px),calc(50vw + 860px - var(--side) / 2));width:var(--w);margin-left:calc((100% - 100vw) / 2 + 40px);display:grid;grid-template-columns:minmax(0,1.620fr) minmax(0,1fr);gap:clamp(24px,2.200vw,44px);align-items:start}
#ud .fleft{min-width:0}
#ud .ftop{display:flex;flex-direction:column;align-items:center;gap:18px;margin-bottom:26px}
#ud .flegend{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 22px}
#ud .flegend span{display:inline-flex;align-items:center;gap:8px;font:600 14px/1.200 Figtree;color:var(--ink2)}
#ud .flegend .k{width:24px;height:16px;border-radius:5px;background:#161514}#ud .flegend .k.sol{background:#EBB9AA}#ud .flegend .k.opt{background:#CDEBDA;box-shadow:inset 0 0 0 2px #2F7D74}#ud .flegend .k.fnd{background:#F2DFA6}
#ud .fstage{position:relative}
#ud .fwires{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#ud .fh{position:absolute;height:32px;display:flex;align-items:center;gap:9px;font:800 clamp(15px,1.050vw,18px)/1 Figtree;white-space:nowrap}
#ud .fh .zl{background:#C4362C;width:27px;height:27px;font-size:14px}
#ud button.fn{position:absolute;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;padding:8px 10px;border:0;border-radius:9px;background:#161514;color:#F8F6F2;font:700 clamp(13.500px,.900vw,16.500px)/1.220 Figtree;transition:box-shadow .2s;text-wrap:balance}
#ud button.fn.sol{background:#EBB9AA;color:#161514;font-weight:600;font-size:clamp(12.500px,.850vw,16.500px);line-height:1.280;padding:7px 8px}
#ud button.fn.opt{background:#CDEBDA;color:#161514;box-shadow:inset 0 0 0 2px #2F7D74}
#ud button.fn.fnd{background:#F2DFA6;color:#161514;font-weight:600;font-size:clamp(12.500px,.850vw,16.500px);line-height:1.300;padding:7px 14px}
#ud .fn .pl{flex:none;width:0;height:0;border-left:8px solid #E9705F;border-top:5px solid transparent;border-bottom:5px solid transparent}
#ud .fn.opt .pl{border-left-color:#2F7D74}
#ud button.fn.hv{box-shadow:0 0 0 2px #C4362C}#ud button.fn.on{box-shadow:none}
/* the chosen pair: thin red frame around it, bars instead of the triangle, and the box fills up as the video plays */
#ud .fplate{position:absolute;box-sizing:border-box;border-radius:11px;border:2px solid #C4362C;transition:left .4s cubic-bezier(.3,.9,.3,1),top .4s cubic-bezier(.3,.9,.3,1),width .4s cubic-bezier(.3,.9,.3,1),height .4s cubic-bezier(.3,.9,.3,1);animation:udplate 1.800s ease-out infinite}
@keyframes udplate{0%{box-shadow:0 0 0 0 #C4362C59}75%,100%{box-shadow:0 0 0 9px #C4362C00}}
#ud button.fn.on:not(.sol):not(.fnd){background:#161514}#ud button.fn.on.opt{background:#CDEBDA!important}
#ud button.fn.on:not(.sol):not(.fnd):before{content:"";position:absolute;inset:0;border-radius:inherit;background:#C4362C;clip-path:inset(0 calc(100% - var(--p,0) * 100%) 0 0);transition:clip-path .28s linear}
#ud button.fn.on.opt:before{background:#8FCDB6!important}
#ud .fn>span,#ud .fn>i{position:relative}
#ud .fn.on .pl{width:13px;height:12px;margin:0 -3px 0 -2px;border:0;background:linear-gradient(currentColor,currentColor) 0 100%/3px 40% no-repeat,linear-gradient(currentColor,currentColor) 5px 100%/3px 100% no-repeat,linear-gradient(currentColor,currentColor) 10px 100%/3px 60% no-repeat;animation:udbars .9s ease-in-out infinite alternate}
@keyframes udbars{0%{background-size:3px 40%,3px 100%,3px 60%}35%{background-size:3px 90%,3px 45%,3px 100%}70%{background-size:3px 60%,3px 80%,3px 35%}100%{background-size:3px 100%,3px 40%,3px 80%}}
#ud .pau .fn.on .pl,#ud .pau .fplate{animation-play-state:paused}
#ud button.fn.pop{animation:udpop .42s cubic-bezier(.3,1.500,.5,1)}
@keyframes udpop{0%{transform:scale(.93)}55%{transform:scale(1.030)}100%{transform:none}}
#ud .fview.swap .fscr{animation:udring .9s ease-out}
@keyframes udring{0%,45%{box-shadow:0 0 0 2px #C4362C}100%{box-shadow:0 0 0 2px #C4362C00}}
#ud .fview.swap .ftx{animation:udrise .45s ease-out}
@keyframes udrise{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#ud .fplate,#ud .fn.on .pl,#ud button.fn.pop,#ud .fview.swap .fscr,#ud .fview.swap .ftx{animation:none}#ud .fplate{transition:none}}
#ud .fview{position:sticky;top:max(20px,calc(50vh - 17vw - 90px));min-width:0}
#ud .fscr{aspect-ratio:16/9;background:#C9C5BD;overflow:hidden;border-radius:4px}#ud .fscr video{width:100%;height:100%;object-fit:cover;display:block;cursor:pointer}
#ud .ftx{margin-top:18px;min-height:212px}
#ud .ftx .hd{display:flex;align-items:center;gap:13px}#ud .ftx h3{font:800 clamp(20px,1.500vw,26px)/1.150 Figtree;margin-top:5px}
#ud .ftx .how{margin-top:15px;padding:11px 15px 12px;border-radius:9px;font:600 clamp(15px,1vw,18px)/1.380 Figtree}#ud .ftx .how.sol{background:#EBB9AA}#ud .ftx .how.fnd{background:#F2DFA6}
#ud .ftx .how b{display:block;font:700 11.500px/1 Figtree;letter-spacing:.140em;text-transform:uppercase;margin-bottom:7px;color:#161514b8}
#ud .ftx p{font-size:clamp(15px,1vw,18px);line-height:1.500;color:var(--ink2);margin-top:13px}
#ud .fnav{display:flex;justify-content:center;gap:10px;margin-top:14px}
#ud .fnav button{padding:12px 22px;border-radius:30px;background:#F8F6F2;font:700 15px/1 Figtree}#ud .fnav button:disabled{opacity:.35;cursor:default}
#ud .fnav button:not(:disabled):hover{background:#C4362C;color:#fff}
@media (max-width:1600px){#ud .flegend{gap:10px 14px}#ud .flegend span{font-size:13px;gap:7px}#ud .flegend .k{width:20px;height:14px}}
@media (max-width:1400px){#ud .fh{font-size:13.500px;gap:6px}#ud .fh .zl{width:22px;height:22px;font-size:12px}#ud .flegend{display:grid;grid-template-columns:auto auto;gap:10px 26px}#ud .ltabs{gap:4px}#ud .ltabs button{font-size:12.500px;gap:6px;padding:5px 10px 5px 5px}#ud .ltabs .back{padding:8px 18px;min-height:46px;font-size:16px;margin-right:6px}#ud .ltabs .zl{width:24px;height:24px;font-size:12.500px}}
@media (max-width:1000px){#ud .lz,#ud .lz.wide .lzv{grid-template-columns:minmax(0,1fr)}#ud .lz.wide .lzv>*{grid-column:1!important;grid-row:auto!important}#ud #flow .mflow{grid-template-columns:minmax(0,1fr);width:100%;margin-left:0}#ud .fview{order:-1;position:static}#ud .ftx{min-height:0}}
`;
