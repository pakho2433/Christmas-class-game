const $=id=>document.getElementById(id),show=(id,on)=>$(id).hidden=!on,put=(id,s)=>$(id).innerHTML=s,say=s=>put('prompt',s),rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const games=['🦌 人體模仿王','🧠 超強記憶王','🚦 彩色反應燈','🔎 圖案小偵探','🪩 聖誕定格舞','🎁 神秘禮物盒','🛷 音量雪橇賽','👾 冰雪大魔王','🎅 變身聖誕老人'],mins=[5,6,5,5,6,6,6,7,10],rules=['跟着麋鹿做動作，倒數完畢後定格 3 秒。','記住圖案，畫面消失後用手指表示數量。','原地跟指令做動作，速度會愈來愈快。','找出唯一不同的圖案，說出第幾行、第幾格。','音樂響起就原地跳舞，音樂停就擺出指定造型。','每隊輪流選一份禮物，分數自動更新。每次換人選。','每隊輪流輕聲說 Ho Ho Ho，保持綠色音量。請勿喊叫。','全班合作完成任務，老師確認後扣除魔王 500 點生命。','將臉對準聖誕老人的面框，其他同學跟着模仿表情！'],names=['🦌 麋鹿','⛄ 雪人','🎄 松樹','⭐ 星星']
let g=-1,score=[0,0,0,0],start=0,job,music,ac,muted=false,hp=3000,turn=0,mic,boxes,round=0,seq=0
const poses='雙手扮鹿角|變成一棵聖誕樹|雪人慢慢融化|雙手抱大禮物|扮企鵝踏步|扮聖誕老人摸鬍鬚|雙手砌心心|機械人揮手|扮打開驚喜禮物|扮拉雪橇|像星星般張開手|扮小貓洗面|兩人隔空照鏡|兩人合砌大心形|全隊扮聖誕火車|六人扮聖誕樹|扮冰封超人|扮馴鹿打噴嚏|小精靈包禮物|扮雪花飄下來'.split('|')

function art(i){return '<i class="art" style="background-position:'+((i%3)*50)+'% '+(Math.floor(i/3)*50)+'%" aria-hidden="true"></i>'}
put('grid',games.map((x,i)=>'<button class="tile" onclick="enter('+i+')">'+art(i)+'<span><small>第 '+(i+1)+' 關　·　'+mins[i]+' 分鐘</small><strong>'+x.split(' ')[1]+'</strong><em>'+['全班模仿','限時觀察','聽令行動','找不同','音樂挑戰','輪流抽獎','聲音挑戰','全班合作','鏡頭變身'][i]+'　›</em></span></button>').join(''))
function scores(){put('teams',names.map((x,i)=>'<div class="team">'+x+'<div><button aria-label="'+x+'減分" onclick="add('+i+',-10)">−</button><strong>'+score[i]+'</strong><button aria-label="'+x+'加分" onclick="add('+i+',10)">＋</button></div></div>').join(''))}
function add(i,n){score[i]+=n;scores();if(n>0)celebrate(i);if(g===9)rank()}
scores()
setInterval(()=>{if(start){let t=Math.max(0,3600-Math.floor((Date.now()-start)/1000));put('timer',t?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'時間到！')}},500)
function audio(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}
function sound(el){muted=!muted;el.textContent=muted?'♫ 音效關':'♫ 音效開';if(!muted)tone()}
function tone(f=784){if(muted)return;try{audio();let o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;o.connect(a);a.connect(ac.destination);a.gain.setValueAtTime(.09,ac.currentTime);a.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.23);o.start();o.stop(ac.currentTime+.25)}catch{}}
function btn(label,fn){show('go',!!label);put('go',label);$('go').onclick=fn}
function clear(){snowStar.stop();sleighRide.stop();snowCards.stop();iceBoss.stop();presents.stop();seq++;clearInterval(job);clearInterval(music);if(mic)mic.getTracks().forEach(t=>t.stop());mic=null;put('clock','')}
function count(n,end){
 clearInterval(job);const total=n
 const drawTime=()=>put('clock','<span class="timeDisk" style="--remain:'+n/total*360+'deg">'+n+'</span>')
 drawTime();job=setInterval(()=>{n--;drawTime();if(!n){clearInterval(job);put('clock','');tone();end()}},1000)}
function home(){clear();closeCam();g=-1;syncMusic();snowStar.mount('mascot','hello');show('santaShot',false);show('lobby',true);show('stage',false);put('note','')}
function resetAll(){if(confirm('清除分數並重新計時？')){home();start=0;score.fill(0);scores();put('timer','60:00');hp=3000;presents.reset()}}
function awards(){home();snowStar.stop();celebrate(-1);g=9;$("stage").dataset.level=9;show('stage',true);show('lobby',false);show('filter',false);show('next',false);$('stage').className='';put('title','🏆 聖誕頒獎禮');put('rule','多謝大家一起完成挑戰！');rank();btn('返回大堂',home);tone(988)}
function rank(){say(podium())}
function enter(i){clear();if(!start)start=Date.now();g=i;syncMusic();show('santaShot',g===8&&!!stream);round=0;put('note','');show('stage',true);show('lobby',false);show('next',true);show('filter',g===8||!!stream);$('stage').className=g===8?'santa':'';put('title','<span class=badge>第 '+(i+1)+' 關</span> '+games[g].split(' ')[1]);put('rule',rules[g]);put('next',g===8?'頒獎 ›':'下一關 ›');$('next').onclick=()=>g===8?awards():enter(g+1); $('stage').dataset.level=g
 btn('開始挑戰',play)
 if(g===5)presents.start()
 else if(g===8){btn('抽表情任務',play);camTools()}
 else winterReady(g)
 window.scrollTo(0,0)
}
function play(){
 clear();round++;tone();btn('下一題',play)
 switch(g){
  case 0:copyDeer();break
  case 1:case 3:snowCards.start(g);break
  case 2:reaction();break
  case 4:danceParty();break
  case 5:presents.start();break
  case 6:sleighRide.start();break
  case 7:iceBoss.start();break
  case 8:
    say('<div class="santaMove"><small>第 '+round+' 位</small><br>'+pick(['扮拆到最愛的禮物','扮聖誕老人大笑','扮馴鹿打噴嚏','扮偷偷派禮物','扮遇到大風雪','講一句聖誕祝福','扮睡着了','扮看見飛天麋鹿'])+'</div>')
    btn('抽表情任務',play);break
 }
}
