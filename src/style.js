// All page styles. Everything is scoped under #ud so Cargo's own CSS does not leak in.
export const CSS = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600;700;800&display=swap');
#ud{--paper:#ECE9E3;--paper2:#F4F2EE;--card:#F8F6F2;--ink:#161514;--ink2:#34312D;--mute:#77716A;--line:#D3CDC3;--title:#60667E;--titleLine:#26262B;
  --rust:#B9675C;--red:#C4362C;--teal:#8CC4BF;--gold:#E2B54E;
  --toc:172px;--side:calc(var(--toc) + 40px);--gap:clamp(18px,1.8vw,32px);--col:min(1180px,calc(100vw - var(--side) * 2));
  position:fixed;inset:0;overflow-x:hidden;overflow-y:auto;z-index:2147483000;background:var(--paper);color:var(--ink);
  font:400 17px/1.6 Figtree,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased;scroll-behavior:smooth;overscroll-behavior:contain}
#ud *,#ud *:before,#ud *:after{box-sizing:border-box;margin:0;padding:0}
#ud a{color:inherit}
#ud button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
#ud ::selection{background:var(--ink);color:var(--paper)}
/* every section: one centred column, the same distance from both edges of the window */
#ud .sec{position:relative;padding:0 0 clamp(40px,6vh,72px);--th:clamp(70px,11vh,120px)}
/* one thread runs down the page: each section ends where the next one's line begins, a dot travels along it */
#ud .sec>.col{width:var(--col);margin:0 auto;position:relative}
#ud .h1{position:relative;margin:0 auto;display:block}
#ud .h1 svg{position:absolute;top:0;overflow:visible}
#ud .head{display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:clamp(40px,6vh,72px)}
#ud .head .idx{display:flex;flex-direction:column;align-items:center;gap:14px;margin-bottom:22px;font:700 12px/1 Figtree;letter-spacing:.24em;text-transform:uppercase;color:var(--red)}
#ud .head .idx{position:relative}
#ud .head .idx:before{content:"";width:2px;height:var(--th);background:linear-gradient(#16151400,#161514 70%)}
#ud .head .idx:after{content:"";position:absolute;left:50%;top:0;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:var(--red);animation:udthread 2.8s cubic-bezier(.55,0,.45,1) infinite}
@keyframes udthread{0%{transform:translateY(0);opacity:0}25%{opacity:1}85%{opacity:1}100%{transform:translateY(calc(var(--th) - 7px));opacity:0}}
#ud .sub{margin-top:18px;font:400 19px/1.45 Figtree;color:var(--mute);max-width:46ch}
#ud .bh{display:inline-block;vertical-align:baseline;overflow:visible;flex:none}
#ud .bht{display:inline-flex;flex-wrap:wrap;justify-content:center;row-gap:.1em;max-width:100%}
#ud .lab{font:700 12px/1 Figtree;letter-spacing:.2em;text-transform:uppercase;color:var(--rust)}
#ud .mute{color:var(--mute)}
/* reveal: short and quiet */
#ud .rv{opacity:0;transform:translateY(18px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.7,.2,1)}
#ud .rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){#ud .rv{opacity:1;transform:none;transition:none}}

/* ---------- table of contents (fixed, always open) ---------- */
#ud-toc{position:fixed;right:20px;top:50%;transform:translateY(-50%);width:var(--toc,172px);z-index:2147483100;background:#F4F2EEf0;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
  border:1px solid #16151426;padding:14px 10px 12px;font:500 13px/1 Figtree,"Segoe UI",sans-serif;color:#161514;box-shadow:0 12px 34px #00000012;transition:background .5s,color .5s,border-color .5s}
