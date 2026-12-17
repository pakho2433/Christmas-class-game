// Each lid and base is a separate solid. The numbered seal stays parallel to the screen.
window.presents = (() => {
  'use strict';
  let deck, opened, current, timer, host, locked, last;
  const colors = ['#ed2449','#008d79','#8752ec','#087bdf','#ea495e','#0099ae'];
  const style = document.createElement('style');
  style.textContent = `
#parcelRack{position:relative;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);width:min(100%,70vh);height:40vh;min-height:220px;container-type:inline-size;isolation:isolate;touch-action:manipulation}
#parcelRack .pk{font-size:clamp(31px,6.6vh,82px);font-size:clamp(28px,min(6.6vh,17cqi),86px);margin:0;position:relative;background:none;box-shadow:none;border:none;padding:0;min-height:0;overflow:visible;transform:none;filter:none;opacity:1;perspective:6em;outline-offset:-2px;cursor:pointer;animation:pkCome .45s var(--in) backwards}
#parcelRack .pk:disabled{cursor:default}
#parcelRack .pk::before{content:'';position:absolute;left:5%;right:5%;bottom:1%;height:18%;border-radius:50%;background:radial-gradient(ellipse at center,#000b,#93eaff30 55%,transparent 72%)}
#parcelRack .pk-solid,#parcelRack .pk-body,#parcelRack .pk-lid,#parcelRack .pk-face{position:absolute;display:block;left:50%;top:50%;transform-style:preserve-3d;pointer-events:none}
#parcelRack .pk-solid{transform:translateY(.17em) rotateX(-16deg) rotateY(var(--yaw));transition:transform .35s cubic-bezier(.2,.75,.12,1.45)}
#parcelRack .pk-body{--w:1em;--h:.68em;--d:.74em}
#parcelRack .pk-lid{--w:1.08em;--h:.20em;--d:.82em;transform:translateY(-.37em)}
#parcelRack .pk-face{margin:0;box-sizing:border-box;width:var(--w);height:var(--h);background:
linear-gradient(90deg,transparent 38%,#c97119 38%,#ffde75 40%,#fff1bc 46%,#ffb832 54%,#ffd95a 60%,#c96c18 61%,transparent 62%),
linear-gradient(112deg,#ffffff48,transparent 40%,#0003),
radial-gradient(circle,#fff6 .014em,transparent .02em) 0 0/.19em .19em,
var(--paper);box-shadow:inset 0 .025em #fff4,inset 0 -.03em #28091c33;backface-visibility:hidden}
#parcelRack .pk-front{transform:translate(-50%,-50%) translateZ(calc(var(--d)/2))}
#parcelRack .pk-back{transform:translate(-50%,-50%) rotateY(180deg) translateZ(calc(var(--d)/2))}
#parcelRack .pk-left,#parcelRack .pk-right{width:var(--d);background-color:var(--paper);box-shadow:inset 0 0 0 1em #08072c38}
#parcelRack .pk-left{transform:translate(-50%,-50%) rotateY(-90deg) translateZ(calc(var(--w)/2))}
#parcelRack .pk-right{transform:translate(-50%,-50%) rotateY(90deg) translateZ(calc(var(--w)/2))}
#parcelRack .pk-top,#parcelRack .pk-bottom{height:var(--d);box-shadow:inset 0 0 0 .6em #fff3}
#parcelRack .pk-top{transform:translate(-50%,-50%) rotateX(90deg) translateZ(calc(var(--h)/2))}
#parcelRack .pk-bottom{transform:translate(-50%,-50%) rotateX(-90deg) translateZ(calc(var(--h)/2))}
#parcelRack .pk-top::after{content:'';position:absolute;inset:38% 0;background:linear-gradient(#ffe88d,#ffb21f)}
#parcelRack .pk-bow{position:absolute;display:block;left:-.088em;top:-.23em;width:.176em;height:.15em;border-radius:.045em;background:linear-gradient(130deg,#fffcc5,#ffcc38 50%,#d77102);transform:translateZ(.05em);box-shadow:0 .04em .045em #35190144}
#parcelRack .pk-bow::before,#parcelRack .pk-bow::after{content:'';position:absolute;top:-.13em;width:.26em;height:.12em;border:.055em solid #ffdc54;border-top-color:#fff0a4;border-bottom-color:#ffb51d;background:#aa5606;border-radius:90% 80% 10% 85%;box-shadow:0 .02em .02em #4a160875;right:.12em;transform:rotate(18deg)}
#parcelRack .pk-bow::after{left:.12em;transform:scaleX(-1) rotate(18deg)}
#parcelRack .pk-tag{display:grid;place-items:center;position:absolute;top:61%;left:50%;transform:translate(-50%,-50%);line-height:1;min-width:1.45em;height:1.38em;border-radius:.52em;padding:0 .12em;font-size:.435em;font-weight:950;letter-spacing:-.025em;color:#102e45;background:#fff8d9;box-shadow:0 0 0 2px #ebae36,0 .1em .2em #19112766;transition:transform .26s;pointer-events:none}
#parcelRack .pk-star{display:block;position:absolute;top:52%;left:50%;width:.15em;aspect-ratio:1;background:#fff5ae;clip-path:polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%);animation:pkOrbit 5s var(--offset) infinite linear;pointer-events:none}
#parcelRack .pk:focus-visible{outline:3px solid #ffeb90}
@media(hover:hover){#parcelRack .pk:hover:not(:disabled) .pk-solid{transform:translateY(.095em) rotateX(-12deg) rotateY(-28deg) scale3d(1.06,1.06,1.06)}
#parcelRack .pk:hover:not(:disabled) .pk-tag{transform:translate(-50%,-60%) scale(1.09)}}
#parcelRack .pk-open{z-index:3}
#parcelRack .pk-open .pk-lid{animation:pkPop .8s ease-out forwards}
#parcelRack .pk-open .pk-body{animation:pkSink .8s forwards}
#parcelRack .pk-open .pk-tag,#parcelRack .pk-open .pk-star{visibility:hidden}
#parcelRack .pk-prize{position:absolute;inset:12% 4%;border:2px dashed #ffffff44;display:grid;place-items:center;color:#a9eedf;border-radius:16px;font-size:.54em;background:#051c3066}
#parcelRack .pk-open .pk-prize{animation:pkAward .62s .12s both;color:#ffe681}
#parcelRack .pk-loss{color:#ffbca9}
#parcelRack .pk-ray{position:absolute;left:50%;top:50%;width:.09em;height:.16em;border-radius:.04em;background:#fff9b1;box-shadow:0 0 .13em #ffcc3d;transform:rotate(var(--a));animation:pkSpark .68s .08s both;pointer-events:none}
#clock .pk-info{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px 16px;font-size:clamp(17px,2.25vw,33px);color:#fef2cc}
#clock .pk-result{font-size:1.1em;font-weight:900;color:#ffde78;animation:pkAward .5s ease-out}
#clock .pk-next{font-size:.84em;color:#bfedff}
@keyframes pkCome{from{opacity:0;transform:translateY(-15px) scale(.84)}to{opacity:1;transform:none}}
@keyframes pkOrbit{0%,100%{transform:rotate(0) translateX(.62em) scale(.75);opacity:0}15%{opacity:1}38%{opacity:.4}50%{transform:rotate(180deg) translateX(.62em) scale(1.12)}63%{opacity:1}82%{opacity:0}100%{transform:rotate(360deg) translateX(.62em) scale(.75)}}
@keyframes pkPop{0%{transform:translateY(-.37em)}25%{transform:translateY(-.25em) rotateZ(-5deg)}70%{opacity:1}100%{transform:translate3d(.45em,-1.62em,.32em) rotateX(99deg) rotateZ(44deg);opacity:0}}
@keyframes pkSink{0%{transform:none}23%{transform:scaleY(.8)}55%{transform:scale(1.14)}100%{transform:translateY(.4em) scale(.3);opacity:0}}
@keyframes pkAward{0%{opacity:0;transform:scale(.25)}64%{opacity:1;transform:scale(1.32)}100%{opacity:1;transform:scale(1)}}
@keyframes pkSpark{0%{opacity:0}25%{opacity:1}100%{transform:rotate(var(--a)) translateY(-1.4em) scale(.2);opacity:0}}
@media(prefers-reduced-motion:reduce){#parcelRack *{animation:none!important;transition:none!important}#parcelRack .pk-open .pk-solid,#parcelRack .pk-ray,#parcelRack .pk-star{display:none}}
`;
  document.head.appendChild(style);
  const shell = ['front','back','left','right','top','bottom'].map(f => '<i class="pk-face pk-'+f+'"></i>').join('');
  const body = '<span class="pk-solid" aria-hidden="true"><i class="pk-body">'+shell+'</i><i class="pk-lid">'+shell+'<i class="pk-bow"></i></i></span><i class="pk-star"></i>';
  const signed = n => (n>0?'+':'−') + Math.abs(n);
  const prize = n => '<span class="pk-prize'+(n<0?' pk-loss':'')+'">'+signed(n)+'</span>';
  function next() {
    const done = opened.every(Boolean);
    const message = last ? '<span class="pk-result">'+names[last.team]+' '+signed(last.n)+' 分</span>' : '';
    put('clock','<span class="pk-info" role="status">'+message+'<span class="pk-next">'+(done?'禮物已全部打開！':'輪到 '+names[current]+'隊')+'</span></span>');
    btn(done?'再玩一盤':'',()=>{reset();start()});
  }
  function reveal(i) {
    if(!host || locked || opened[i]) return;
    locked=true;
    const tile = host.children[i], n=deck[i];
    opened[i]=true;last={team:current,n};
    add(current,n);current=(current+1)%4;
    tile.disabled=true;
    tile.setAttribute('aria-label',(i+1)+' 號已開，'+signed(n)+' 分');
    tile.classList.add('pk-open');
    tile.insertAdjacentHTML('beforeend',prize(n)+Array.from({length:14},(_,k)=>'<i class="pk-ray" style="--a:'+k*360/14+'deg"></i>').join(''));
    tone(n>0?784:294);
    next();
    timer=setTimeout(()=>{
      tile.innerHTML=prize(n);
      tile.classList.remove('pk-open');
      locked=false;
    },815);
  }
  function stop() {
    clearTimeout(timer);locked=false;
    if(host) host.onclick=null;
    host=null;
  }
  function reset() {
    stop();deck=shuffle([10,20,30,-10,10,20,30,-10,10,20,30,-10,10,20,30,-10]);
    opened=Array(16).fill(false);current=0;last=null;
  }
  function start() {
    stop();if(!deck)reset();
    const tiles = deck.map((n,i)=>{
      const k=i+1;
      const shade=colors[(i+Math.floor(i/4))%colors.length];
      const vars='--in:'+(i%4+Math.floor(i/4))*.043+'s;--offset:-'+(i*1.618%5)+'s;--paper:'+shade+';--yaw:'+(i%2?-15:15)+'deg';
      return '<button type="button" data-slot="'+i+'" class="pk" style="'+vars+'" '+(opened[i]?'disabled ':'')+'aria-label="'+k+' 號'+(opened[i]?'已開，'+signed(n)+' 分':'禮物')+'">'+(opened[i]?prize(n):body+'<span class="pk-tag">'+k+'</span>')+'</button>';
    });
    say('<div id="parcelRack">'+tiles.join('')+'</div>');
    host=document.getElementById('parcelRack');
    host.onclick=e=>{const tile=e.target.closest('.pk');if(tile)reveal(Number(tile.dataset.slot))};
    next();
  }
  return {start,stop,reset};
})();
