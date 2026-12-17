function begin(withMusic) {
  snowStar.mount('mascot','hello')
  document.body.classList.remove('opening')
  $('welcome').hidden=true
  muted=!withMusic
  put('sfx',muted?'音效關':'音效開')
  if(withMusic)xmasMusic.start()
  syncMusic()
}
function syncMusic(){
  const hold=(g===4||g===6)&&!document.body.classList.contains('inBooth')
  if(hold)xmasMusic.pause();else xmasMusic.resume()
  const text=xmasMusic.enabled?(hold?'♫ 暫停中':'♫ 音樂開'):'♫ 音樂關'
  for(const id of ['song','photoSong']){
    $(id).textContent=text
    $(id).setAttribute('aria-pressed',String(xmasMusic.enabled))
  }
}
function toggleSong(){
  if(xmasMusic.enabled)xmasMusic.stop()
  else {try{audio()}catch{};xmasMusic.start()}
  syncMusic()
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
if(!reduced)for(let i=0;i<45;i++){
 const e=document.createElement('i')
 e.style.cssText='left:'+Math.random()*100+'%;width:'+(Math.random()*4+2)+'px;animation-duration:'+(8+Math.random()*14)+'s;animation-delay:-'+Math.random()*20+'s'
 $('flakes').appendChild(e)
}
function celebrate(i){
 if(reduced)return
 let b=i<0?null:$('teams').children[i].getBoundingClientRect()
 for(let j=0;j<(b?12:65);j++){
  const e=document.createElement('i'),x=b?b.x+b.width/2:Math.random()*innerWidth,y=b?b.y:innerHeight*.7
  e.style.cssText='position:fixed;z-index:21;pointer-events:none;width:9px;height:12px;background:'+pick(['#f55058','#ffdf77','#6ff4d0','#fff'])+';top:'+y+'px;left:'+x+'px'
  document.body.appendChild(e)
  const dx=(Math.random()-.5)*(b?170:520)
  const a=e.animate([{transform:'translate(0,0)'},{transform:'translate('+dx/2+'px,-'+((b?75:innerHeight*.44)+Math.random()*150)+'px) rotate(270deg)'},{transform:'translate('+dx+'px,45px) rotate(540deg)',opacity:0}],{duration:950+rand(550),easing:'ease-out'})
  a.onfinish=()=>e.remove()
 }
}
const vid=$('v'),cv=$('mask'),ctx=cv.getContext('2d'),scene=$('scenery'),suit=new Image()
suit.src='santa.webp'
let stream=null,front=true,camId=0,pending=false,camTimer,anim=0,cx=.5,cy=.5,zoom=1.6
const inStudio=()=>!$('booth').hidden
function centre(){cx=cy=.5;zoom=1.6;$('scale').value=$('zoom').value=zoom}
for(const id of ['scale','zoom'])$(id).oninput=e=>{zoom=Number(e.target.value);$('scale').value=$('zoom').value=zoom}
let drag
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy];cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{
 if(!drag)return
 const factor=cv.clientHeight*.48*zoom
 cx=Math.max(.08,Math.min(.92,drag[2]+(front?1:-1)*(e.clientX-drag[0])/factor*vid.videoHeight/vid.videoWidth))
 cy=Math.max(.08,Math.min(.92,drag[3]-(e.clientY-drag[1])/factor))
}
cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=()=>drag=null
function messageCam(msg){$(inStudio()?'help':'note').textContent=msg}
function camTools(){
 let on=!!stream||pending
 put('cam',pending?'取消開鏡頭':stream?'關鏡頭':'開鏡頭')
 show('flip',!!stream);show('filter',on||g===8);show('selfStart',!on&&g===8)
 show('enlarge',!!stream);show('align',!!stream)
 show('live',on);show('santaShot',!!stream&&!pending)
 if(inStudio()){show('stillTools',!on);show('liveTools',on);$('shutter').disabled=pending||!stream}
 if(g===8&&!inStudio()&&on)say('Ho Ho Ho！');else if(g===8&&!inStudio()&&!on&&round===0)winterReady(8)
}
function closeCam(){
 camId++;clearTimeout(camTimer);cancelAnimationFrame(anim);pending=false
 if(stream)stream.getTracks().forEach(t=>t.stop())
 stream=null;vid.pause();vid.srcObject=null;ctx.clearRect(0,0,cv.width,cv.height);camTools()
 messageCam('');put('status','')
}
function switchLens(){front=!front;closeCam();toggleCamera()}
function toggleCamera(){
 if(stream||pending){closeCam();return}
 if(!inStudio()&&(g<0||g===9))enter(8)
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
  messageCam('請複製遊戲網址到 Safari 開啟，並允許相機。');return
 }
 centre()
 const id=++camId
 pending=true;camTools();messageCam('正在開啟相機，請按「允許」。')
 const fail=text=>{if(id===camId){closeCam();messageCam(text)}}
 camTimer=setTimeout(()=>fail('相機未有回應。請用 Safari 開啟，檢查網站相機權限，再按「開鏡頭」。'),18000)
 const request=video=>navigator.mediaDevices.getUserMedia({video,audio:false})
 request({facingMode:{ideal:front?'user':'environment'},width:{ideal:1280},height:{ideal:720}})
 .catch(err=>{if(id===camId&&['OverconstrainedError','NotFoundError','TypeError'].includes(err.name))return request(true);throw err})
 .then(async s=>{
  if(id!==camId){s.getTracks().forEach(t=>t.stop());return}
  stream=s;vid.muted=true;vid.playsInline=true;vid.srcObject=s
  s.getVideoTracks()[0].onended=()=>fail('鏡頭已停止，請再按「開鏡頭」。')
  await vid.play()
 }).catch(err=>fail(({
    NotAllowedError:'未獲相機權限。請在 Safari 網站設定將「相機」改為「允許」，然後重試。',
    NotFoundError:'找不到鏡頭，請改用有相機的裝置。',
    NotReadableError:'相機可能正被其他程式使用，請關閉後重試。'
  })[err.name]||'未能開啟相機。請在 Safari 重新載入遊戲並允許相機。'))
 function tick(){
  if(id!==camId)return
  const ready=vid.readyState>=2&&vid.videoWidth>0
  if(ready&&pending&&suit.naturalWidth&&scene.naturalWidth){
    pending=false;clearTimeout(camTimer);camTools()
    messageCam('請將臉移到中央，拖動畫面可微調位置。')
  }
  drawSanta(ready)
  anim=requestAnimationFrame(tick)
 }
 tick()
}
function drawSanta(ready){
 const w=cv.width,h=cv.height
 ctx.fillStyle='#163248';ctx.fillRect(0,0,w,h)
 if(scene.naturalWidth&&scene.complete)ctx.drawImage(scene,0,0,w,h)
 if(!suit.naturalWidth){ctx.textAlign='center';ctx.fillStyle='white';ctx.font='bold 46px sans-serif';ctx.fillText('聖誕老人準備中…',w/2,h*.52);return}
 const sh=h*.85,sw=sh*suit.naturalWidth/suit.naturalHeight,ox=(w-sw)/2,oy=h-sh
 const fx=ox+.472*sw,fy=oy+.375*sh,rx=.22*sw,ry=.19*sh
 ctx.save();ctx.beginPath();ctx.ellipse(fx,fy,rx,ry,0,0,Math.PI*2);ctx.clip()
 ctx.fillStyle='#2c4862';ctx.fillRect(0,0,w,h)
 if(ready){
   const vw=vid.videoWidth,vh=vid.videoHeight
   let scale=Math.max(rx*2/vw,ry*2/vh)*zoom
   const mx=Math.min(vw-rx/scale,Math.max(rx/scale,cx*vw)),my=Math.min(vh-ry/scale,Math.max(ry/scale,cy*vh))
   ctx.translate(fx,fy);ctx.scale(front?-1:1,1)
   ctx.drawImage(vid,-mx*scale,-my*scale,vw*scale,vh*scale)
 }else{ctx.font='bold 28px sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('等候相機…',fx,fy)}
 ctx.restore()
 ctx.drawImage(suit,ox,oy,sw,sh)
 twinkles(ctx,w,h)
}
const booth=(()=>{
 const panel=$('booth'),area=$('photoArea'),names=['aurora','workshop','candy'],titles=['極光雪村','聖誕小屋','糖果樂園']
 const tip=t=>$('help').textContent=t
 const hint='全螢幕時，點畫面返回，左右滑動換景。合照前請先取得入鏡同學同意。'
 let which=0,timer,fromGame=false
 function open(){
   if(g>=0&&g<9&&g!==8)enter(g);snowStar.stop()
   closeCam();panel.hidden=false;document.body.classList.add('inBooth')
   area.insertBefore($('live'),$('snap'));syncMusic();stop()
 }
 function stop(){
   clearInterval(timer);closeCam();show('countNum',false)
   $('snap').removeAttribute('src');$('download').removeAttribute('href');show('snap',false)
   show('previewTools',false);show('chooser',true);show('stillTools',true);show('liveTools',false)
   tip(hint);fromGame=false
 }
 function exit(){
   if(panel.classList.contains('projecting'))unproject()
   stop();panel.hidden=true;$('field').prepend($('live'));document.body.classList.remove('inBooth');syncMusic();if(g<0)snowStar.mount('mascot','hello');if(g===2||g===4)enter(g)
 }
 function choose(n){
   which=(n+3)%3;scene.src=names[which]+'.jpg';scene.alt='Merry Christmas · '+titles[which]
   $('wall').href=scene.src;$('wall').download='Merry-Christmas-'+names[which]+'.jpg'
   Array.from($('chooser').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(which===i)))
 }
 function project(){
   panel.classList.add('projecting')
   try{const p=panel.requestFullscreen?.()||(!panel.requestFullscreen&&panel.webkitRequestFullscreen?.());if(p)p.catch?.(()=>{})}catch{}
 }
 function unproject(){
   panel.classList.remove('projecting')
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
 }
 let fromX=0
 panel.addEventListener('pointerdown',e=>{fromX=e.clientX})
 panel.addEventListener('pointerup',e=>{
   if(!panel.classList.contains('projecting'))return
   if(Math.abs(e.clientX-fromX)>45)choose(which+(e.clientX<fromX?1:-1))
   else unproject()
 })
 document.addEventListener('keydown',e=>{
   if(panel.hidden)return
   if(e.key==='Escape'){panel.classList.contains('projecting')?unproject():exit()}
   if(!$('chooser').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))choose(which+(e.key==='ArrowLeft'?-1:1))
 })
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)panel.classList.remove('projecting')})
 function preview(url){
   stop();show('previewTools',true);show('stillTools',false);show('chooser',false)
   $('snap').src=url;show('snap',true)
   $('download').href=url;$('download').download='Christmas-'+Date.now()+'.jpg'
   tip('相片只在這部裝置預覽。按「儲存相片」下載，或在 iPad 長按相片加入相簿。')
 }
 function take(){
   if(!stream||pending||!scene.complete||!scene.naturalWidth)return
   show('chooser',false);$('shutter').disabled=true
   let left=3;put('countNum',left);show('countNum',true);tone()
   timer=setInterval(()=>{
     if(!stream||pending){stop();return}
     if(--left){tone();put('countNum',left)}
     else{tone(1046);preview(cv.toDataURL('image/jpeg',.94))}
   },1000)
 }
 function santa(){
   if(!stream||pending)return
   const url=cv.toDataURL('image/jpeg',.94)
   open();preview(url);fromGame=true
 }
 return {open,exit,project,choose,stop,live:toggleCamera,take,santa,
   flip(){clearInterval(timer);show('countNum',false);show('chooser',true);switchLens()},
   retake(){if(fromGame){exit();toggleCamera()}else{stop();toggleCamera()}}}
})()
window.addEventListener('pagehide',()=>{if(inStudio())booth.exit();closeCam();clear()})
if(location.hash==='#photos'){begin(false);booth.open()}