#ud-toc .tt{display:flex;justify-content:space-between;white-space:nowrap;padding:0 6px 10px;font:800 10.5px/1 Figtree;letter-spacing:.1em;text-transform:uppercase;color:#B9675C;border-bottom:1px solid #D3CDC3;margin-bottom:6px}
#ud-toc .g{font:700 10px/1 Figtree;letter-spacing:.16em;text-transform:uppercase;color:#77716A;padding:10px 6px 4px}
#ud-toc a{display:flex;justify-content:space-between;align-items:center;text-decoration:none;padding:5px 6px;border-radius:2px;transition:background .25s,color .25s}
#ud-toc a i{font-style:normal;font-size:10px;color:#77716A;font-variant-numeric:tabular-nums}
#ud-toc a:hover{background:#16151412}
#ud-toc a.on{background:#161514;color:#F4F2EE}
#ud-toc a.on i{color:#F4F2EEaa}
#ud-toc a.off{opacity:.38;pointer-events:none}

/* ---------- 01 cover ---------- */
#ud #cover{padding:0;height:100vh;min-height:620px;color:#fff;background:#1B1A19;overflow:hidden}
#ud #cover .bgw{position:absolute;inset:0;will-change:transform,opacity}
#ud #cover .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(1.25)}
#ud #cover .shade{position:absolute;inset:0;background:radial-gradient(ellipse 60% 62% at 50% 50%,#0d0c0b8c 0%,#0d0c0b44 55%,#0d0c0b14 100%)}
/* the cover melts into the paper colour of the next page */
#ud #cover .melt{position:absolute;left:0;right:0;bottom:-1px;height:26vh;background:linear-gradient(180deg,#ECE9E300 0%,#ECE9E333 35%,#ECE9E3cc 75%,#ECE9E3 100%);pointer-events:none}
#ud #cover .in{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:var(--col);display:flex;flex-direction:column;align-items:center;text-align:center;will-change:transform,opacity}
#ud #cover .kick{display:flex;gap:16px;align-items:center;font:600 13px/1 Figtree;letter-spacing:.22em;text-transform:uppercase;color:#ffffffc0}
#ud #cover .kick b{color:#fff;font-weight:800}
#ud #cover .h1{margin:26px auto 28px}
#ud #cover .log{font:300 clamp(19px,1.5vw,24px)/1.5 Figtree,sans-serif;color:#fff;max-width:34em;text-shadow:0 2px 18px #0006}
#ud #cover .tags{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:34px}
#ud #cover .tag{border:1px solid #ffffffd0;padding:10px 16px 11px;min-width:104px;text-align:left;background:#0d0c0b30;backdrop-filter:blur(3px)}
#ud #cover .tag span{display:block;font:700 10px/1 Figtree;letter-spacing:.18em;text-transform:uppercase;color:#ffffffb0;margin-bottom:7px}
#ud #cover .tag b{font:600 15px/1.1 Figtree;color:#fff}
#ud #cover .go{margin-top:44px;display:inline-flex;align-items:center;gap:16px;padding:17px 20px 17px 30px;border-radius:60px;background:#F4F2EE;color:#161514;
  font:800 14px/1 Figtree;letter-spacing:.2em;text-transform:uppercase;box-shadow:0 14px 40px #0000004d;transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s,background .35s}
#ud #cover .go i{width:36px;height:36px;border-radius:50%;background:#161514;display:flex;align-items:center;justify-content:center}
#ud #cover .go i svg{width:13px;height:13px;animation:udbob 1.8s ease-in-out infinite}
#ud #cover .go:hover{transform:translateY(-3px);box-shadow:0 18px 46px #00000066;background:#fff}
@keyframes udbob{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}
#ud #cover .meta{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:600 11px/1 Figtree;letter-spacing:.2em;text-transform:uppercase;color:#16151488;z-index:2}

