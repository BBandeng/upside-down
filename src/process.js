// Page 09 Design Process: five steps on a timeline. The open step cycles through its pictures.
// Page 10 Full Playthrough: one big player with the five areas as chapters.
import { url, PLAYTHROUGH } from './media.js';
import { cta } from './level.js';

const $ = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const pic = (n) => url(`clips/${n}.webp`);

// games: [name, what the level took from it, pictures]   im: [picture, caption, mode]   fit = whole drawing on white · pan = long strip, slides sideways
const STEPS = [
  { n: 'Reference', d: 'Four games I looked at closely, and one lesson from each.',
    games: [['Dishonored 2', 'One place, many routes through it', ['r_d1', 'r_d3']], ['INSIDE', 'Fog and one light lead the way, no words', ['r_i1', 'r_i2', 'r_i3']],
      ['Indiana Jones', 'Old machines as big as the room', ['r_g1', 'r_g2']], ['Zelda', 'One power, many answers', ['r_z1', 'r_z2', 'r_z3']]] },
  { n: 'Paper plan', d: 'Pen first. Routes, gaps and nodes are quick to draw and just as quick to throw away.',
    im: [['p_s1', 'First plan: routes, gaps and nodes'], ['p_s2', 'Second plan: a building, room by room']] },
  { n: 'Beat sheet', d: 'Then the logic. Every beat gets a goal (blue), a mechanic (red) and the steps to solve it (green).',
    im: [['p_b1', 'One mechanic, and the puzzles it grows into', 'fit'], ['p_b2', 'The whole level as goals, mechanics and steps', 'fit'], ['p_b3', 'Close up, with doodles between the beats', 'fit']] },
  { n: 'Section', d: 'The beats become space. I drew the level as one long cut, wrote notes on it, and drew it again.',
    im: [['p_c1', 'First version, with my notes: split it, cut it, move it back', 'pan'], ['p_c2', 'Latest version, one red card for every beat', 'pan']] },
  { n: 'Blockout', d: 'Last, plain shapes in Unity. When the distances and jumps work, light and fog go in.',
    im: [['p_u1', 'Plain shapes set the scale'], ['p_u3', 'Light marks the next goal'], ['p_u4', 'Fog hides what comes later'], ['p_u2', 'Hints are drawn into the world'], ['p_u5', 'The ceiling is a floor too']] },
];

export function buildProcess(col) {
  const box = $('div', 'proc', null, col);
  cta('Move over a step to open it', $('div', 'ctaw', null, box));
  const row = $('div', 'dsteps rv', null, box);
  const info = $('div', 'dinfo rv', null, box), left = $('div', 'dl', null, info), right = $('div', 'dr', null, info);
  let on = -1, k = 0, timer = 0, seen = false;
  const cards = STEPS.map((s, i) => {
    const c = $('button', 'dst', `<span class="dt"><i>${i + 1}</i></span>`, row); c.setAttribute('aria-label', `Step ${i + 1}: ${s.n}`);
    const p = $('span', 'dp' + (s.games ? ' g' : ''), null, c); $('span', 'dn', s.n, c);
    if (s.games) s.games.forEach(([name, , im]) => { const t = $('span', 'dg', null, p); im.forEach((f, j) => { const m = $('img', j ? '' : 'on', null, t); m.src = pic(f); m.alt = name; }); $('em', null, name, t); });
    else s.im.forEach(([f, cap, mode], j) => { const m = $('img', [j ? '' : 'on', mode || ''].join(' ').trim(), null, p); m.src = pic(f); m.alt = cap; if (f === 'p_c1') m.style.setProperty('--p0', '22%'); });
    c.onpointerenter = (e) => { if (e.pointerType === 'mouse') open(i); }; c.onclick = () => open(i); c.onfocus = () => open(i);
    return c;
  });
  const slides = () => STEPS[on].games ? 6 : STEPS[on].im.length;
  function show(j) {
    k = (j + slides()) % slides(); const s = STEPS[on], c = cards[on];
    if (s.games) c.querySelectorAll('.dg').forEach((t) => { const im = t.querySelectorAll('img'); im.forEach((m, q) => m.classList.toggle('on', q === k % im.length)); });
    else { c.querySelectorAll('.dp img').forEach((m, q) => { m.classList.toggle('on', q === k); }); right.querySelectorAll('button').forEach((b, q) => b.classList.toggle('on', q === k)); }
    clearTimeout(timer); if (seen) timer = setTimeout(() => show(k + 1), !s.games && s.im[k][2] === 'pan' ? 15000 : 3400);
  }
  function open(i) {
    if (i === on) return; on = i; const s = STEPS[i];
    cards.forEach((c, q) => { c.classList.toggle('on', q === i); c.classList.toggle('past', q < i); c.setAttribute('aria-expanded', q === i); });
    left.innerHTML = `<h3>${s.n}</h3><p>${s.d}</p>`; right.innerHTML = '';
    if (s.games) s.games.forEach(([n, t]) => $('div', 'gm', `<b>${n}</b><span>${t}</span>`, right));
    else s.im.forEach(([, cap], q) => { const b = $('button', '', `<i></i><span>${cap}</span>`, right); b.onclick = () => show(q); });
    show(0);
  }
  open(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) show(k); else clearTimeout(timer); }, { threshold: .15 }).observe(row);
  $('div', 'dcr', 'Reference screenshots belong to their owners: Dishonored 2 © Arkane / Bethesda · INSIDE © Playdead · Indiana Jones and the Great Circle © MachineGames / Bethesda · The Legend of Zelda: Tears of the Kingdom © Nintendo', box);
  return { open, show };
}

