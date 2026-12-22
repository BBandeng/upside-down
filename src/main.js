// Upside Down · level design case study. Builds the whole page into document.body (never into Cargo's page HTML).
import { CSS } from './style.js';
import { TG, TK } from './titleglyphs.js';
import { BG } from './bauhausglyphs.js';
import { url, CLIPS, CHAPTERS, PLAYTHROUGH } from './media.js';
import { createFx } from './fx.js';
import { buildMap, buildFlow, cta, LCSS } from './level.js';
import { buildPacing, PCSS } from './pacing.js';
import { buildProcess, buildPlay, DCSS } from './process.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => 1 - Math.pow(1 - clamp(t), 3);
const STILL = new URLSearchParams(location.search).has('still');
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ---------- type ----------
// Bauhaus 93 outline text as one inline SVG. size = cap height in px (or em when given as string)
function bauhaus(text, cap, color = 'currentColor') {
  // one SVG per word, so headings wrap like normal text
  const word = (w) => {
    let x = 0, d = '';
    for (const c of w) { const g = BG[c] || BG[' ']; if (g[1]) d += `<path transform="translate(${x.toFixed(1)} 0)" d="${g[1]}"/>`; x += g[0]; }
    return `<svg class="bh" aria-hidden="true" viewBox="0 -14 ${x.toFixed(1)} 136" style="height:${cap * 1.36}px;width:${(x / 100 * cap).toFixed(1)}px;margin-bottom:${(-cap * 0.22).toFixed(1)}px" fill="${color}">${d}</svg>`;
  };
  const sp = (BG[' '][0] / 100 * cap * 0.9).toFixed(1);
  return `<span class="bht" role="img" aria-label="${text.replace(/"/g, '&quot;')}" style="column-gap:${sp}px">${text.split(' ').map(word).join('')}</span>`;
}
// Page title in the Term 1 letters; letters drop in from above when the section first shows up
function titleWord(text, centre = false) {
  // text may hold several lines split by '|'
  const el = $('div', 'h1'); el.setAttribute('role', 'heading'); el.setAttribute('aria-level', '2'); el.setAttribute('aria-label', text.replace(/\|/g, ' '));
  const lines = text.split('|'), letters = [], wide = []; let widest = 0;
  lines.forEach((line, row) => {
    let x = 0;
    [...line].forEach((ch, i) => {
      if (ch === ' ') { x += 34; return; }
      const g = TG[ch]; if (!g) return;
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', `-4 -5 ${g[0] + 8} 110`); s.setAttribute('aria-hidden', 'true');
      s.innerHTML = `<path d="${g[1]}" fill="var(--title)" fill-rule="evenodd" stroke="var(--titleLine)" stroke-linejoin="miter"/>`;
      el.appendChild(s); letters.push({ s, x, w: g[0], row });
      x += g[0] + 5 + (TK[ch + line[i + 1]] || 0);
    });
    wide.push(x - 5); widest = Math.max(widest, x - 5);
  });
  if (centre) letters.forEach((l) => { l.x += (widest - wide[l.row]) / 2; });
  const LH = 1.12;
  const size = () => {
    const avail = (el.parentElement ? el.parentElement.clientWidth : innerWidth) - 8;
    const want = el.dataset.cap ? +el.dataset.cap : Math.max(34, Math.min(innerHeight * 0.064, 62));
    const cap = Math.min(want, avail * 100 / widest), k = cap / 100;
    el.style.width = widest * k + 'px'; el.style.height = cap * (1 + (lines.length - 1) * LH) + 'px';
    for (const l of letters) { Object.assign(l.s.style, { left: (l.x - 4) * k + 'px', top: (-5 + l.row * 100 * LH) * k + 'px', width: (l.w + 8) * k + 'px', height: 110 * k + 'px' }); l.s.firstChild.setAttribute('stroke-width', Math.max(1, cap * 0.016) / k); }
  };
  let t0 = -1, done = false;
  const set = (p) => letters.forEach((l, i) => { const q = ease((p - i * 0.035) / 0.9); l.s.style.transform = `translate3d(0,${(-(1 - q) * 140).toFixed(1)}%,0)`; l.s.style.opacity = q > 0 ? 1 : 0; });
  set(STILL ? 9 : 0);
  const play = () => { if (done || t0 >= 0) return; t0 = performance.now(); const step = (now) => { const p = (now - t0) / 1000; set(p); if (p < 0.9 + letters.length * 0.035) requestAnimationFrame(step); else done = true; }; requestAnimationFrame(step); };
  return { el, size, play, show() { done = true; set(9); } };
}

// ---------- media ----------
function media(key, { cls = '', autoplay = true, poster } = {}) {
  const c = CLIPS[key];
  if (c && c.src) {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = url(c.src); if (c.still || poster) v.poster = url(c.still || poster);
    if (key === 'trailer') { v.muted = false; v.removeAttribute('muted'); v.preload = 'metadata'; } // the trailer plays with sound
    if (key === 'cover') { v.preload = 'auto'; v.autoplay = true; }
    if (cls) v.className = cls; v.dataset.auto = autoplay ? 1 : 0;
    return v;
  }
  const img = document.createElement('img'); img.alt = c ? c.label : ''; img.src = url(c && c.still ? c.still : poster || 'tmp/f_325.jpg'); img.loading = 'lazy';
  return img;
}
const pending = (key) => (CLIPS[key] && CLIPS[key].src) ? '' : '<span class="pend">Clip to record</span>';

// ---------- page ----------
const SECTIONS = [
  ['cover', 'Cover', 'Overview'], ['trailer', 'Gameplay Trailer', 'Overview'], ['brief', 'The Brief', 'Overview'], ['challenges', 'Design Challenges', 'Overview'],
  ['mechanic', 'Core Mechanic', 'System'],
  ['map', 'Level Map', 'Level'], ['flow', 'Mission Flow', 'Level'], ['pacing', 'Pacing', 'Level'],
  ['process', 'Design Process', 'Process'], ['play', 'Full Playthrough', 'Process'],
];