/* ---------- 02 trailer ---------- */
#ud #trailer{overflow:hidden;min-height:100vh;--th:clamp(40px,6vh,70px)}
#ud #trailer .fx{position:absolute;inset:0;pointer-events:none;z-index:0}
#ud #trailer .col{z-index:1}
#ud .player{position:relative;width:min(100%,calc((100vh - 330px) * 16 / 9),1120px);margin:0 auto}
/* the end */
#ud #end{position:relative;padding:0;height:min(50vw,100vh);min-height:460px;overflow:hidden;background:var(--paper)}
#ud #end .fw{position:absolute;left:50%;top:50%;width:max(118vw,1090px);aspect-ratio:1;transform:translate(-50%,-50%)}
#ud #end .fw img{width:100%;height:100%;display:block;transition:transform 2.6s cubic-bezier(.6,0,.25,1)}
#ud #end:before{content:"";position:absolute;inset:0;z-index:1;background:radial-gradient(ellipse 30% 46% at 50% 52%,#BDC9D8f2 0%,#BDC9D8d0 55%,#BDC9D800 100%);opacity:0}#ud #end.turn:before{animation:udfogin 2.6s ease-in-out}@keyframes udfogin{0%,100%{opacity:0}35%,65%{opacity:1}}
#ud #end .fm{position:absolute;inset:0;overflow:hidden;-webkit-mask-image:linear-gradient(#0000 4px,#0003 8%,#000c 18%,#000 25%);mask-image:linear-gradient(#0000 4px,#0003 8%,#000c 18%,#000 25%)}
#ud #end .in{position:absolute;z-index:2;left:50%;top:52%;transform:translate(-50%,-50%);width:46vw;display:flex;flex-direction:column;align-items:center;text-align:center}
#ud #end p{font:700 clamp(15px,1.1vw,20px)/1.3 Figtree;color:#1F1E24;margin:clamp(20px,2vw,34px) 0 clamp(20px,2vw,32px)}
#ud #end .go{display:inline-flex;align-items:center;gap:14px;padding:13px 15px 13px 26px;border-radius:60px;background:#C4362C;color:#fff;font:800 clamp(14px,.95vw,17px)/1 Figtree;white-space:nowrap;transition:background .3s}
#ud #end .go i{width:32px;height:32px;border-radius:50%;background:#161514;display:flex;align-items:center;justify-content:center}#ud #end .go i svg{width:12px;height:12px}
#ud #end .go:hover{background:#161514}#ud #end .go:hover i{background:#C4362C}
@media (max-width:1000px){#ud #end .in{width:60vw}}
@media (prefers-reduced-motion:reduce){#ud #end .fw img{transition:none}}
#ud #trailer .head{margin-bottom:28px}
#ud .screen{position:relative;aspect-ratio:16/9;background:#111;overflow:hidden;box-shadow:0 30px 70px #1615142e}
#ud .screen video,#ud .screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#ud .bigplay{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:14px;padding:18px 30px;border-radius:60px;background:#F4F2EE;color:#161514;font:800 14px/1 Figtree;letter-spacing:.18em;text-transform:uppercase;box-shadow:0 10px 30px #0007;transition:opacity .35s,transform .35s}
#ud .bigplay:hover{transform:translate(-50%,-50%) scale(1.04)}
#ud .bigplay:before{content:"";border-left:13px solid currentColor;border-top:8px solid transparent;border-bottom:8px solid transparent}
#ud .player.playing .bigplay{opacity:0;pointer-events:none}
#ud .ctrl{display:flex;align-items:center;gap:18px;margin-top:20px}
#ud .ctrl .pp{width:42px;height:42px;flex:none;border:2px solid var(--ink);border-radius:50%;display:flex;align-items:center;justify-content:center;transition:background .25s,color .25s}
#ud .ctrl .pp:hover{background:var(--ink);color:var(--paper)}
#ud .ctrl .pp svg{width:13px;height:13px;fill:currentColor}
#ud .ctrl .clock{font:600 13px/1 Figtree;font-variant-numeric:tabular-nums;color:var(--mute);flex:none;width:92px;text-align:right}
#ud .bar{position:relative;flex:1;height:40px;cursor:pointer;touch-action:none}
#ud .bar .rail{position:absolute;left:0;right:0;top:18px;height:4px;border-radius:2px;background:var(--line)}
#ud .bar .fill{position:absolute;left:0;top:18px;height:4px;border-radius:2px;background:var(--ink);width:0}
#ud .bar .knob{position:absolute;top:20px;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 4px var(--paper)}
#ud .bar .flag{position:absolute;top:0;width:0}
#ud .bar .flag:before{content:"";position:absolute;left:-1px;top:4px;width:2px;height:16px;background:var(--ink)}
#ud .bar .flag:after{content:"";position:absolute;left:0;top:4px;width:11px;height:9px;background:var(--paper);border:2px solid var(--ink);clip-path:polygon(0 0,100% 50%,0 100%);transition:background .3s}
#ud .bar .flag.past:after{background:var(--red);border-color:var(--red)}
#ud .chaps{position:relative;height:56px;margin:6px 110px 0 60px}
#ud .chap{position:absolute;top:0;transform:translateX(-4px);font:500 13px/1.25 Figtree;color:var(--mute);cursor:pointer;transition:color .3s;padding-right:8px}
#ud .chap b{display:block;font:800 11px/1 Figtree;letter-spacing:.14em;color:var(--ink2);margin-bottom:5px}
#ud .chap:hover{color:var(--ink)}
#ud .chap.on{color:var(--ink);font-weight:600}
#ud .chap.on b{color:var(--red)}
#ud .tdesc{max-width:760px;margin:clamp(36px,5vh,60px) auto 0;text-align:center}
#ud .tdesc .lab{display:inline-block;margin-bottom:18px}
#ud .tdesc p{font:400 19px/1.7 Figtree;color:var(--ink2)}

/* ---------- cards ---------- */
#ud .card{min-width:0;position:relative;background:var(--card);border:1.5px solid #1615142e;padding:clamp(24px,2.2vw,38px)}
#ud .card h3{margin:14px 0 12px;line-height:1}
#ud .card p{font-size:17px;line-height:1.6;color:var(--ink2)}
#ud .two .card,#ud .chal .card{text-align:center;align-items:center}
#ud .two .card .bht,#ud .chal .card .bht{justify-content:center}
#ud .goal .bht{justify-content:flex-start}
#ud .chal .num{justify-content:center}
#ud .card .arrow{display:inline-flex;align-items:center;gap:8px;font:800 12px/1 Figtree;letter-spacing:.16em;text-transform:uppercase;color:var(--red);margin-top:18px}
#ud .dia{margin-top:24px;padding:22px 6px 4px;border-top:1.5px solid var(--line)}
#ud .dia svg{width:100%;height:auto;display:block;overflow:visible}
#ud .dia .cap{font:600 12px/1.3 Figtree;letter-spacing:.06em;color:var(--mute);margin-top:14px;text-align:center}

/* ---------- 03 brief ---------- */
#ud .facts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:-18px 0 clamp(40px,6vh,64px)}
#ud .facts span{font:700 12px/1 Figtree;letter-spacing:.16em;text-transform:uppercase;color:var(--ink2);border:1.5px solid #16151440;border-radius:40px;padding:10px 16px}
#ud .goal{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(24px,3vw,56px);align-items:center}
#ud .goal q{display:block;font:700 clamp(25px,2.2vw,36px)/1.22 Figtree;letter-spacing:-.015em;margin:16px 0 16px;quotes:"\201C" "\201D"}
#ud .loop svg{width:100%;max-width:400px;margin:0 auto;display:block;overflow:visible}
#ud .split{position:relative;height:96px}
#ud .split .v{position:absolute;left:50%;top:0;width:2px;height:40px;margin-left:-1px;background:var(--ink)}
#ud .split .hz{position:absolute;left:25%;right:25%;top:56px;height:2px;background:var(--ink)}
#ud .split .l,#ud .split .r{position:absolute;top:56px;width:2px;height:40px;background:var(--ink)}
#ud .split .l{left:25%}#ud .split .r{right:25%}
#ud .split .l:after,#ud .split .r:after{content:"";position:absolute;left:-5px;bottom:-2px;border:6px solid transparent;border-top:8px solid var(--ink)}
#ud .split span{position:absolute;left:50%;top:44px;transform:translate(-50%,-50%);background:var(--paper);padding:5px 16px;font:italic 500 17px/1 Georgia,serif;color:var(--rust);z-index:1}
#ud .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gap)}
#ud .two .card{display:flex;flex-direction:column}
#ud .two .dia{margin-top:auto}
#ud .two .card>p{margin-bottom:6px}
#ud .two .card .arrow{margin-bottom:28px}
#ud .flow{margin-top:clamp(40px,6vh,72px);text-align:center;padding-bottom:clamp(30px,3vw,48px)}
#ud .flow h3{margin:14px 0 8px}
#ud .flow>p{color:var(--mute);margin:0 auto}
#ud .steps{position:relative;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;margin:40px 18px 0;text-align:center}
#ud .steps:before{content:"";position:absolute;left:8%;right:8%;top:24px;height:2px;background:var(--ink)}
#ud .steps li{list-style:none;position:relative;display:flex;flex-direction:column;align-items:center}
#ud .steps .n{width:50px;height:50px;border-radius:50%;border:2px solid var(--ink);background:var(--card);display:flex;align-items:center;justify-content:center;font:800 15px/1 Figtree;position:relative;z-index:1}
#ud .steps b{display:block;font:700 16px/1.25 Figtree;margin:16px 0 6px}
#ud .steps span{display:block;font:400 14px/1.45 Figtree;color:var(--mute);max-width:17ch}
#ud .loopback{position:relative;margin:22px 18px 6px;height:58px}
#ud .loopback svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#ud .loopback i{position:absolute;left:8.333%;top:-4px;margin-left:-7px;border:7px solid transparent;border-bottom:10px solid #B9675C;border-top:0}
#ud .loopback span{position:absolute;left:50%;top:34px;transform:translate(-50%,-50%)!important;transform:translateX(-50%);background:var(--card);padding:0 14px;font:italic 500 16px/1.2 Georgia,serif;color:var(--rust);white-space:nowrap}

/* ---------- 04 challenges ---------- */
#ud .chal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto 84px auto;column-gap:var(--gap);align-items:stretch}
#ud .chal .num{display:flex;align-items:center;gap:14px}
#ud .chal .num .bn{font:800 44px/1 Figtree;color:var(--red);letter-spacing:-.03em}
#ud .chal .q{display:flex;flex-direction:column}
#ud .chal .q .dia{margin-top:auto}
#ud .chal .q>p{margin-bottom:28px}
#ud .chal .link{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
#ud .chal .link:before{content:"";width:2px;flex:1;background:var(--red)}
#ud .chal .link span{font:800 11px/1 Figtree;letter-spacing:.18em;text-transform:uppercase;color:var(--red);padding:0 0 4px}
#ud .chal .link:after{content:"";border:7px solid transparent;border-top:9px solid var(--red);margin-bottom:-6px}
#ud .chal .a{padding:0;overflow:hidden;display:flex;flex-direction:column;align-items:stretch!important}
#ud .chal .q .dia,#ud .two .dia{align-self:stretch}
#ud .chal .a .txt{padding:clamp(24px,2.2vw,38px) clamp(24px,2.2vw,38px) 24px;flex:1}
#ud .clip{position:relative;aspect-ratio:16/9;background:#1B1A19;overflow:hidden}
#ud .clip video,#ud .clip img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#ud .tg{position:absolute;left:12px;top:12px;background:#161514e0;color:#F4F2EE;font:700 11px/1 Figtree;letter-spacing:.14em;text-transform:uppercase;padding:7px 10px}
#ud .tg.r{background:var(--red)}

/* ---------- 05 mechanic ---------- */
#ud .mech{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:var(--gap);align-items:stretch}
#ud .tree{position:relative;padding:26px 26px 24px;background:var(--card);border:1.5px solid #1615142e;display:flex;flex-direction:column}
#ud .tree .cols{display:grid;grid-template-columns:20% 32% 1fr;font:800 11px/1 Figtree;letter-spacing:.18em;text-transform:uppercase;color:var(--rust);margin-bottom:16px}
@media (max-width:1400px){#ud .tree .cols{letter-spacing:.04em;font-size:10.5px}}
#ud .tree .stage{position:relative;flex:1;min-height:360px}
#ud .tree svg.wires{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#ud .node{position:absolute;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;text-align:center;border-radius:40px;font:600 14px/1.25 Figtree;padding:8px 14px;min-height:46px}
#ud .node.root{background:var(--ink);color:var(--paper);letter-spacing:.12em;font-weight:800}
#ud .node.mid{white-space:nowrap;background:#E5B1A3;color:var(--ink);font-weight:700;border:2px solid var(--ink)}
#ud .node.sol{background:var(--paper2);border:2px solid #16151455;cursor:pointer;transition:background .25s,border-color .25s,transform .25s;font-weight:600;justify-content:flex-start;text-align:left;padding:0 16px}
#ud .node.sol:hover{background:#fff;border-color:var(--ink)}
#ud .node.sol.on{background:var(--teal);border-color:var(--ink)}
#ud .node.sol .pl{flex:none;width:0;height:0;border-left:8px solid currentColor;border-top:5px solid transparent;border-bottom:5px solid transparent;margin-right:12px;opacity:.6}
#ud .hint{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:20px;font:600 14px/1.3 Figtree;color:var(--ink2)}
#ud .hint i{position:relative;width:11px;height:11px;border-radius:50%;background:var(--red);flex:none}
#ud .hint i:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--red);animation:udping 1.8s ease-out infinite}
@keyframes udping{from{transform:scale(.5);opacity:1}to{transform:scale(1.6);opacity:0}}
#ud .node.sol.ping:after{content:"";position:absolute;inset:-6px;border-radius:40px;border:2px solid var(--red);animation:udping2 1.8s ease-out infinite}
@keyframes udping2{from{opacity:.9;transform:scale(.98)}to{opacity:0;transform:scale(1.06)}}
#ud .viewer{display:flex;flex-direction:column}
#ud .viewer .screen{box-shadow:none;border:1.5px solid #1615142e}
#ud .viewer .screen .tg{position:absolute;left:12px;top:12px}
#ud .viewer .cap{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:14px 2px 0;font:500 15px/1.35 Figtree;color:var(--mute)}
#ud .viewer .cap b{font:700 18px/1.3 Figtree;color:var(--ink)}
#ud .why{margin-top:var(--gap);flex:1;display:flex;flex-direction:column;justify-content:center}
#ud .why p{margin-top:12px}
#ud .tools{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}
#ud .ctaw.tl{margin-top:26px}#ud .ctaw.tr{margin:4px 0 0}
#ud .toolhead{text-align:center;margin-top:clamp(56px,8vh,88px)}
#ud .toolhead h3{margin-top:12px}
#ud .tool{position:relative;text-align:center;background:var(--card);border:1.5px solid #1615142e;padding:20px 12px 18px;transition:border-color .25s,background .25s,transform .25s;display:flex;flex-direction:column;align-items:center}
#ud .tool:hover{border-color:var(--ink);transform:translateY(-3px)}
#ud .tool.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}
#ud .tool.on .k,#ud .tool.on small{color:#F4F2EEb8}
#ud .tool .ic{height:40px;display:flex;align-items:center}
#ud .tool .ic svg{height:34px;width:auto;overflow:visible}
#ud .tool b{display:block;font:700 16px/1.2 Figtree;margin:14px 0 6px}
#ud .tool small{display:block;font:400 13.5px/1.4 Figtree;color:var(--mute)}
#ud .tool .k{position:absolute;right:10px;top:10px;font:800 11px/1 Figtree;letter-spacing:.1em;color:var(--mute);border:1.5px solid currentColor;border-radius:4px;padding:3px 5px}

#ud .pend{position:absolute;right:10px;bottom:10px;background:#F4F2EEe6;color:#161514;font:600 10px/1 Figtree;letter-spacing:.12em;text-transform:uppercase;padding:6px 8px}

@media (max-width:1180px){
  #ud{--toc:0px;--side:28px}
  #ud-toc{top:auto;bottom:14px;right:14px;transform:none;width:190px;max-height:60vh;overflow:auto}
  #ud .mech,#ud .goal{grid-template-columns:1fr}
  #ud .tools{grid-template-columns:repeat(4,minmax(0,1fr))}
  #ud .steps{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:30px}
  #ud .steps:before,#ud .loopback{display:none}
}
@media (max-width:800px){
  #ud-toc{display:none}
  #ud .chal,#ud .two{grid-template-columns:1fr}
  #ud .chal{grid-template-rows:none;row-gap:0}#ud .chal>*{grid-column:auto!important;grid-row:auto!important}
  #ud .tools{grid-template-columns:repeat(2,minmax(0,1fr))}
}
`;