const AREAS = [['A', 'The Outskirts', 'Walk, push a crate, find a way down'], ['B', 'Gravity Canyon', 'Pass the first strange room'], ['C', 'Broken Bridge', 'Fall into the lab under the road'], ['D', 'The Factory', 'Find the flip, repair the line, flip yourself'], ['E', 'Fog Building', 'Cross the fog, solve the last puzzle']];

export function buildPlay(col) {
  const P = PLAYTHROUGH, id = (String(P.youtube).match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || String(P.youtube).match(/^([\w-]{11})$/) || [])[1];
  const box = $('div', 'fplay rv', null, col), scr = $('div', 'screen', null, box);
  const posters = AREAS.map(([z]) => { const m = $('img', '', null, scr); m.src = url(`clips/walk_${z.toLowerCase()}.jpg`); m.alt = ''; return m; });
  const peek = (i) => posters.forEach((m, q) => m.classList.toggle('on', q === i)); peek(3);
  const btn = id ? $('button', 'bigplay', 'Play the full level', scr) : $('div', 'fsoon', 'Full video coming soon', scr);
  let frame = null, live = false, ready = false, state = -1, want = null, cur = -1, timers = [], hold = 0;
  const bar = $('div', 'fbar', null, box), list = $('div', 'flist', null, box);
  const end = (i) => P.at[i + 1] ?? P.total, segs = [], items = [];
  const mark = (i) => { cur = i; [segs, items].forEach((a) => a.forEach((e, q) => e.classList.toggle('on', q === i))); };
  const hover = (i) => { [segs, items].forEach((a) => a.forEach((e, q) => e.classList.toggle('hv', q === i))); if (!live && want == null) peek(i < 0 ? 3 : i); };
  // The YouTube player is prepared in the background and only told where to play; the poster stays until the picture really moves.
  // (For a first-time visitor YouTube holds back everything past the first ~30 s until a check of about 2.5 s is done: a black box if the player is only loaded on the click.)
  const send = (m) => frame.contentWindow && frame.contentWindow.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...m }), 'https://www.youtube.com');
  const cmd = (func, ...args) => send({ event: 'command', func, args });
  function prepare() {
    if (frame || !id) return;
    frame = $('iframe', '', null, scr); frame.title = 'Full playthrough'; frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; frame.tabIndex = -1;
    frame.src = `https://www.youtube.com/embed/${id}?rel=0&playsinline=1&enablejsapi=1${/^http/.test(location.origin) ? '&origin=' + encodeURIComponent(location.origin) : ''}`;
    let n = 0; const hi = setInterval(() => { if (ready || ++n > 240) clearInterval(hi); else send({ event: 'listening' }); }, 250);
  }
  const start = () => { cmd('seekTo', want, true); cmd('playVideo'); };
  const show = () => { frame.classList.add('live'); frame.tabIndex = 0; };
  const wait = () => { btn.className = 'bigplay wait'; btn.textContent = 'Loading the video'; btn.onclick = null; };
  function stuck() { // never leave a dead black box: show YouTube's own player if there is one, and a way out
    if (live) return;
    if (ready) show();
    btn.className = 'bigplay' + (ready ? ' low' : ''); btn.textContent = 'Open on YouTube';
    btn.onclick = () => window.open(`https://youtu.be/${id}?t=${Math.floor(want)}`, '_blank', 'noopener');
  }
  function play(t, i) {
    if (!id) return;
    prepare(); mark(i); want = t; hold = Date.now() + 4000; timers.forEach(clearTimeout); timers = [];
    if (ready) start();
    if (live) return;
    peek(i); wait();
    timers = [setTimeout(stuck, matchMedia('(pointer:coarse)').matches ? 3500 : 9000)]; // phones may insist on a tap inside the player
  }
  addEventListener('message', (e) => { // the player reports its state and time: first real picture, then the chapter follows the video
    if (!frame || e.source !== frame.contentWindow) return;
    let d; try { d = JSON.parse(e.data); } catch { return; }
    if (!ready) { ready = true; if (want != null) start(); }
    const f = d.info || {}, t = f.currentTime; if (f.playerState != null) state = f.playerState;
    if (!(t > 0) || want == null) return;
    if (!live) { // hidden: wait for the picture at the chosen time; already shown: any real playback counts
      if (frame.classList.contains('live') ? state !== 1 : t < want + .15 || t > want + 60) return;
      live = true; timers.forEach(clearTimeout); show(); btn.remove();
    }
    if (Date.now() < hold && Math.abs(t - want) > 5) return; // still on its way to the chapter
    let i = 0; P.at.forEach((a, q) => { if (t >= a) i = q; }); if (i !== cur) mark(i);
  });
  if (id) setTimeout(() => (window.requestIdleCallback || setTimeout)(prepare), 4000); // early enough for that check to be over when somebody gets here
  if (id) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); prepare(); } }, { root: col.closest('#ud'), rootMargin: '120% 0px' }).observe(scr);
  AREAS.forEach(([z, n, t], i) => {
    const s = $('button', '', `<b>${z}</b>`, bar); s.style.flexGrow = end(i) - P.at[i]; s.setAttribute('aria-label', `${n}, ${mmss(P.at[i])}`);
    const c = $('button', '', `<span class="h"><i class="zl">${z}</i><em>${mmss(P.at[i])}</em></span><b>${n}</b><small>${t}</small>`, list);
    [s, c].forEach((e) => { e.onpointerenter = () => hover(i); e.onpointerleave = () => hover(-1); e.onclick = () => play(P.at[i], i); if (!id) e.classList.add('still'); });
    segs.push(s); items.push(c);
  });
  if (id) btn.onclick = () => play(0, 0);
  return { play };
}