function build() {
  const st = document.createElement('style'); st.textContent = CSS + LCSS + PCSS + DCSS; document.head.appendChild(st);
  const root = $('div', null, null, document.body); root.id = 'ud';
  const titles = [];
  const section = (id) => { const s = $('section', 'sec', null, root); s.id = id; return [s, $('div', 'col', null, s)]; };
  const head = (col, idx, word, sub) => {
    const h = $('div', 'head', null, col); $('div', 'idx', idx, h);
    const t = titleWord(word); h.appendChild(t.el); titles.push(t); if (sub) $('div', 'sub', sub, h); return h;
  };

  // ===== 01 COVER =====
  const cover = $('section', 'sec', null, root); cover.id = 'cover';
  const bgw = $('div', 'bgw', null, cover);
  const cbg = media('cover', { cls: 'bg', poster: 'tmp/f_325.jpg' }); cbg.classList?.add('bg'); bgw.appendChild(cbg);
  $('div', 'shade', null, bgw);
  const cin = $('div', 'in', null, cover);
  $('div', 'kick', '<b>Level Design</b><span>·</span><span>Unity · Puzzle Exploration</span>', cin);
  const ct = titleWord('UPSIDE|DOWN'); ct.el.dataset.cap = Math.round(Math.min(innerHeight * 0.14, 132)); ct.el.style.setProperty('--title', '#F6F4F0'); ct.el.style.setProperty('--titleLine', '#F6F4F0'); cin.appendChild(ct.el); titles.push(ct);
  $('p', 'log', 'A worker on a dull production line finds that he can turn gravity upside down. A level about stumbling into wonder in the middle of routine.', cin);
  const tags = $('div', 'tags', null, cin);
  for (const [k, v] of [['Role', 'Level Designer'], ['Team', 'Solo'], ['Engine', 'Unity 2022 · ProBuilder'], ['Time', '3 Months'], ['Platform', 'PC']]) $('div', 'tag', `<span>${k}</span><b>${v}</b>`, tags);
  const go = $('button', 'go', 'Enter the level<i><svg viewBox="0 0 12 14"><path d="M6 1V12M1.5 7.5L6 12L10.5 7.5" fill="none" stroke="#F4F2EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>', cin);
  go.onclick = () => root.scrollTo({ top: document.getElementById('trailer').offsetTop, behavior: 'smooth' });
  $('div', 'melt', null, cover);
  $('div', 'meta', 'Yufei Li · Level Design Portfolio', cover);

  // ===== 02 TRAILER =====
  const [tr, trc] = section('trailer');
  const fxBox = $('div', 'fx', null, tr); tr.insertBefore(fxBox, trc);
  head(trc, '02 · Overview', 'GAMEPLAY TRAILER', `The five areas in the order you explore them · ${mmss(CHAPTERS.total)} · sound on`);
  const player = $('div', 'player rv', null, trc);
  const scr = $('div', 'screen', null, player);
  const tv = media('trailer', { autoplay: false, poster: 'tmp/f_145.jpg' }); scr.appendChild(tv); scr.insertAdjacentHTML('beforeend', pending('trailer'));
  const big = $('button', 'bigplay', 'Play the trailer', scr);
  const ctrl = $('div', 'ctrl', null, player);
  const pp = $('button', 'pp', '', ctrl); pp.setAttribute('aria-label', 'Play');
  const bar = $('div', 'bar', '<div class="rail"></div><div class="fill"></div><div class="knob"></div>', ctrl);
  bar.setAttribute('role', 'slider'); bar.setAttribute('aria-label', 'Trailer progress'); bar.tabIndex = 0;
  const clock = $('div', 'clock', '0:00 / 0:00', ctrl);
  const chaps = $('div', 'chaps', null, player);
  const tcta = $('div', 'ctaw tr', null, player); cta('Click a chapter to jump to that area', tcta);
  const total = () => (tv.duration && isFinite(tv.duration)) ? tv.duration : CHAPTERS.total;
  const flags = CHAPTERS.list.map((c, i) => { const f = $('div', 'flag', null, bar); const l = $('div', 'chap', `<b>${String(i + 1).padStart(2, '0')}</b>${c.name}`, chaps); l.onclick = () => seek(c.t + 0.05, true); return { c, f, l }; });
  const placeFlags = () => flags.forEach(({ c, f, l }, i) => {
    const p = c.t / total() * 100, n = flags[i + 1], q = n ? n.c.t / total() * 100 : 100;
    f.style.left = p + '%'; l.style.left = p + '%'; l.style.width = `calc(${q - p}% - 4px)`;
  });
  placeFlags();
  const desc = $('div', 'tdesc rv', null, trc);
  $('div', 'lab', 'The story', desc);
  $('p', null, 'You play a gravity mechanic. The job is routine: walk into spaces where gravity has gone wrong and set them right, the way you were told to. On an ordinary shift the work route leads somewhere new: the ruins of an old factory whose production line is still running. The further you go, the stranger and more beautiful the broken world becomes, until, at the final point, the order you were hired to keep falls apart.', desc);

  const fx = createFx(fxBox);
  let chap = -1, playing = false;
  const isVideo = tv.tagName === 'VIDEO';
  if (isVideo && /^https?:/.test(tv.src) && !/localhost|127\.0\.0\.1/.test(tv.src)) {
    fetch(tv.src).then((r) => r.blob()).then((b) => {
      const t = tv.currentTime, on = !tv.paused;
      tv.src = URL.createObjectURL(b); tv.currentTime = t; if (on) tv.play().catch(() => {});
    }).catch(() => {});
  }
  let fakeT = 0, fakeLast = 0;
  const now = () => isVideo ? tv.currentTime : fakeT;
  function seek(t, play) { t = clamp(t, 0, total()); if (isVideo) tv.currentTime = t; else fakeT = t; if (play && !playing) toggle(); update(); }
  const icon = () => { pp.innerHTML = playing ? '<svg viewBox="0 0 12 12"><path d="M1 0h3.5v12H1zM7.5 0H11v12H7.5z"/></svg>' : '<svg viewBox="0 0 12 12"><path d="M2 0l10 6-10 6z"/></svg>'; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
  function toggle() {
    playing = !playing; player.classList.toggle('playing', playing);
    if (isVideo) { if (playing) tv.play().catch(() => {}); else tv.pause(); } else fakeLast = performance.now();
    icon();
  }
  icon();
  big.onclick = toggle; pp.onclick = toggle;
  if (isVideo) { tv.onended = () => { if (playing) toggle(); }; tv.onloadedmetadata = placeFlags; tv.onclick = toggle; }
  const at = (e) => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * total(); };
  let drag = false;
  bar.addEventListener('pointerdown', (e) => { drag = true; bar.setPointerCapture(e.pointerId); seek(at(e)); });
  bar.addEventListener('pointermove', (e) => { if (drag) seek(at(e)); });
  bar.addEventListener('pointerup', () => { drag = false; });
  bar.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') seek(now() + 5); if (e.key === 'ArrowLeft') seek(now() - 5); });
  function update() {
    const t = now(), T = total(), p = t / T * 100;
    bar.querySelector('.fill').style.width = p + '%'; bar.querySelector('.knob').style.left = p + '%';
    clock.textContent = `${mmss(t)} / ${mmss(T)}`; bar.setAttribute('aria-valuetext', clock.textContent);
    let k = -1; CHAPTERS.list.forEach((c, i) => { if (t >= c.t) k = i; });
    flags.forEach(({ c, f, l }, i) => { f.classList.toggle('past', t >= c.t); l.classList.toggle('on', i === k); });
    if (k !== chap) { chap = k; fx.chapter(k >= 0 ? CHAPTERS.list[k].fx : null); }
    const c = CHAPTERS.list[k]; if (c) fx.progress((t - c.t) / ((CHAPTERS.list[k + 1] ? CHAPTERS.list[k + 1].t : T) - c.t));
  }
  const tick = (ms) => {
    if (playing && !isVideo) { fakeT += (ms - fakeLast) / 1000; fakeLast = ms; if (fakeT >= total()) { fakeT = total(); toggle(); } }
    update(); requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  new IntersectionObserver(([e]) => { fx.active(e.isIntersecting); if (!e.isIntersecting && playing) toggle(); }, { root, threshold: 0.05 }).observe(tr);

  // ===== 03 BRIEF =====
  const [, bc] = section('brief');
  head(bc, '03 · Overview', 'THE BRIEF');
  $('div', 'facts rv', '<span>Solo project</span><span>3 months</span><span>My first Unity project</span><span>Greybox demo · four versions</span><span>PC</span>', bc);
  const goal = $('div', 'card goal rv', null, bc);
  $('div', null, `<span class="lab">Experience goal</span><q>In the middle of a dull, repetitive job, the player stumbles into something new.</q><p>A greybox puzzle-exploration level. The player bends gravity, on objects and on themself, to clear obstacles and build their own way forward, and slowly works out why this world’s gravity went wrong.</p>`, goal);
  $('div', 'loop', loopSvg(), goal);
  $('div', 'split rv', '<div class="v"></div><span>How is it built?</span><div class="hz"></div><div class="l"></div><div class="r"></div>', bc);
  const two = $('div', 'two', null, bc);
  const pz = $('div', 'card rv', `<span class="lab">Puzzle design</span><h3>${bauhaus('Puzzle Design', 28)}</h3><p>Make players reuse the same mechanic, but let it lead to a different result in each place, so every room feels like a small discovery.</p><span class="arrow">→ Surprise, active or passive</span>`, two);
  $('div', 'dia', puzzleSvg() + '<div class="cap">Side sections · the same flip in three rooms gives three results</div>', pz);
  const sp = $('div', 'card rv', `<span class="lab">Space design</span><h3>${bauhaus('Space Design', 28)}</h3><p>Strong guidance in the work zones, the player’s daily routine. Weak guidance in the half-open zones close to nature.</p><span class="arrow">→ Many paths, free exploration</span>`, two);
  $('div', 'dia', spaceSvg() + '<div class="cap">Plans · one lit corridor against open, foggy ground</div>', sp);
  const flow = $('div', 'card flow rv', `<span class="lab">Workflow</span><h3>${bauhaus('Workflow', 36)}</h3><p>Everything in the level was made by me, in this order.</p>`, bc);
  const ol = $('ol', 'steps', null, flow);
  [['Level design', 'Paper concept, beat chart, playable level'], ['Documentation', 'Hand-drawn plans, section beat chart, mechanic tree'], ['Blockout', 'Whitebox in Unity with ProBuilder'], ['Puzzle design', 'Gravity flip, push, breakables, moving terrain'], ['Scripting', 'Interactables, gravity objects, triggers, cameras'], ['Pacing & lighting', 'Fog volumes, light guidance, camera reveals']]
    .forEach(([a, b], i) => $('li', null, `<div class="n">${String(i + 1).padStart(2, '0')}</div><b>${a}</b><span>${b}</span>`, ol));
  $('div', 'loopback', '<svg viewBox="0 0 100 58" preserveAspectRatio="none"><path d="M91.667 0V34H8.333V6" fill="none" stroke="#B9675C" stroke-width="2" stroke-dasharray="7 6" vector-effect="non-scaling-stroke"/></svg><i></i><span>Playtest, then back to the plan · four versions</span>', flow);

  // ===== 04 CHALLENGES =====
  const [, cc] = section('challenges');
  head(cc, '04 · Overview', 'DESIGN CHALLENGES', 'Three questions the level had to answer, and how it answers them');
  const cg = $('div', 'chal', null, cc);
  const CH = [
    ['One Mechanic, Many Outcomes', 'The whole level runs on a single verb: flip gravity. How can one mechanic stay fresh for an entire level without new rules?', fanSvg(), 'One key, four different results',
      'Re-use, Re-context', 'Same flip, different result. A crate floats out of the way, a block drops and smashes a floor open, a giant slab falls into a road, the plate under your feet lifts you up. The rule never changes; the room changes what it means.', 'sol1'],
    ['Routine vs. Freedom', 'The player is a worker with a job to do. How can the level keep them on the work route while still rewarding those who wander off it?', routeSvg(), 'The job pulls one way, curiosity the other',
      'Two Kinds of Space', 'Work zones are narrow, lit and point at one goal. Nature zones are foggy, open and offer several routes. The route keeps crossing between the two, so there is always a job to do and a reason to look around.', 'sol2'],
    ['A Story Without Words', 'There is no dialogue and almost no cutscene. How can players learn what this world is just by exploring it?', storySvg(), 'Rooms under the road that nobody mentions',
      'Hidden Spaces Tell the Story', 'Off the main road sit rooms nobody tells you about: a pillar lab in the canyon, a lab under the broken bridge, a cellar smashed open beneath the machines, and the world seen upside down. Each one shows a fragment of how this world came to be.', 'sol3'],
  ];
  CH.forEach(([h, q, svg, cap, ah, at, clip], i) => {
    const place = (el, row) => { el.style.gridColumn = i + 1; el.style.gridRow = row; return el; };
    place($('div', 'card q rv', `<div class="num"><span class="bn">0${i + 1}</span><span class="lab">Challenge</span></div><h3>${bauhaus(h, 21)}</h3><p>${q}</p><div class="dia">${svg}<div class="cap">${cap}</div></div>`, cg), 1);
    place($('div', 'link', '<span>Solved by</span>', cg), 2);
    const a = place($('div', 'card a rv', `<div class="txt"><span class="lab">Approach</span><h3>${bauhaus(ah, 21)}</h3><p>${at}</p></div>`, cg), 3);
    const cl = $('div', 'clip', null, a); cl.appendChild(media(clip)); cl.insertAdjacentHTML('beforeend', `<span class="tg">${CLIPS[clip].label}</span>${pending(clip)}`);
  });

  // ===== 05 CORE MECHANIC =====
  const [, mcc] = section('mechanic');
  head(mcc, '05 · System', 'CORE MECHANIC:|GRAVITY FLIP', 'One verb, five outcomes. Click a solution to watch it in game.');
  cta('Click a solution to watch that flip', $('div', 'ctaw', null, mcc));
  const mw = $('div', 'mech', null, mcc);
  const tree = $('div', 'tree rv', '<div class="cols"><span>Mechanic</span><span>Puzzle type</span><span>Solution</span></div>', mw);
  const stage = $('div', 'stage', null, tree);
  const wires = document.createElementNS(NS, 'svg'); wires.setAttribute('class', 'wires'); stage.appendChild(wires);
  const TREE = [['Clear the way', [['Floats up, clears a passage', 'm_float'], ['Drops, breaks the floor', 'm_smash']]], ['Pave the way', [['Falls flat, becomes a road', 'm_pave'], ['Rises, lifts the player', 'm_lift']]], ['Flip yourself', [['Falls up, the world inverts', 'm_self']]]];
  const rootN = $('div', 'node root', 'FLIP', stage);
  const mids = TREE.map(([m]) => $('div', 'node mid', m, stage));
  const sols = []; TREE.forEach(([, s], i) => s.forEach(([t, k]) => { const n = $('button', 'node sol', `<span class="pl"></span>${t}`, stage); n.dataset.k = k; n.dataset.m = i; sols.push(n); }));
  const layoutTree = () => {
    const W = stage.clientWidth, H = stage.clientHeight, rx = 0, rw = W * 0.14, mx = W * 0.2, mw2 = W * 0.27, sx = W * 0.52, sw = W - sx;
    const ys = [0.07, 0.24, 0.45, 0.62, 0.88].map((v) => v * H), my = TREE.map((_, g) => { const v = sols.map((s, i) => [s, ys[i]]).filter(([s]) => +s.dataset.m === g).map(([, y]) => y); return v.reduce((a, b) => a + b, 0) / v.length; }), ry = my[1];
    Object.assign(rootN.style, { left: rx + 'px', top: ry + 'px', width: rw + 'px' });
    mids.forEach((m, i) => Object.assign(m.style, { left: mx + 'px', top: my[i] + 'px', width: mw2 + 'px' }));
    sols.forEach((s, i) => Object.assign(s.style, { left: sx + 'px', top: ys[i] + 'px', width: sw + 'px' }));
    const c = (x1, y1, x2, y2) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
    let d = ''; my.forEach((y) => { d += c(rx + rw, ry, mx, y); });
    sols.forEach((s, i) => { d += c(mx + mw2, my[+s.dataset.m], sx, ys[i]); });
    wires.setAttribute('viewBox', `0 0 ${W} ${H}`); wires.innerHTML = `<path d="${d}" fill="none" stroke="#161514" stroke-width="2"/>`;
  };
  const side = $('div', 'viewer', null, mw);
  const vs = $('div', 'screen rv', null, side);
  const vcap = $('div', 'cap', null, side);
  $('div', 'card why rv', `<span class="lab">Why one mechanic</span><p>Instead of adding new tools, every room changes what a flip means. The player already knows the rule, so the surprise is in the result, not in a tutorial.</p>`, side);
  const th = $('div', 'toolhead rv', `<span class="lab">The rest of the toolkit</span><h3>${bauhaus('Seven Tools', 36)}</h3>`, mcc);
  cta('Click a tool: it plays in the window above', $('div', 'ctaw tl', null, mcc));
  const tools = $('div', 'tools rv', null, mcc);
  const TOOLS = [['Push', 'E', 'Shove crates into gaps or onto switches.', 't_push', icPush()], ['Gravity Flip', 'F', 'Flip an object’s gravity; later, your own.', 't_flip', icFlip()], ['Breakable', '', 'Thin floors give way under a heavy fall.', 't_break', icBreak()], ['Moving Terrain', '', 'Production lines carry the player and cargo.', 't_move', icMove()], ['Water Teleport', '', 'Step into a pool, come out on another floor.', 't_water', icWater()], ['Lift', '', 'Flip the slab under your feet and ride it up.', 't_lift', icLift()], ['Key Item', '', 'Carry it to unlock the next space.', 't_key', icKey()]];
  const tbtn = TOOLS.map(([n, k, s, key, ic]) => { const b = $('button', 'tool', `<span class="ic">${ic}</span>${k ? `<span class="k">${k}</span>` : ''}<b>${n}</b><small>${s}</small>`, tools); b.dataset.k = key; return b; });
  let shown = '';
  function show(key, from) {
    if (key === shown) return; shown = key;
    vs.innerHTML = ''; const m = media(key, { autoplay: true }); vs.appendChild(m); vs.insertAdjacentHTML('beforeend', `<span class="tg r">${from}</span>${pending(key)}`);
    if (m.tagName === 'VIDEO') { m.play().catch(() => {}); }
    vcap.innerHTML = `<b>${CLIPS[key].label}</b><span>${CLIPS[key].note || ''}</span>`;
    sols.forEach((s) => s.classList.toggle('on', s.dataset.k === key)); tbtn.forEach((b) => b.classList.toggle('on', b.dataset.k === key));
  }
  sols.forEach((s) => s.onclick = () => { sols[0].classList.remove('ping'); show(s.dataset.k, 'Gravity flip'); });
  tbtn.forEach((b) => b.onclick = () => { sols[0].classList.remove('ping'); show(b.dataset.k, 'Toolkit'); const r = vs.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) root.scrollTo({ top: root.scrollTop + r.top - 60, behavior: 'smooth' }); });
  sols[0].classList.add('ping'); show('m_float', 'Gravity flip');

  // ===== 06 LEVEL MAP =====
  const [, lmc] = section('map');
  head(lmc, '06 · Level', 'LEVEL MAP', 'Area 1 from above, drawn from the real level geometry.');
  const lmap = buildMap(lmc); if (STILL) window.__map = lmap;

  // ===== 07 MISSION FLOW =====
  const [, mfc] = section('flow');
  head(mfc, '07 · Level', 'MISSION FLOW', 'Where the player goes, how they get through, and what they can find on the side');
  const layoutFlow = buildFlow(mfc);

  // ===== 08 PACING =====
  const [, pcc] = section('pacing');
  head(pcc, '08 · Level', 'PACING', 'One long section, and what the player feels along it');
  const pac = buildPacing(pcc); if (STILL) window.__pac = pac;

  // ===== 09 DESIGN PROCESS =====
  const [, dpc] = section('process');
  head(dpc, '09 · Process', 'DESIGN PROCESS', 'From reference to playable level, in five steps');
  const prc = buildProcess(dpc); if (STILL) window.__proc = prc;

  // ===== 10 FULL PLAYTHROUGH =====
  const [, fpc] = section('play');
  head(fpc, '10 · Process', 'FULL PLAYTHROUGH', `The whole of Area 1 from start to finish · ${mmss(PLAYTHROUGH.total)}`);
  buildPlay(fpc);

  // ===== the end: the same room twice, once upside down; it turns over when you arrive and when you leave =====
  const fin = $('section', 'sec', null, root); fin.id = 'end';
  const fw = $('div', 'fw', null, $('div', 'fm', null, fin)), wim = $('img', '', null, fw); wim.src = url('clips/world_end.webp'); wim.alt = '';
  const fi = $('div', 'in', null, fin), ty = titleWord('THANK|YOU', true);
  ty.el.style.setProperty('--title', '#1F1E24'); ty.el.style.setProperty('--titleLine', '#1F1E24'); fi.appendChild(ty.el); titles.push(ty);
  $('p', '', 'Yufei Li · Level Design Portfolio', fi);
  const up = $('button', 'go', 'Back to the top<i><svg viewBox="0 0 12 14"><path d="M6 13V2M1.5 6.5L6 2L10.5 6.5" fill="none" stroke="#F4F2EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>', fi);
  let turns = 0; const turn = () => { wim.style.transform = `rotate(${++turns * 180}deg)`; fin.classList.remove('turn'); void fin.offsetWidth; fin.classList.add('turn'); };
  up.onpointerenter = turn; up.onclick = () => root.scrollTo({ top: 0, behavior: 'smooth' });
  const eio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eio.disconnect(); if (!STILL) setTimeout(turn, 900); } }, { root, threshold: 0.6 }); eio.observe(fin);
  const endCap = () => { ty.el.dataset.cap = Math.round(Math.max(44, Math.min(innerWidth * 0.072, innerHeight * 0.17, 170))); };

  // ===== table of contents =====
  const toc = $('nav', null, null, root); toc.id = 'ud-toc'; toc.setAttribute('aria-label', 'Contents');
  toc.innerHTML = '<div class="tt"><span>Upside Down</span><span>Index</span></div>';
  let grp = ''; const links = {};
  SECTIONS.forEach(([id, name, g, off], i) => {
    if (g !== grp) { grp = g; $('div', 'g', g, toc); }
    const a = $('a', off ? 'off' : '', `<span>${name}</span><i>${String(i + 1).padStart(2, '0')}</i>`, toc); a.href = '#' + id;
    a.onclick = (e) => { e.preventDefault(); const t = document.getElementById(id); if (t) root.scrollTo({ top: t.offsetTop, behavior: 'smooth' }); };
    links[id] = a;
  });
  const secs = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean);
  const markToc = () => { const y = root.scrollTop + innerHeight * 0.4; let cur = secs[0]; for (const s of secs) if (s.offsetTop <= y) cur = s; for (const k in links) links[k].classList.toggle('on', k === cur.id); };
  // cover → trailer: the cover text drifts up and fades, the picture slowly zooms, the bottom melts into the paper colour
  const coverFx = () => {
    const p = clamp(root.scrollTop / cover.offsetHeight);
    cin.style.transform = `translate(-50%, calc(-50% - ${(p * 90).toFixed(1)}px))`; cin.style.opacity = (1 - p * 1.6).toFixed(3);
    bgw.style.transform = `translateY(${(p * 22).toFixed(1)}%) scale(${(1 + p * 0.06).toFixed(4)})`; bgw.style.opacity = (1 - p * 0.5).toFixed(3);
  };
  root.addEventListener('scroll', () => { markToc(); coverFx(); }, { passive: true });

  // ===== reveal, titles, clip autoplay =====
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root, threshold: 0.12 });
  root.querySelectorAll('.rv').forEach((e) => STILL ? e.classList.add('in') : io.observe(e));
  const tio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const t = titles.find((x) => x.el === e.target); if (t) t.play(); } }), { root, threshold: 0.4 });
  titles.forEach((t) => tio.observe(t.el));
  const vio = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting && v.dataset.auto === '1') v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }), { root, threshold: 0.25 });
  const watchVideos = () => root.querySelectorAll('video').forEach((v) => { if (!v._w) { v._w = 1; vio.observe(v); } });
  watchVideos(); new MutationObserver(watchVideos).observe(root, { childList: true, subtree: true });

  startDiagrams(root);

  const resize = () => { endCap(); titles.forEach((t) => t.size()); layoutTree(); layoutFlow(); placeFlags(); fx.resize(); };
  addEventListener('resize', resize); resize(); markToc(); coverFx();
  if (document.fonts) document.fonts.ready.then(resize);
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) root.scrollTop = t.offsetTop; }
}

