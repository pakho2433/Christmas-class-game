const actionList=[['原地踏步','march','#5bf788'],['立即定格','freeze','#ff5b5b'],['高舉雙手','up','#5fccff'],['雙手平舉','wide','#ffd250'],['扮小鳥拍翼','flap','#cd93ff'],['自由跳舞','dance','#ff76c4'],['拍手兩次','clap','#ffac53']]
const stamp=text=>'<strong class="moveText">'+text+'</strong>'
let moveDeck=[]
function copyDeer(){
  if(!moveDeck.length)moveDeck=shuffle(deerShow.poses)
  const pose=moveDeck.pop()
  put('rule',rules[0])
  say('<div class="deerWrap">'+deerShow.art(pose)+'</div>'+stamp(pose))
  count(6,()=>{
    document.querySelector('.deerWrap svg')?.pauseAnimations?.()
    tone(523);put('rule','保持姿勢！');document.querySelector('.moveText').textContent='定格！'
    count(3,()=>{put('rule',rules[0]);celebrate(-1);say('<div class="deerWrap">'+deerShow.art('')+'</div>'+stamp('完成！'))})
  })
}
function buildSnowScene(disco){
 const rays=['#69e2ff','#ff79dc','#ffe87a','#80f8ee'].map((c,i)=>'<i class="beam" style="--lit:'+c+';left:'+(12+i*25)+'%;animation-delay:-'+i*.53+'s"></i>').join('')
 return '<div class="snowScene '+(disco?'disco':'signal')+'">'+rays+'<i class="plinth"></i><div id="starSlot"></div>'+(!disco?'<div id="signalDot"></div><div id="stepIndex"></div>':'<span class="songNotes">♫</span><span class="songNotes n2">♪</span>')+'</div>'
}
function showScene(disco,label){
 say(buildSnowScene(disco)+stamp(label));snowStar.mount('starSlot',disco?'dance':'hello')
}
function winterReady(i){
 if(i===0)say('<div class="deerWrap">'+deerShow.art('')+'</div>'+stamp('跟我一起做！'))
 else if(i===1||i===3)say(snowCards.preview(i)+stamp(i===1?'準備好記住圖案嗎？':'哪一張與眾不同？'))
 else if(i===2||i===4)showScene(i===4,i===4?'跟着節拍起舞！':'望住雪人，準備！')
 else if(i===8)say('<div class="santaWindow">'+art(8)+'</div>')
 else say('<div class="marqueeArt">'+art(i)+'</div>'+stamp(i===6?'一起推動雪橇！':'一起擊退冰雪大魔王！'))
}
function reaction(){
 showScene(false,'')
 const order=[...shuffle(actionList),...shuffle(actionList),pick(actionList)]
 for(let k=1;k<order.length;k++)if(order[k]===order[k-1])order[k]=pick(actionList.filter(item=>item!==order[k-1]))
 let j=0
 const next=()=>{
   const [label,action,color]=order[j]
   snowStar.set(action)
   const scene=$('starSlot').parentElement
   scene.style.setProperty('--lantern',color)
   const word=$('prompt').querySelector('.moveText')
   word.textContent=label;word.style.color=color
   if(!reduced)word.animate([{transform:'scale(.82)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],300)
   put('stepIndex',++j+' / 15');tone(330+32*j)
   job=setTimeout(j===order.length?()=>{snowStar.set('hello');word.textContent='完成挑戰！';celebrate(-1);btn('再玩一次',play)}:next,3100-95*j)
 }
 next();btn('停止',()=>enter(2))
}
function danceParty(){
  showScene(true,'跟着雪人跳舞！')
  btn('停止',()=>enter(4))
  // Clockwise pair of sweeps, then pause at an unpredictable beat.
  let j=0
  const melody=[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0,698,698,698,698,698,659,659,659,659,587,587,659,587,0,784,0]
  const beat=()=>{if(j%2===0)tone(j%8?392:262);let key=melody[j++%melody.length];if(key)tone(key)}
  beat();music=setInterval(beat,244)
  job=setTimeout(()=>{
    clearInterval(music);snowStar.set('freeze')
    const wave=$('starSlot').parentElement;wave.classList.add('iced')
    $('prompt').querySelector('.moveText').textContent='定格！'+pick(poses.slice(0,12))
    count(5,()=>{snowStar.set('hello');$('prompt').querySelector('.moveText').textContent='放鬆一下！';btn('再跳一輪',play)})
  },4800+rand(6000))
}
function lights(){
 const lamps=Array.from({length:23},(_,i)=>'<i style="--x:'+(i*100/22)+'%;--y:'+Math.abs(Math.sin(i*Math.PI/11))*66+'%;--c:'+['#f77a81','#ffde77','#97f9fb','#ffbd73','#aaffa8'][i%5]+';--d:-'+(i%6)*.48+'s"></i>').join('')
 return '<div class="lamps" aria-hidden="true"><svg viewBox="0 0 1000 60" preserveAspectRatio="none"><path fill="none" stroke="#14323f" stroke-width="4" d="M0 0 Q250 78 500 0 Q750 78 1000 0"/></svg>'+lamps+'</div>'
}
document.querySelector('.cover').insertAdjacentHTML('afterbegin',lights())
document.querySelector('#stage').insertAdjacentHTML('afterbegin',lights())
for(let [i,t] of [...document.querySelectorAll('.tile')].entries()){
 t.style.setProperty('--lag',i*-.79+'s')
 t.style.setProperty('--delay',i*.035+'s')
}
if(document.body.classList.contains('opening'))snowStar.mount('greeter','hello')
function podium(){
  const order=[0,1,2,3].sort((a,b)=>score[b]-score[a])
  const winners=order.filter(i=>score[i]===score[order[0]])
  const title=winners.length===4?'四隊同分，一起慶祝！':winners.map(i=>names[i]+'隊').join('、')+(winners.length>1?' 並列冠軍！':' 勝出！')
  return '<div class="winnerText">'+title+'</div><div id="podium">'+[1,0,2,3].map((j,k)=>{
   const i=order[j],rank=score.filter(s=>s>score[i]).length
   return '<div class="tower '+(!rank?'win':'')+'" style="--ht:'+(71-11*rank)+'%;--delay:'+(.14*(3-rank))+'s;--yaw:'+(k<2?9:-9)+'deg;--accent:'+['#d93247','#237ecb','#098465','#9a41be'][i]+'"><span>'+names[i]+'</span><b>'+score[i]+'</b></div>'
  }).join('')+'</div>'
}
function twinkles(c,w,h){
 if(reduced)return
 c.save()
 const t=performance.now()/1000
 for(let i=0;i<28;i++){
  const side=i%2?1:-1
  const phase=i*7.43+t
  const x=w*(.5+side*(.19+.22*(.5+.5*Math.sin(i*9.2))+.021*Math.cos(phase)))
  const y=h*(.24+.69*((i*.382+t*.064)%1))
  const size=2+10*Math.pow(Math.max(0,Math.sin(phase*2)),4)
  c.beginPath()
  for(let n=0;n<8;n++){const r=n%2?size*.25:size;c.lineTo(x+Math.cos(n*Math.PI/4)*r,y+Math.sin(n*Math.PI/4)*r)}
  c.closePath();c.globalAlpha=.4+size/23;c.fillStyle=i%3?'#fffce3':'#ffda67';c.fill()
 }
 c.restore()
}
