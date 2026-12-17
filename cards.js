// Christmas flip cards. All motifs are drawn here; no remote image or font requests.
window.snowCards = (() => {
  'use strict';
  const style = document.createElement('style')
  style.textContent = `
  .scc-zone{display:grid;isolation:isolate;position:relative;width:100%;min-width:0;justify-items:center;align-content:center;gap:.7vh}
  .scc-defs{position:absolute;pointer-events:none;width:0;height:0}
  .scc-pack{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(4px,.8vh,9px);width:min(100%,51vh);padding:2px 2px 6px}
  .scc-piece{position:relative;min-width:0;display:grid;place-items:center;aspect-ratio:1.56;background:linear-gradient(158deg,#fffef3,#ffeed4);border-radius:clamp(7px,1.4vh,16px);box-shadow:inset 0 0 0 2px #fff,0 3px 0 #cfac88,0 6px 9px #04244540;transform-origin:50% 50%;text-shadow:none}
  .scc-face{width:100%;height:100%;position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 2px 1px #59240b35)}
  .scc-deal .scc-piece{animation:scc-flip .36s cubic-bezier(.2,.75,.3,1.24) backwards;animation-delay:calc(var(--beat)*20ms)}
  .scc-dim{opacity:.52}
  .scc-found{background:radial-gradient(#fff7bf,#ffe47a);box-shadow:0 0 0 3px #ffb310,0 0 16px #ffff68ce;z-index:1;animation:scc-hit .56s ease both}
  .scc-found:before{content:'✓';position:absolute;display:grid;place-items:center;width:24%;aspect-ratio:1;top:-5%;right:-2%;background:#02775d;border-radius:50%;color:white;font-size:clamp(11px,1.7vh,20px);font-weight:900;z-index:2}
  .scc-caption{font-size:clamp(21px,3.4vh,36px);font-weight:850;color:#ffe693;animation:scc-hit .4s ease both}
  .scc-q{width:min(70%,22vh);aspect-ratio:1;margin-bottom:1.2vh;animation:scc-float 2s ease-in-out infinite}
  .scc-question{font-size:clamp(24px,4.4vh,52px)}
  .scc-fan{position:relative;width:min(100%,53vh);height:26vh;display:flex;align-items:center;justify-content:center}
  .scc-fan .scc-piece{aspect-ratio:.82;width:30%;margin:-4%;border-radius:15%;animation:scc-float 2.7s ease-in-out infinite;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 7px #dfb472,0 5px #c59151,0 8px 26px #00163555}
  .scc-fan .scc-piece:first-child{--tilt:-22deg;animation-delay:-.95s}
  .scc-fan .scc-piece:nth-child(2){--tilt:18deg;order:3;animation-delay:-2.1s}
  .scc-fan .scc-piece:nth-child(3){margin-top:-12%;z-index:2}
  .scc-glass{position:absolute;z-index:4;right:13%;top:32%;width:36%;height:auto;filter:drop-shadow(1px 4px 4px #0e314d55);animation:scc-look 3.3s ease-in-out infinite}
  .scc-twinkle{position:absolute;background:#ffeab4;width:6%;aspect-ratio:1;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:scc-glint 2.2s ease-in-out infinite}
  .scc-twinkle:nth-last-child(1){left:3%;top:62%}
  .scc-twinkle:nth-last-child(2){right:8%;top:3%;animation-delay:-.7s}
  .scc-twinkle:nth-last-child(3){left:14%;top:4%;width:4%;animation-delay:-1.2s}
  @keyframes scc-flip{0%{transform:perspective(260px) rotateY(-93deg) scale(.65);opacity:.2}100%{transform:perspective(260px) rotateY(0) scale(1);opacity:1}}
  @keyframes scc-hit{0%{transform:scale(.86)}50%{transform:scale(1.07)}100%{transform:scale(1)}}
  @keyframes scc-float{0%,100%{transform:translateY(1%) rotate(var(--tilt,0deg))}50%{transform:translateY(-6%) rotate(calc(var(--tilt,0deg) + 3deg))}}
  @keyframes scc-glint{0%,100%{opacity:.3;transform:scale(.55)}50%{opacity:1;transform:scale(1.2)}}
  @keyframes scc-look{0%,100%{transform:translateX(9%) rotate(-4deg)}50%{transform:translate(-70%,-18%) rotate(8deg)}}
  @media(prefers-reduced-motion:reduce){.scc-zone *{animation:none!important}}
  `
  document.head.appendChild(style)
  const names=['聖誕樹','禮物盒','雪人','聖誕球','拐杖糖','熱朱古力','薑餅人','金鈴']
  const colors={
    r:['ff9095','fa374c','a81036'],g:['86f6c8','0eba87','08664a'],y:['fff5a7','ffbc23','ba5410'],
    b:['90eafa','3b9fed','284499'],w:['fff','f4fbff','a7cae3'],c:['ffc579','df873d','94401e']
  }
  const defs='<svg class="scc-defs" aria-hidden="true"><defs>'+Object.entries(colors).map(([k,v])=>
    '<radialGradient id="scc-'+k+'" cx="35%" cy="22%" r="82%">'+v.map((x,i)=>'<stop offset="'+[0,.54,1][i]+'" stop-color="#'+x+'"/>').join('')+'</radialGradient>'
  ).join('')+'</defs></svg>'
  const fill=c=>colors[c]?'url(#scc-'+c+')':c
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill(c)}"/>`
  const path=(d,c)=>`<path d="${d}" fill="${fill(c)}"/>`
  const line=(d,c,n)=>`<path fill="none" stroke="${fill(c)}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`
  const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill(c)}"/>`
  const eyes=(x,y,d)=>circle(x-d,y,3.3,'#38202d')+circle(x+d,y,3.3,'#38202d')+circle(x-d-1,y-1,1,'white')+circle(x+d-1,y-1,1,'white')
  const bow=c=>path('M50 30Q14 29 24 11Q35 -1 50 22Q65 -1 76 11Q86 29 50 30Z',c)+path('M46 22Q31 9 30 17Q30 23 46 22M54 22Q69 9 70 17Q70 23 54 22','#77212566')+circle(50,23,9,c)
  const star=path('M50 3L55 13L66 14L58 22L60 33L50 28L40 33L42 22L34 14L45 13Z','y')
  const motifs=[
    a=>rect(43,73,14,22,4,'c')+path('M50 23L11 81Q50 94 89 81Z','g')+path('M50 18L18 59Q50 72 82 59Z','g')+path('M50 12L26 41Q50 51 74 41Z','g')+circle(39,42,5,'r')+circle(61,55,5,'y')+circle(33,69,5,'y')+circle(67,77,5,'r')+(a?circle(50,17,13,'r'):star),
    a=>rect(16,34,68,54,7,a?'b':'r')+rect(16,38,68,15,3,'#78112066')+rect(11,26,78,22,5,a?'b':'r')+rect(42,26,16,62,2,'y')+bow('y')+line('M18 32h16','white',3),
    a=>line('M25 67L10 52M76 67L91 52','#853a26',5)+circle(50,70,25,'w')+circle(50,39,21,'w')+rect(26,52,48,10,5,'r')+rect(60,55,10,20,4,'r')+eyes(50,38,9)+path('M49 40L66 47L48 47Z','#fe8515')+path('M28 28Q32 2 65 15L78 23L70 28Z',a?'b':'r')+circle(76,22,8,'w')+rect(26,23,47,9,5,'w')+circle(49,71,3,'#26364d')+circle(49,82,3,'#26364d'),
    a=>line('M42 19C32 3 68 3 58 19','#ce781d',4)+rect(36,15,28,16,3,'y')+circle(50,58,35,'r')+line('M30 44Q34 36 44 34','#fff7e5',5)+(a?line('M24 59L36 68L50 55L64 68L76 59','#fff6cf',6):line('M22 57Q50 67 78 57','#fff6cf',7)),
    a=>`<g transform="${a?'translate(100 0) scale(-1 1)':''} rotate(22 50 50)">`+line('M39 88V31C39 6 74 6 74 31V37','#ab1633',20)+line('M39 87V30C39 5 74 5 74 30V36','w',18)+path('M30 79L48 69V81L32 90ZM30 53L48 43V55L30 65ZM31 25L48 35L49 23L36 13ZM53 5L55 23L65 27L66 7ZM65 31L83 23L83 34L67 42Z','r')+'</g>',
    a=>line('M69 39Q103 33 88 60Q85 67 70 66',a?'g':'r',10)+path('M11 32H75V66Q74 89 44 89Q13 89 11 66Z',a?'g':'r')+rect(10,28,66,11,5,'w')+rect(16,28,54,6,4,'#784125')+circle(29,23,9,'w')+circle(44,18,11,'w')+circle(59,23,9,'w')+eyes(43,54,13)+line('M37 64Q43 72 50 64','#511621',4),
    a=>path('M36 39C9 9 79 -13 70 25Q69 33 63 39L83 34C99 32 102 56 83 58L69 59L79 76C88 95 63 102 57 88L50 76L42 88C34 103 12 94 20 76L31 59L15 58C-1 56 3 32 16 34Z','c')+eyes(50,22,9)+line('M44 30Q50 36 56 30','#fff5cc',3)+line('M24 40L21 53M75 40L78 53M25 72L40 81M60 81L75 72','#fff9e9',5)+circle(50,48,5,'r')+(a?'':circle(50,62,5,'g')),
    a=>circle(50,78,12,'c')+path('M14 76C32 61 15 25 50 25S68 61 86 76Q51 90 14 76Z','y')+rect(12,69,76,11,5,'y')+line('M32 61L36 43','#fff6a9',6)+bow(a?'g':'r')
  ]
  function piece(index,variant=false,modifier='',i=0){
    return `<div class="scc-piece ${modifier}" style="--beat:${i}"><svg class="scc-face" viewBox="0 0 100 100" role="img" aria-label="${names[index]}"><ellipse cx="50" cy="92" rx="31" ry="4" fill="#633e3322"/>${motifs[index](variant)}</svg></div>`
  }
  const wrap=html=>'<div class="scc-zone">'+defs+html+'</div>'
  function preview(mode){
    const glass='<svg class="scc-glass" viewBox="0 0 100 100" aria-hidden="true">'+line('M65 65L90 90','#592236',18)+line('M65 65L90 90','r',13)+circle(42,42,39,'y')+circle(42,42,31,'#345778')+circle(42,42,27,'#a4f5ff')+line('M23 43Q24 25 40 23','white',7)+'</svg>'
    return wrap('<div class="scc-fan">'+piece(0)+piece(mode===1?6:0)+piece(mode===1?1:0,mode===3)+(mode===3?glass:'')+'<i class="scc-twinkle"></i>'.repeat(3)+'</div>')
  }
  let playing=false,last=-1
  function stop(){if(playing){clearInterval(job);playing=false}}
  function start(mode){
    stop();playing=true
    const memory=mode===1, types=shuffle(motifs.map((_,i)=>i))
    if(types[0]===last)types.push(types.shift())
    const target=last=types[0],n=1+rand(6),k=rand(16),reverse=!!rand(2)
    const list=memory?shuffle(Array(n).fill(target).concat(Array.from({length:16-n},()=>pick(types.slice(1,6))))):Array(16).fill(target)
    const grid=answers=>wrap('<div class="scc-pack '+(answers?'':'scc-deal')+'">'+list.map((type,i)=>{
      const hit=memory?type===target:i===k
      return piece(type,!memory&&(reverse?!hit:hit),answers?(hit?'scc-found':'scc-dim'):'',i)
    }).join('')+'</div>')
    const cancel=()=>{clearInterval(job);put('clock','')}
    function reveal(){
      if(!playing)return
      cancel();playing=false;tone(988);say(grid(true))
      put('clock','<span class="scc-caption">'+(memory?names[target]+' × '+n:'第 '+(1+Math.floor(k/4))+' 行，第 '+(1+k%4)+' 格')+'</span>')
      btn('下一題',play)
    }
    function ask(){
      if(!playing)return
      cancel()
      say(wrap(piece(target,false,'scc-q')+'<div class="scc-question">'+names[target]+' 有多少個？</div>'))
      btn('揭曉答案',reveal)
    }
    say(grid(false));btn(memory?'開始提問':'揭曉答案',memory?ask:reveal)
    count(memory?12:15,memory?ask:reveal)
  }
  return {start,preview,stop}
})()