// ---------- diagrams (SVG; moving parts are animated by startDiagrams) ----------
const F = 'font-family="Figtree,sans-serif"';
const T = (x, y, txt, o = {}) => `<text x="${x}" y="${y}" ${F} font-size="${o.s || 13}" font-weight="${o.w || 600}" ${o.a ? `text-anchor="${o.a}"` : ''} ${o.ls ? `letter-spacing="${o.ls}"` : ''} fill="${o.c || '#161514'}">${txt}</text>`;
const INK = '#161514', RUST = '#B9675C', RED = '#C4362C', TEAL = '#8CC4BF', PAPER = '#F4F2EE', MUTE = '#77716A';
const crate = (x, y, s, attr = '') => `<rect ${attr} x="${x}" y="${y}" width="${s}" height="${s}" fill="${TEAL}" stroke="${INK}" stroke-width="2"/>`;
const fkey = (x, y, r = 11) => `<g><rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="4" fill="${INK}"/>${T(x, y + r * 0.42, 'F', { s: r * 1.2, w: 800, a: 'middle', c: PAPER })}</g>`;

function loopSvg() {
  const C = 170, CY = 130, R = 82, steps = [['Explore', 0, -1], ['A new space', 1, 0], ['A surprise', 0, 1], ['A clue', -1, 0]];
  let s = `<svg viewBox="0 0 340 262"><circle cx="${C}" cy="${CY}" r="${R}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i < 4; i++) { // arrowheads between the stops show the direction
    const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 2, x = C + Math.cos(a) * R, y = CY + Math.sin(a) * R, deg = (a * 180 / Math.PI) + 90;
    s += `<path d="M-6 -6L2 0L-6 6" transform="translate(${x} ${y}) rotate(${deg})" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  steps.forEach(([t, dx, dy], i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2, x = C + Math.cos(a) * R, y = CY + Math.sin(a) * R;
    s += `<circle cx="${x}" cy="${y}" r="8" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`;
    s += T(x + dx * 18, y + (dy < 0 ? -18 : dy > 0 ? 32 : 5), t, { s: 15, w: 700, a: dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle' });
  });
  s += T(C, CY - 2, 'CORE', { s: 14, w: 800, a: 'middle', ls: 2, c: RUST }) + T(C, CY + 16, 'LOOP', { s: 14, w: 800, a: 'middle', ls: 2, c: RUST });
  return s + `<circle data-orbit="${C},${CY},${R},8" r="6" fill="${RED}"/></svg>`;
}
// three side sections, sketch style: the same flip (F) gives three results
function puzzleSvg() {
  const W = 104, G = 14;
  const panel = (i, head, sub, body, floor = `M0 104H${W}`) => {
    const x = i * (W + G);
    return `<g transform="translate(${x} 0)"><rect x="0" y="0" width="${W}" height="128" fill="#EFECE6"/>${body}<path d="${floor}" stroke="${INK}" stroke-width="2.4"/>${fkey(14, 16, 9)}` +
      T(W / 2, 150, head, { s: 12, w: 800, a: 'middle', ls: 1, c: RUST }) + T(W / 2, 168, sub, { s: 13, w: 500, a: 'middle', c: INK }) + '</g>';
  };
  let s = `<svg viewBox="0 0 340 176">`;
  // 1 · floats up: a crate blocks a doorway, flips up to the ceiling, the walker passes
  s += panel(0, 'FLOATS UP', 'opens a door', `<path d="M0 8H${W}" stroke="${INK}" stroke-width="2.4"/><rect x="60" y="56" width="30" height="48" fill="#D8D2C8" stroke="${INK}" stroke-width="1.5"/>${crate(58, 70, 34, 'data-anim="float"')}<circle data-anim="walk1" cx="20" cy="96" r="6" fill="${RED}"/>`);
  // 2 · drops: a crate stuck to the ceiling falls and breaks a thin floor
  s += panel(1, 'DROPS', 'smashes a floor', `<path d="M0 8H${W}" stroke="${INK}" stroke-width="2.4"/><rect x="0" y="104" width="${W}" height="24" fill="#D8D2C8"/>${crate(35, 10, 34, 'data-anim="drop"')}<path data-anim="crack" d="M34 104L44 112L52 104L60 113L70 104" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linejoin="round"/>`);
  // 3 · fills a pit: the crate drops into a gap, the walker crosses on top of it
  s += panel(2, 'LANDS FLAT', 'paves the road', `<path d="M0 8H${W}" stroke="${INK}" stroke-width="2.4"/><rect x="34" y="102" width="36" height="26" fill="#EFECE6"/><path d="M34 104V128M70 104V128" stroke="${INK}" stroke-width="2.4"/>${crate(35, 10, 34, 'data-anim="fill"')}<circle data-anim="walk3" cx="14" cy="96" r="6" fill="${RED}"/>`, 'M0 104H34M70 104H104');
  return s + '</svg>';
}
// two plans side by side: one lit corridor, one foggy field with several routes
function spaceSvg() {
  let s = `<svg viewBox="0 0 340 176"><defs><pattern id="udfog" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#16151430"/></pattern></defs>`;
  s += T(76, 14, 'WORK ZONE', { s: 12, w: 800, a: 'middle', ls: 1.4 }) + T(256, 14, 'NATURE ZONE', { s: 12, w: 800, a: 'middle', ls: 1.4 });
  // work: a straight corridor, lamps, one goal
  s += `<rect x="6" y="64" width="140" height="40" fill="${PAPER}" stroke="${INK}" stroke-width="2.4"/>`;
  for (let i = 0; i < 4; i++) s += `<circle cx="${28 + i * 32}" cy="84" r="11" fill="#E2B54E44"/><circle cx="${28 + i * 32}" cy="84" r="3.5" fill="#E2B54E"/>`;
  s += `<path d="M126 70V98M126 70L140 76L126 82" fill="${RED}" stroke="${RED}" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<path id="udwork" d="M14 94H112" fill="none"/><circle data-anim="work" r="6" fill="${RED}"/>`;
  // nature: open foggy ground, several routes branching from one entry
  s += `<path d="M178 40C220 24 300 26 326 52C340 84 330 124 296 136C250 148 200 140 182 116C168 96 166 58 178 40Z" fill="url(#udfog)" stroke="${INK}" stroke-width="2.4"/>`;
  s += `<path data-branch d="M186 88C220 70 250 52 300 56" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 5"/><path data-branch d="M186 88C230 90 260 86 314 92" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 5"/><path data-branch d="M186 88C220 110 250 126 292 122" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 5"/>`;
  s += `<circle cx="300" cy="56" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><circle cx="314" cy="92" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="2"/><circle cx="292" cy="122" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`;
  s += `<circle data-anim="space" r="6" fill="${RED}"/>`;
  s += T(76, 160, 'narrow · lit · one goal', { s: 13, w: 500, a: 'middle', c: MUTE }) + T(256, 160, 'open · foggy · many routes', { s: 13, w: 500, a: 'middle', c: MUTE });
  return s + '</svg>';
}
// challenge 1: one key, four outcomes, each with a tiny picture
function fanSvg() {
  const outs = [['floats up', (x, y) => `<rect x="${x}" y="${y - 2}" width="14" height="14" fill="${TEAL}" stroke="${INK}" stroke-width="1.8"/><path d="M${x + 7} ${y + 22}V${y + 15}M${x + 3} ${y + 19}L${x + 7} ${y + 14}L${x + 11} ${y + 19}" fill="none" stroke="${INK}" stroke-width="1.8"/>`],
    ['smashes a floor', (x, y) => `<rect x="${x}" y="${y - 6}" width="14" height="14" fill="${TEAL}" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 4} ${y + 14}H${x + 2}L${x + 6} ${y + 18}L${x + 10} ${y + 13}L${x + 18} ${y + 14}" fill="none" stroke="${RED}" stroke-width="2"/>`],
    ['paves a road', (x, y) => `<path d="M${x - 6} ${y + 10}H${x + 1}M${x + 15} ${y + 10}H${x + 22}" stroke="${INK}" stroke-width="2.4"/><rect x="${x + 1}" y="${y + 4}" width="14" height="6" fill="${TEAL}" stroke="${INK}" stroke-width="1.8"/>`],
    ['lifts you up', (x, y) => `<rect x="${x - 2}" y="${y + 8}" width="18" height="5" fill="${TEAL}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x + 7}" cy="${y + 2}" r="4" fill="${RED}"/><path d="M${x + 22} ${y + 14}V${y - 4}M${x + 18} ${y}L${x + 22} ${y - 5}L${x + 26} ${y}" fill="none" stroke="${INK}" stroke-width="1.8"/>`]];
  let s = `<svg viewBox="0 0 300 172">${fkey(30, 86, 18)}`;
  outs.forEach(([o, pic], i) => {
    const y = 22 + i * 42;
    s += `<path data-fan="${i}" d="M50 86C100 86 100 ${y} 146 ${y}" fill="none" stroke="${INK}" stroke-width="2"/><g data-fanl="${i}">${pic(160, y - 6)}${T(196, y + 5, o, { s: 15, w: 600 })}</g>`;
  });
  return s + '</svg>';
}
// challenge 2: the work route and two optional loops into the nature zone
function routeSvg() {
  let s = `<svg viewBox="0 0 300 172"><defs><pattern id="udfog2" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#16151430"/></pattern></defs>`;
  s += `<ellipse cx="94" cy="40" rx="44" ry="26" fill="url(#udfog2)"/><ellipse cx="206" cy="134" rx="44" ry="26" fill="url(#udfog2)"/>`;
  s += `<path d="M10 88H276" stroke="${INK}" stroke-width="4"/><path d="M276 76V100M276 76L292 82L276 88" fill="${RED}" stroke="${RED}" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<path d="M58 88C62 36 126 36 130 88M170 88C174 140 238 140 242 88" fill="none" stroke="${RED}" stroke-width="2" stroke-dasharray="5 5"/>`;
  s += T(10, 112, 'THE JOB', { s: 12, w: 800, ls: 1.4 }) + T(94, 16, 'side path', { s: 13, w: 500, a: 'middle', c: MUTE }) + T(206, 168, 'side path', { s: 13, w: 500, a: 'middle', c: MUTE });
  s += `<path id="udroute" d="M10 88H58C62 36 126 36 130 88H170C174 140 238 140 242 88H276" fill="none"/><circle data-anim="route" r="6" fill="${RED}"/>`;
  return s + '</svg>';
}
// challenge 3: section through the road; the floor gives way into a lit room below
function storySvg() {
  let s = `<svg viewBox="0 0 300 172">`;
  s += `<path d="M6 54H132M168 54H294" stroke="${INK}" stroke-width="4"/>` + T(6, 30, 'MAIN ROAD', { s: 12, w: 800, ls: 1.4 });
  s += `<rect x="96" y="84" width="112" height="70" fill="#EFECE6" stroke="${INK}" stroke-width="2.4"/>`;
  s += `<g data-anim="lamp" opacity="0"><path d="M150 88L120 150H180Z" fill="#E2B54E55"/><circle cx="150" cy="90" r="4" fill="#E2B54E"/><rect x="176" y="132" width="18" height="18" fill="${TEAL}" stroke="${INK}" stroke-width="1.8"/></g>`;
  s += `<path data-anim="gap" d="M132 54L141 62L150 54L159 63L168 54" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linejoin="round"/>`;
  s += `<circle data-anim="faller" cx="40" cy="46" r="6" fill="${RED}"/>`;
  s += T(218, 112, 'hidden', { s: 13, w: 500, c: MUTE }) + T(218, 128, 'room', { s: 13, w: 500, c: MUTE });
  return s + '</svg>';
}
function startDiagrams(root) {
  const q = (s) => [...root.querySelectorAll(s)];
  const A = (n) => q(`[data-anim="${n}"]`);
  const orb = q('[data-orbit]'), fl = A('float'), w1 = A('walk1'), dr = A('drop'), ck = A('crack'), fi = A('fill'), w3 = A('walk3');
  const wk = A('work'), sp = A('space'), rt = A('route'), fan = q('[data-fan]'), fanl = q('[data-fanl]'), lamp = A('lamp'), gap = A('gap'), fall = A('faller');
  const routeP = root.querySelector('#udroute'), workP = root.querySelector('#udwork'), branchPaths = q('[data-branch]');
  const vis = new Set(); const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)), { root });
  root.querySelectorAll('.dia,.loop').forEach((e) => io.observe(e));
  const on = (el) => { const d = el.closest('.dia,.loop'); return d && vis.has(d); };
  const at = (path, k) => path.getPointAtLength(clamp(k) * path.getTotalLength());
  const t0 = performance.now();
  const frame = (ms) => {
    const t = (ms - t0) / 1000;
    orb.forEach((o) => { if (!on(o)) return; const [cx, cy, r, per] = o.dataset.orbit.split(',').map(Number), a = -Math.PI / 2 + (t / per) * Math.PI * 2; o.setAttribute('cx', cx + Math.cos(a) * r); o.setAttribute('cy', cy + Math.sin(a) * r); });
    // puzzle panels, 6 s cycle: flip at 15 %, result by 40 %, walker after, reset at 90 %
    const c = (t % 6) / 6, rs = c > 0.9;
    const up = c < 0.15 ? 0 : c < 0.35 ? ease((c - 0.15) / 0.2) : rs ? 1 - ease((c - 0.9) / 0.1) : 1;
    fl.forEach((e) => on(e) && e.setAttribute('y', 70 - up * 60));
    w1.forEach((e) => on(e) && e.setAttribute('cx', c < 0.4 ? 20 : rs ? 20 : 20 + ease((c - 0.4) / 0.4) * 56));
    const fall2 = c < 0.15 ? 0 : clamp(Math.pow((c - 0.15) / 0.15, 2));
    dr.forEach((e) => { if (!on(e)) return; const y = c < 0.3 ? 10 + fall2 * 60 : 70 + clamp((c - 0.3) / 0.08) * 24; e.setAttribute('y', y); e.setAttribute('opacity', rs ? 0 : 1); });
    ck.forEach((e) => on(e) && e.setAttribute('opacity', c > 0.3 && !rs ? 1 : 0));
    fi.forEach((e) => on(e) && e.setAttribute('y', c < 0.15 ? 10 : c < 0.35 ? 10 + ease((c - 0.15) / 0.2) * 84 : rs ? 10 : 94));
    w3.forEach((e) => on(e) && e.setAttribute('cx', c < 0.4 ? 14 : rs ? 14 : 14 + ease((c - 0.4) / 0.4) * 78));
    w3.forEach((e) => on(e) && e.setAttribute('cy', c > 0.4 && !rs ? 96 - (Math.abs(+e.getAttribute('cx') - 52) < 18 ? 2 : 0) : 96));
    // plans: walk the corridor, then a different branch each time through the fog
    const k = (t % 8) / 8;
    if (workP) wk.forEach((e) => { if (!on(e)) return; const p = at(workP, ease(k / 0.8)); e.setAttribute('cx', p.x); e.setAttribute('cy', p.y); });
    sp.forEach((e) => { if (!on(e)) return; const b = branchPaths[Math.floor(t / 8) % branchPaths.length]; const p = at(b, ease(k / 0.8)); e.setAttribute('cx', p.x); e.setAttribute('cy', p.y); });
    if (routeP) rt.forEach((e) => { if (!on(e)) return; const p = at(routeP, (t % 8) / 8); e.setAttribute('cx', p.x); e.setAttribute('cy', p.y); });
    const fc = (t % 7) / 7; fan.forEach((e, i) => { if (!on(e)) return; const kk = clamp((fc * 7 - i * 0.7) / 0.6); e.setAttribute('stroke-dasharray', '220'); e.setAttribute('stroke-dashoffset', 220 * (1 - kk)); fanl[i].setAttribute('opacity', fc > 0.9 ? 1 - (fc - 0.9) * 10 : clamp((fc * 7 - i * 0.7 - 0.5) / 0.3)); });
    // story: walk the road, the floor gives way, fall into the room, the lamp comes on
    const sc = (t % 6) / 6;
    fall.forEach((e) => { if (!on(e)) return; const x = sc < 0.3 ? 40 + sc / 0.3 * 110 : 150, y = sc < 0.3 ? 46 : sc < 0.45 ? 46 + Math.pow((sc - 0.3) / 0.15, 2) * 100 : 146; e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('opacity', sc > 0.92 ? 0 : 1); });
    gap.forEach((e) => on(e) && e.setAttribute('opacity', sc > 0.28 && sc < 0.92 ? 1 : 0));
    lamp.forEach((e) => on(e) && e.setAttribute('opacity', sc > 0.5 && sc < 0.92 ? Math.min(1, (sc - 0.5) * 6) : 0));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---------- toolkit icons ----------
const ic = (d) => `<svg viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const icPush = () => ic('<rect x="16" y="6" width="18" height="18"/><path d="M4 15H13M10 11L14 15L10 19"/>');
const icFlip = () => ic('<rect x="13" y="2" width="14" height="10"/><rect x="13" y="16" width="14" height="10" stroke-dasharray="2 2"/><path d="M33 5V23M30 8L33 4L36 8M30 20L33 24L36 20"/>');
const icBreak = () => ic('<path d="M6 4H34V24H6Z"/><path d="M18 4L22 12L16 16L21 24"/>');
const icMove = () => ic('<rect x="3" y="16" width="34" height="8" rx="4"/><circle cx="9" cy="20" r="1.6"/><circle cx="20" cy="20" r="1.6"/><circle cx="31" cy="20" r="1.6"/><rect x="14" y="6" width="10" height="9"/><path d="M28 10H36M33 7L36 10L33 13"/>');
const icWater = () => ic('<path d="M3 20C8 16 12 24 17 20S26 16 31 20S37 22 38 20"/><path d="M20 3V13M16 9L20 13L24 9"/>');
const icLift = () => ic('<path d="M8 2V26M32 2V26"/><rect x="10" y="12" width="20" height="5"/><path d="M20 4V10M17 7L20 4L23 7M20 19V25M17 22L20 25L23 22"/>');
const icKey = () => ic('<path d="M20 3L31 14L20 25L9 14Z"/><path d="M20 9L25 14L20 19L15 14Z"/>');

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