export const DCSS = String.raw`
#ud .proc{--w:min(calc(100vw - var(--side) - 40px),1760px);width:var(--w);margin-left:max(calc((100% - 100vw) / 2 + 40px),calc((100% - var(--w)) / 2 - var(--side) / 2 + 20px))}
#ud .proc>.ctaw{position:relative;left:calc(var(--side) / 2 - 20px)}
#ud .dsteps{display:flex;gap:clamp(10px,.900vw,16px);--ih:clamp(330px,56vh,560px)}
#ud .dst{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;text-align:left;transition:flex-grow .7s cubic-bezier(.3,.7,.2,1)}#ud .dst.on{flex-grow:4.800}
#ud .dt{position:relative;display:flex;justify-content:center;height:40px;margin-bottom:16px}
#ud .dt:before{content:"";position:absolute;top:18px;height:4px;left:-8px;right:-8px;background:#CFC8BC;transition:background .4s}#ud .dst:first-child .dt:before{left:50%}#ud .dst:last-child .dt:before{right:50%}
#ud .dst.past .dt:before{background:#C4362C}#ud .dst.on:not(:first-child) .dt:after{content:"";position:absolute;top:18px;height:4px;left:-8px;right:50%;background:#C4362C}
#ud .dt i{position:relative;z-index:1;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#161514;color:#F8F6F2;font:800 17px/1 Figtree;box-shadow:0 0 0 6px var(--paper);transition:background .3s}#ud .dst.on .dt i,#ud .dst.past .dt i{background:#C4362C}
#ud .dp{position:relative;display:block;height:var(--ih);border-radius:10px;overflow:hidden;background:#FEFEFC;transition:box-shadow .3s}#ud .dst.on .dp{box-shadow:0 0 0 2px #C4362C}
#ud .dp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .7s}#ud .dp img.on{opacity:1}
#ud .dst.on .dp img.fit{object-fit:contain;padding:clamp(12px,1.400vw,26px)}
#ud .dst.on .dp img.pan.on{animation:udpan 15s cubic-bezier(.35,.05,.65,.95) both}@keyframes udpan{0%,4%{object-position:var(--p0,0%) 50%}95%,100%{object-position:100% 50%}}
#ud .dst:not(.on) .dp{opacity:.82}#ud .dst:hover .dp{opacity:1}
#ud .dp.g{display:grid;grid-template-columns:1fr;grid-template-rows:repeat(4,1fr);gap:5px;background:none}#ud .dst.on .dp.g{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
#ud .dg{position:relative;overflow:hidden;background:#161514}#ud .dg em{position:absolute;left:10px;bottom:10px;font:700 clamp(12.500px,.850vw,15px)/1 Figtree;font-style:normal;color:#161514;background:#F8F6F2;border-radius:20px;padding:7px 12px;white-space:nowrap;opacity:0;transition:opacity .3s}#ud .dst.on .dg em{opacity:1;transition-delay:.4s}
#ud .dn{display:block;text-align:center;margin-top:14px;font:800 clamp(14.500px,1.050vw,19px)/1.200 Figtree;white-space:nowrap}#ud .dst.on .dn{color:#C4362C}
#ud .dinfo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.350fr);gap:clamp(24px,3vw,60px);align-items:center;margin-top:24px;background:#F8F6F2;border-radius:12px;padding:clamp(20px,1.900vw,34px) clamp(22px,2.200vw,40px);min-height:clamp(188px,12vw,214px)}
#ud .dl h3{font:800 clamp(22px,1.700vw,30px)/1.150 Figtree;margin-bottom:10px}#ud .dl p{font-size:clamp(16px,1.100vw,19px);line-height:1.500;color:var(--ink2)}
#ud .dr{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;align-content:center}
#ud .dr button{display:flex;align-items:center;gap:12px;text-align:left;padding:9px 13px;border-radius:8px;font:600 clamp(14.500px,.980vw,17px)/1.300 Figtree;color:var(--ink2);transition:background .25s}#ud .dr button i{flex:none;width:11px;height:11px;border-radius:50%;background:#CFC8BC;transition:background .25s}
#ud .dr button:hover{background:#EEEAE2}#ud .dr button.on{background:#EBB9AA;color:#161514}#ud .dr button.on i{background:#C4362C}
#ud .dr .gm{padding:6px 0}#ud .dr .gm b{display:block;font:800 clamp(15.500px,1.050vw,18px)/1.200 Figtree;margin-bottom:4px}#ud .dr .gm span{font:500 clamp(14.500px,.980vw,17px)/1.350 Figtree;color:var(--ink2);display:block}
#ud .dcr{position:relative;left:calc(var(--side) / 2 - 20px);max-width:820px;margin:18px auto 0;text-align:center;font:500 12.500px/1.500 Figtree;color:var(--mute)}
#ud .fplay{width:min(100%,calc((100vh - 250px) * 16 / 9));margin:0 auto}
#ud .fplay .screen{border-radius:10px}#ud .fplay .screen img{opacity:0;transition:opacity .5s}#ud .fplay .screen img.on{opacity:1}#ud .fplay iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#111;opacity:0;pointer-events:none;transition:opacity .4s}#ud .fplay iframe.live{opacity:1;pointer-events:auto}
#ud .fplay .bigplay{z-index:2}#ud .fplay .bigplay.wait{cursor:default}#ud .fplay .bigplay.low{top:80%}#ud .fplay .bigplay.wait:before{content:"";width:14px;height:14px;border:3px solid #16151433;border-top-color:#C4362C;border-radius:50%;animation:udspin .9s linear infinite}@keyframes udspin{to{transform:rotate(360deg)}}
#ud .fsoon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:18px 30px;border-radius:60px;background:#F4F2EE;font:800 14px/1 Figtree;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;box-shadow:0 10px 30px #0007}
#ud .fbar{display:flex;gap:4px;margin-top:20px}#ud .fbar button{flex:1 1 0;min-width:0;height:34px;border-radius:6px;background:#D8D2C7;color:#161514;font:800 14px/1 Figtree;transition:background .25s,color .25s}#ud .fbar button.hv,#ud .fbar button.on{background:#C4362C;color:#fff}
#ud .flist{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:12px}
#ud .flist button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;background:#F8F6F2;border-radius:10px;padding:14px;transition:background .25s,box-shadow .25s}#ud .flist button.hv{background:#fff}#ud .flist button.on{background:#fff;box-shadow:0 0 0 2px #C4362C}
#ud .flist .h{display:flex;width:100%;align-items:center;justify-content:space-between;margin-bottom:11px}#ud .flist .h em{font:700 15px/1 Figtree;font-style:normal;font-variant-numeric:tabular-nums;color:var(--mute)}#ud .flist .hv .zl,#ud .flist .on .zl{background:#C4362C}
#ud .flist b{font:800 clamp(14.500px,1vw,17px)/1.200 Figtree;margin-bottom:6px}#ud .flist small{font:500 clamp(13.500px,.900vw,15px)/1.380 Figtree;color:var(--ink2)}
#ud .fplay .still{cursor:default}
@media (max-width:1000px){#ud .proc{width:100%;margin-left:0}#ud .proc>.ctaw,#ud .dcr{left:0}#ud .dinfo,#ud .dr{grid-template-columns:minmax(0,1fr)}#ud .flist{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}#ud .dsteps{gap:6px}#ud .dst:not(.on) .dn{visibility:hidden}}
@media (prefers-reduced-motion:reduce){#ud .dst,#ud .dp img{transition:none}#ud .dst.on .dp img.pan.on{animation:none}}
`;
