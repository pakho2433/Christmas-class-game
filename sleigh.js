// Christmas sleigh race. Voice samples are read from a local analyser only.
window.sleighRide=(()=>{
  let run=0, raf=0, track, input, meter, samples, session, stage, startTime, lastTime, distance, tapAt
  const css=`<style>
    #prompt:has(#rideScene){display:block;width:100%;padding:3px;min-height:0}
    #rideScene{position:relative;isolation:isolate;font-size:clamp(17px,2.1vw,27px);font-weight:800;line-height:1.25;text-shadow:none}
    #rideScene .rideSky{position:relative;height:clamp(140px,24vh,285px);width:100%;overflow:hidden;border:2px solid #a4eafa;border-radius:20px;background:#103b70;box-shadow:0 5px 0 #061523}
    #rideScene canvas{width:100%;height:100%;position:absolute;inset:0}
    #rideScene .readout{position:absolute;display:flex;justify-content:space-between;gap:8px;top:8px;left:10px;right:10px;pointer-events:none}
    #rideScene .readout b{padding:4px 11px;background:#072343d9;color:#fff7cd;border-radius:16px;font-size:.85em;font-variant-numeric:tabular-nums}
    #rideScene .meter{position:relative;margin:13px auto 5px;height:13px;width:min(570px,96%);border-radius:12px;background:linear-gradient(to right,#6bbdfb 0 30%,#38e8a1 30% 70%,#fb6a7c 70% 100%);box-shadow:0 2px #021933}
    #rideNeedle{position:absolute;top:50%;transform:translate(-50%,-50%);width:20px;height:20px;background:#113361;border-radius:50%;border:4px solid white;left:2%}
    #rideMessage{margin:8px auto 5px;color:#fff5d4}
    #rideAction{background:#ffc95b;color:#233456;padding:6px 18px;font-size:clamp(16px,2vw,23px);min-height:44px;box-shadow:0 4px #c77738;margin:2px 0 5px;touch-action:manipulation}
    #rideAction.bounce{box-shadow:0 0 0 4px #f3fbed,0 5px #ec9656;background:#83ffda}
  </style>`
  function micOff(){
    if(track)track.getTracks().forEach(t=>t.stop())
    if(input)input.disconnect()
    track=input=meter=samples=null
  }
  function stop(){run++;cancelAnimationFrame(raf);micOff();session='off'}
  function finish(interrupted){
    const success=distance>=100
    stop()
    $('rideAction').hidden=true;$('rideMeter').hidden=true
    $('rideMessage').textContent=interrupted?'已暫停這一輪，準備好可重新出發。':success?'成功把禮物送到聖誕村！':'全隊合力前進了 '+Math.floor(distance)+' 米！'
    if(!interrupted){tone(success?1047:784);if(success)celebrate(-1)}
    btn(interrupted?'重新出發':'下一隊出發',start)
  }
  function begin(mode){
    if(mode==='tap')micOff()
    session=mode;startTime=0;distance=0;tapAt=-1e5
    $('rideMeter').hidden=mode!=='voice'
    $('rideAction').textContent=mode==='tap'?'跟拍子按一下！':'改玩節奏接力'
    $('rideMessage').textContent=mode==='voice'?'輕聲說「Ho Ho Ho」，保持在綠色區。':'全隊一起拍手，代表跟着按！'
  }
  function start(){
    stop();const id=run
    session='request';distance=0;startTime=0;lastTime=performance.now();tapAt=-1e5
    put('clock','')
    say(css+`<div id="rideScene"><div class="rideSky"><canvas id="rideCanvas" aria-label="聖誕老人的雪橇往聖誕村前進"></canvas><div class="readout"><b id="rideDist">0 / 100 米</b><b id="rideTime">15 秒</b></div></div><div class="meter" id="rideMeter" hidden><i id="rideNeedle"></i></div><div id="rideMessage">請允許咪高峰，或改玩節奏接力。</div><button id="rideAction">改玩節奏接力</button></div>`)
    btn('停止',()=>finish(true))
    $('rideAction').onclick=()=>{
      if(session!=='tap'){begin('tap');return}
      const now=performance.now()
      if(now-tapAt<320)return
      tapAt=now;tone(659)
    }
    stage=$('rideCanvas').getContext('2d')
    raf=requestAnimationFrame(frame)
    try{
      audio()
      navigator.mediaDevices.getUserMedia({audio:true,video:false}).then(s=>{
        if(id!==run||session!=='request'){s.getTracks().forEach(t=>t.stop());return}
        track=s;meter=ac.createAnalyser();meter.fftSize=2048;samples=new Float32Array(meter.fftSize)
        input=ac.createMediaStreamSource(s);input.connect(meter)
        s.getAudioTracks()[0].onended=()=>{if(id===run&&session==='voice')begin('tap')}
        begin('voice')
      }).catch(()=>{if(id===run&&session==='request')begin('tap')})
    }catch{begin('tap')}
  }
  let volume=0
  function frame(now){
    if(session==='off')return
    const dt=Math.max(0,Math.min(.1,(now-lastTime)/1000));lastTime=now
    let move=false
    if(session!=='request'){
      if(!startTime){startTime=now;volume=0}
      const t=now-startTime
      if(session==='tap'){
        move=now-tapAt<700
        $('rideAction').classList.toggle('bounce',t%600<220)
      }else{
        meter.getFloatTimeDomainData(samples)
        let sum=0
        for(let x of samples)sum+=x*x
        const rms=Math.sqrt(sum/samples.length)
        volume=volume*.72+rms*.28
        const p=30+40*Math.log(Math.max(.00001,volume)/.012)/Math.log(.17/.012)
        $('rideNeedle').style.left=Math.min(99,Math.max(1,p))+'%'
        move=p>=30&&p<=70
        $('rideMessage').textContent=move?'音量剛剛好，繼續前進！':p>70?'太大聲了，請輕聲一點。':'輕聲說「Ho Ho Ho」，保持在綠色區。'
      }
      if(move)distance=Math.min(100,distance+dt*9)
      $('rideDist').textContent=Math.floor(distance)+' / 100 米'
      $('rideTime').textContent=Math.max(0,Math.ceil(15-t/1000))+' 秒'
    }
    paint(now/1000,move)
    if(startTime&&(now-startTime>=15000||distance>=100)){finish(false);return}
    raf=requestAnimationFrame(frame)
  }
  const snow=Array.from({length:62},()=>[Math.random(),Math.random(),1+Math.random()*2])
  function paint(t,move){
    const c=stage,cv=c.canvas,W=cv.clientWidth,H=cv.clientHeight
    if(!W||!H)return
    const dpr=Math.min(devicePixelRatio||1,2)
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    const k=H*dpr/240,w=W*240/H
    c.setTransform(k,0,0,k,0,0)
    const fill=(col,x,y,a,b)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
    const dot=(col,x,y,r,ry=r)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);c.fill()}
    const path=(col,d)=>{c.fillStyle=col;c.fill(new Path2D(d))}
    const pen=(col,n,d)=>{c.strokeStyle=col;c.lineWidth=n;c.lineCap='round';c.stroke(new Path2D(d))}
    let sky=c.createLinearGradient(0,0,0,190)
    sky.addColorStop(0,'#101d5f');sky.addColorStop(.45,'#2153a1');sky.addColorStop(.78,'#5dd6d6');sky.addColorStop(1,'#f2bad9');fill(sky,0,0,w,240)
    const moon=w*.68
    dot('#fff6ca22',moon,61,46);dot('#fff6ca33',moon,61,34);dot('#fff7da',moon,61,25)
    for(let i=0;i<30;i++){
      const x=(i*137)%w,y=(i*37)%95,s=2+1.6*Math.sin(i+t*3)
      fill('#fffcee',x-s,y-.55,2*s,1.1);fill('#fffcee',x-.55,y-s,1.1,2*s)
    }
    for(let x=-distance*1.6%191-191;x<w;x+=191){
      c.save();c.translate(x,0)
      path('#718bd3','M-20 179L58 94L80 113L124 63L228 173Z')
      path('#d2efff','M86 108L124 63L171 112L129 93L120 108L112 94Z')
      path('#a4bceb','M124 63L228 173L140 173L129 93L171 112Z');c.restore()
    }
    for(let x=-distance*4%225-225;x<w;x+=225){
      c.save();c.translate(x,0)
      for(let i=0;i<3;i++){
        c.save();c.translate(i*71,(i%2)*13)
        fill(i===1?'#7f4081':'#b5415f',6,139,59,44);fill('#995577',43,115,10,32)
        path('#593259','M-1 142L34 111L72 142Z');pen('#fff7f0',7,'M0 140L34 111L71 140')
        for(let j=0;j<3;j++){fill('#ffcb60',14+j*17,147,10,16);fill('#fff6ac',15+j*17,148,7,11)}
        dot('#fbe3c7a6',48+Math.sin(t*2+i)*5,105-6*Math.sin(t+i),5)
        c.restore()
      }
      c.restore()
    }
    fill('#ceeafd',0,174,w,66)
    for(let x=-distance*9%158-100;x<w+30;x+=158){
      c.save();c.translate(x,183);c.scale(.78,.78)
      fill('#7c4742',-5,-20,10,20)
      for(let j=0;j<3;j++){
        c.save();c.translate(0,-10-j*25);c.scale(1-j*.17,1)
        path('#0b6869','M-44 0L0 -63L44 0Q0 20 -44 0');path('#f0faff','M-36 -10L0 -66L36 -10L13 -19L6 -9L-8 -17L-20 -9Z');c.restore()
      }
      dot('#ffe98d',0,-125,5);c.restore()
    }
    fill('#fffefa',0,187,w,53)
    for(let x=-distance*23%95;x<w;x+=95)fill('#b8e9ff',x,225,47,4)
    const sx=w*.16+(w*.60-81)*distance/100
    const tx=sx+91+(100-distance)*17
    if(tx<w+40){
      c.save();c.translate(tx,65)
      fill('#ba3040',-3,0,6,147);dot('#ffdb58',0,0,7)
      for(let j=0;j<3;j++)for(let i=0;i<5;i++)fill((i+j)%2?'#223757':'#fff',3+i*11,3+11*j,11,11)
      c.restore()
    }
    c.save();c.translate(sx,206)
    dot('#77b9e3',22,4,93,7)
    c.translate(0,move?Math.sin(t*14)*2:0)
    pen('#a0502c',6,'M-33 -22L-33 0M51 -23V0')
    pen('#e98b29',7,'M-60 0L81 0Q101 0 98 -20Q94 -31 84 -25')
    pen('#ffe478',3,'M-59 -2H81Q101 -2 96 -21')
    fill('#23985a',-57,-64,46,42);fill('#ffd572',-40,-64,8,40);fill('#39bd79',-61,-71,53,12)
    pen('#ffc350',5,'M-37 -70Q-66 -88 -44 -88Q-33 -87 -37 -70Q-27 -95 -17 -83Q-14 -72 -37 -70')
    c.save();c.translate(20,-48+Math.sin(t*4)*2)
    dot('#bb172f',0,0,32,37)
    c.save();c.translate(19,-15);c.rotate(.4+.35*Math.sin(t*7))
    pen('#e63d43',17,'M0 0L6 -33');dot('#24b297',6,-36,11,13);dot('#147b73',-3,-33,6);pen('#fff',8,'M-2 -23L14 -21');c.restore()
    c.save();c.translate(-4,-42);c.rotate(.045*Math.sin(t*4))
    dot('#fff7e4',0,0,33,36);dot('#ffc192',4,-4,27,22)
    const eye=t%3<.12?1:5
    dot('#291838',1,-7,3.2,eye);dot('#291838',21,-7,3.2,eye)
    dot('#f79788',-7,1,5);dot('#c83f4d',11,12,7,6)
    dot('white',0,7,13,6);dot('white',21,7,12,6);dot('#fa8767',11,2,8,6)
    path('#ed3039','M-31 -20Q-39 -50 -56 -39Q-24 -88 29 -21Z')
    pen('#fff3df',13,'M-29 -17Q0 -28 31 -18');dot('#fff3df',-55,-36+Math.sin(t*6)*3,10)
    c.restore();c.restore()
    path('#ca2337','M-67 -48Q-63 -15 -42 -11H55Q75 -11 84 -48Q42 -29 -67 -48Z')
    pen('#ffce5e',6,'M-67 -48Q42 -29 84 -48')
    path('#ffed98','M17 -36L21 -29L30 -28L24 -22L26 -15L17 -19L9 -15L11 -23L5 -28L14 -29Z')
    c.restore()
    for(const [a,b,r] of snow)dot('#fffefacf',((a*w-t*7*r-distance*2)%w+w)%w,(b*240+t*r*14)%240,r*.75)
  }
  return {start,stop}
})()
