// Round 8. The animated stage lives entirely inside #prompt.
window.iceBoss=(()=>{
  const missions=[
    '全班同步拍手 5 次','全班定格 10 秒','由 10 一起倒數到 1','雙手舉高扮鹿角',
    '一起大聲拼出 SANTA','一起用手在空中畫星星','六人合作扮聖誕樹','每隊說出 3 款聖誕裝飾',
    '全班扮雪人慢慢融化','雙手在頭上砌心形','全班扮企鵝原地踏步','慢動作拆聖誕禮物',
    '每隊輪流送一句祝福','一起扮聖誕老人笑 3 次','左拍兩下，右拍兩下','全班一起扮機械人揮手',
    '全班用手畫出數字 25','一起向左、向右、再定格','兩人一組，隔空照鏡子','全班一起做出勝利姿勢'
  ]
  let deck=[],live=false,busy=false,timers=[],mission=''
  const node=id=>document.getElementById('ib-'+id)
  const after=(ms,fn)=>timers.push(setTimeout(()=>{if(live)fn()},ms))
  const style=document.createElement('style')
  style.textContent=`
  #prompt:has(#ib-stage){display:block;min-height:0;padding:3px 0 8px}
  #ib-stage{margin:auto;width:100%;max-width:125vh;border-radius:22px;overflow:hidden;position:relative;height:26vh;min-height:144px;isolation:isolate;box-shadow:inset 0 0 0 2px #9ff8ff77;background:radial-gradient(ellipse at 50% 85%,#8afaff,#4c8eef 35%,#373d9b 70%,#191549)}
  #ib-stage svg{display:block;position:absolute;inset:0;width:100%;height:100%}
  #ib-stage .ib-swirl{animation:ib-wave 5s ease-in-out infinite alternate}
  #ib-stage .ib-snow{position:absolute;inset:-100px 0 0;pointer-events:none;background:radial-gradient(circle,#fffe 2px,transparent 3px) 0 0/91px 100px,radial-gradient(circle,#fff8 1.5px,transparent 2px) 0 0/39px 50px;animation:ib-snow 5s linear infinite}
  #ib-stage .ib-spark{transform-box:fill-box;transform-origin:center;animation:ib-glint 1.7s ease-in-out infinite alternate}
  #ib-stage .ib-breathe{transform-origin:0 110px;animation:ib-breathe 2.3s ease-in-out infinite alternate}
  #ib-stage .ib-arm{transform-origin:65px 27px;animation:ib-swing 1.4s ease-in-out infinite alternate}
  #ib-stage .ib-blink{transform-box:fill-box;transform-origin:center;animation:ib-blink 4.1s infinite}
  #ib-stage .ib-pupil{animation:ib-look 5s infinite}
  #ib-stage .ib-bob{animation:ib-bob 2.3s ease-in-out infinite alternate}
  #ib-stage .ib-impact{transform-origin:0 102px}
  #ib-stage.struck .ib-impact{animation:ib-hit .65s ease-out}
  #ib-stage .ib-burst{opacity:0;transform-origin:0 0}
  #ib-stage.struck .ib-burst{animation:ib-burst .48s ease-out}
  #ib-stage.won .ib-arm{animation:ib-waveArm .28s alternate infinite}
  #ib-stage.won .ib-impact{animation:ib-jump .7s ease-in-out infinite}
  #ib-stage.won .ib-sky{filter:hue-rotate(-34deg)}
  #ib-stage .ib-projectile{position:absolute;width:clamp(19px,3vw,36px);aspect-ratio:1;bottom:5%;left:0;background:radial-gradient(circle at 37% 24%,#fff 30%,#b9f8ff 74%,#66a2ff);box-shadow:0 0 15px white;border-radius:50%;z-index:1}
  #ib-stage .ib-chip{position:absolute;left:50%;top:50%;width:12px;height:18px;background:#ffe973;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
  #ib-stage .ib-damage{position:absolute;top:22%;right:15%;color:#fffbbb;font:1000 clamp(30px,4vw,58px)/1 system-ui;letter-spacing:-.05em;text-shadow:0 3px #e25a14,2px 5px #5f2063;transform:rotate(-12deg)}
  #ib-vitals{display:flex;align-items:center;gap:12px;justify-content:center;margin:6px auto;max-width:820px;font-size:clamp(15px,1.75vw,23px);line-height:1.3;color:#ffedb1}
  #ib-bars{display:flex;flex:1;gap:4px;padding:3px;height:clamp(15px,2.5vh,23px);background:#061935;border-radius:50px;border:1px solid #7de2ff88}
  #ib-bars span{flex:1;border-radius:24px;background:linear-gradient(#ffae99,#ff4661 42%,#cf1a54);transition:opacity .23s,transform .38s;transform-origin:left}
  #ib-bars span.gone{opacity:.13;transform:scale(.88)}
  #ib-mission{line-height:1.26;color:white;font-weight:900;font-size:clamp(23px,3.2vw,49px);text-wrap:balance}
  #ib-change{font-size:17px;color:#cdf6ff;padding:7px 20px;min-height:38px}
  @keyframes ib-wave{to{opacity:.65;transform:translateX(-40px) skewX(6deg)}}
  @keyframes ib-snow{to{transform:translateY(100px)}}
  @keyframes ib-glint{from{transform:scale(.5);opacity:.5}to{transform:scale(1.2);opacity:1}}
  @keyframes ib-breathe{to{transform:scale(1.026,.955)}}
  @keyframes ib-bob{to{transform:translateY(4px) rotate(2deg)}}
  @keyframes ib-swing{from{transform:rotate(-12deg)}to{transform:rotate(22deg)}}
  @keyframes ib-waveArm{from{transform:rotate(-32deg)}to{transform:rotate(-12deg)}}
  @keyframes ib-jump{0%,100%{transform:scale(1.04,.97)}45%{transform:translateY(-9px)}}
  @keyframes ib-blink{0%,38%,42%,100%{transform:scaleY(1)}40%{transform:scaleY(.05)}}
  @keyframes ib-look{0%,12%,56%,100%{transform:translateX(0)}18%,30%{transform:translateX(-4px)}37%,48%{transform:translateX(4px)}}
  @keyframes ib-hit{0%,100%{transform:none}20%{transform:scale(1.16,.77) rotate(-7deg)}48%{transform:scale(.88,1.09) rotate(6deg)}74%{transform:rotate(-2deg)}}
  @keyframes ib-burst{0%{transform:scale(.04);opacity:.98}100%{transform:scale(1.85);opacity:0}}
  `
  document.head.appendChild(style)
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const mirror=inner=>inner+'<g transform="scale(-1 1)">'+inner+'</g>'
  const gradient=(name,a,b)=>'<linearGradient id="ib-'+name+'" x1="0" x2=".3" y1="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
  const scene=`
    <div id="ib-stage" aria-hidden="true">
      <svg class="ib-sky" viewBox="0 0 1100 280" preserveAspectRatio="none">
        <defs>
          ${gradient('glow','#6dfff6','#8681ff00')}${gradient('mount','#a3c7ff','#3643b2')}${gradient('snow','#f4fdff','#9fd7ff')}
          <g id="ib-tree"><path fill="#184a84" d="M0 -92 -25 -50 -14 -52 -33 -28 -18 -31 -42 0 42 0 19 -31 33 -28 14 -52 25 -50Z"/><path fill="#e6f8ff" d="M0 -92 -20 -60 -4 -65 7 -60 18 -65Z M-12 -52 -27 -36 -5 -41 11 -34 26 -37 15 -50 9 -46Z M-20 -26 -35 -10 6 -17 22 -9 36 -11 19 -30 5 -22Z"/></g>
        </defs>
        <g class="ib-swirl" fill="url(#ib-glow)">
          <path d="M-40 -80Q260 220 570 12T1170 90V180H-40Z"/>
          <path fill-opacity=".54" d="M-50 80Q440 -80 670 45T1200 0V210H-50Z"/>
        </g>
        ${repeat(20,i=>'<g style="animation-delay:-'+i*.37+'s" transform="translate('+(31+(i*139)%1050)+' '+(10+(i*37)%110)+')"><path class="ib-spark" fill="#fffbc4" d="M0 -10 2 -2 9 0 2 2 0 10 -2 2 -9 0 -2 -2Z"/></g>')}
        <g transform="translate(550 0)">
         ${mirror(`<path fill="url(#ib-mount)" d="M30 215 211 53 300 135 418 30 550 170V260H30Z"/>
           <path fill="#d8f2ff" d="M128 127 211 53 300 135 223 89 207 117 193 92ZM322 115 418 30 524 144 444 92 434 121 410 74Z"/>
           ${[175,237,291,348,384,463,535].map((x,i)=>'<use href="#ib-tree" transform="translate('+x+' '+(230-i*3)+') scale('+(.52+i*.17)+')"/>').join('')}
         `)}
        </g>
        <path fill="url(#ib-snow)" d="M0 180Q550 265 1100 175V280H0Z"/>
        <path fill="#fff" d="M0 249Q240 199 535 238Q948 180 1100 245Q844 222 544 246Q279 224 0 249Z"/>
      </svg>
      <div class="ib-snow"></div>
      <svg viewBox="-195 -145 390 280">
        <defs>${gradient('fur','#92eeff','#1976de')}${gradient('mask','#376bd8','#233f9a')}${gradient('horn','#fff6c4','#e89a44')}${gradient('paw','#68c9ff','#2e54b1')}</defs>
        <ellipse cy="113" rx="112" ry="14" fill="#3447c5" opacity=".28"/>
        <g class="ib-impact">
          ${mirror('<ellipse cx="50" cy="98" rx="38" ry="18" fill="url(#ib-paw)"/><path fill="#d5f9ff" d="M42 111q5-17 11 1M60 111q4-18 10-2M75 107q3-13 8-3"/>')}
          <g class="ib-breathe">
            ${mirror(`<g class="ib-arm">
              <path fill="url(#ib-fur)" d="M54 10Q104 13 121 -30L151 -8Q142 23 113 32L123 34Q93 70 52 55Z"/>
              <path fill="url(#ib-paw)" d="M115 -6Q92 -32 100 -39T114 -35Q106 -63 117 -63T129 -46Q128 -77 140 -72T143 -47Q153 -70 162 -61T154 -36Q173 -49 175 -35T151 -6Q132 7 115 -6Z"/>
              <ellipse cx="135" cy="-25" rx="15" ry="12" fill="#263f9b"/>
              <path d="M109 -12Q127 4 156 -8" stroke="#ffca4a" fill="none" stroke-width="8" stroke-linecap="round"/>
            </g>`)}
            <path fill="url(#ib-fur)" d="M-68 -18Q-99 21 -94 65L-87 58Q-88 76 -72 96L-70 87Q-37 119 0 102Q34 119 73 84L76 94Q92 74 87 57L94 64Q102 15 66 -17Z"/>
            <ellipse cy="56" rx="54" ry="42" fill="url(#ib-snow)"/>
            <path fill="#ff425d" d="M22 12Q68 31 83 75L50 87 37 41Z"/><path stroke="#ffdc72" d="M47 75 79 64" stroke-width="7"/>
            <path fill="#de2253" d="M-71 2Q0 50 71 2V27Q0 58 -71 27Z"/>
            <g class="ib-bob">
             ${mirror(`<path fill="url(#ib-horn)" d="M49 -80Q102 -73 99 -122Q100 -127 108 -119Q151 -57 70 -35Z"/>
             <path stroke="#cf8a55" opacity=".7" stroke-linecap="round" stroke-width="6" d="M97 -97 118 -92M84 -83 109 -63"/>`)}
             <path fill="url(#ib-fur)" stroke="#a5f1ff" stroke-width="3" d="M-88 -51Q-87 -91 -36 -97L-43 -110Q-20 -112 -8 -104Q-14 -121 4 -129Q7 -109 21 -111L40 -113 35 -100Q93 -92 89 -51L99 -54 94 -23 101 -29Q102 10 68 18L74 23Q47 36 25 27L29 35Q0 45 -25 29L-32 36Q-68 34 -72 19L-74 24Q-101 13 -100 -21L-93 -18 -102 -50Z"/>
             <path fill="#e0fbff" d="M-83 -38Q-81 -82 -26 -74L-4 -71Q66 -92 82 -40Q97 26 0 28Q-98 27 -83 -38Z"/>
             <path fill="url(#ib-mask)" d="M-70 -34Q-73 -76 0 -60Q73 -76 70 -34Q75 13 0 14Q-75 13 -70 -34"/>
             ${mirror(`<g class="ib-blink"><ellipse cx="34" cy="-33" rx="17" ry="20" fill="white"/><g class="ib-pupil"><ellipse cx="33" cy="-31" rx="11" ry="15" fill="#0c1e53"/><circle cx="30" cy="-37" r="4.5" fill="white"/><circle cx="37" cy="-27" r="2" fill="#99e9ff"/></g></g><ellipse cx="53" cy="-12" rx="10" ry="4" fill="#ff85af"/>`)}
             <path fill="#12235d" d="M-10 -26Q0 -31 10 -26Q0 -9 -10 -26Z"/>
             <path fill="#1a1745" d="M-25 -9Q0 0 25 -9Q22 12 0 12T-25 -9"/>
             <path fill="#ff8195" d="M-14 8Q-2 -4 14 8Q0 15 -14 8"/>
             <path fill="#fff" d="M-23 -8 -15 1 -10 -5 M23 -8 15 1 10 -5"/>
            </g>
          </g>
        </g>
        <path class="ib-burst" fill="#fff8bb" d="M0 -100 13 -34 62 -78 30 -16 112 0 31 16 61 77 12 34 0 100 -13 34 -62 78 -30 16 -112 0 -31 -16 -61 -77 -12 -34Z"/>
      </svg>
    </div>
    <div id="ib-vitals"><span id="ib-round"></span><div id="ib-bars">${repeat(6,()=>'<span></span>')}</div><span id="ib-hp"></span></div>
    <div aria-live="polite" id="ib-mission"></div>`
  function meter(){
    node('round').textContent=hp?'第 '+(7-hp/500)+' 擊':'勝利'
    node('hp').textContent=hp+' / 3000'
    Array.from(node('bars').children).forEach((x,i)=>x.classList.toggle('gone',i>=hp/500))
  }
  function change(){
    if(!live||busy||!hp)return
    if(!deck.length)deck=shuffle(missions.filter(x=>x!==mission))
    mission=deck.pop()
    node('mission').textContent=mission
  }
  function impact(){
    const s=node('stage')
    hp=Math.max(0,hp-500);meter()
    s.classList.add('struck')
    tone(165);after(100,()=>tone(330))
    const damage=document.createElement('div')
    damage.className='ib-damage';damage.textContent='−500';s.appendChild(damage)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&s.animate){
      damage.animate([{transform:'translateY(25px) scale(.6)'},{transform:'translateY(-3px) scale(1.1)'},{transform:'translateY(-28px)',opacity:0}],{duration:740,fill:'forwards'})
      for(let i=0;i<24;i++){
        const p=document.createElement('i'),a=(i/24)*2*Math.PI,r=s.clientHeight*(.39+Math.random()*.42)
        p.className='ib-chip';p.style.background=['#faffff','#76fff9','#ffdf66'][i%3];s.appendChild(p)
        p.animate([{transform:'translate(0,0)'},{transform:'translate('+Math.cos(a)*r*1.7+'px,'+(Math.sin(a)*r+32)+'px) rotate(300deg)',opacity:0}],{duration:450+Math.random()*320,fill:'forwards'})
        after(800,()=>p.remove())
      }
    }
    after(780,()=>{
      damage.remove();s.classList.remove('struck');busy=false
      if(hp){node('change').disabled=false;btn('完成！攻擊',hit);change()}
      else{
        put('clock','');s.classList.add('won');node('mission').textContent='全班成功救回聖誕禮物！'
        celebrate(-1);[523,659,784,1047].forEach((n,i)=>after(i*120,()=>tone(n)))
        btn('再戰一次',start)
      }
    })
  }
  function hit(){
    if(!live||busy||!hp)return
    busy=true;node('change').disabled=true;btn('雪球出發！',()=>{})
    const s=node('stage')
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&s.animate){
      const ball=document.createElement('i');ball.className='ib-projectile';s.appendChild(ball)
      ball.animate([{left:'2%',bottom:'5%'},{left:'25%',bottom:'72%'},{left:'49%',bottom:'50%'}],{duration:310,easing:'ease-in',fill:'forwards'})
      after(310,()=>{ball.remove();impact()})
    }else impact()
    tone(622)
  }
  function stop(){
    live=false;busy=false;timers.forEach(clearTimeout);timers=[]
  }
  function start(){
    stop();live=true;if(!hp)hp=3000
    say(scene);put('clock','<button id="ib-change">換任務</button>');node('change').onclick=change
    meter();change();btn('完成！攻擊',hit)
  }
  return {start,hit,change,stop}
})()
