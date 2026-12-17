const $=id=>document.getElementById(id),show=(id,on)=>$(id).hidden=!on,put=(id,s)=>$(id).innerHTML=s,say=s=>put('prompt',s),rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const games=['🦌 人體模仿王','🧠 超強記憶王','🚦 彩色反應燈','🔎 圖案小偵探','🪩 聖誕定格舞','🎁 神秘禮物盒','🛷 音量雪橇賽','👾 冰雪大魔王','🎅 變身聖誕老人'],mins=[5,6,5,5,6,6,6,7,10],rules=['全班一起模仿，倒數後保持姿勢 3 秒。','記住圖案，畫面消失後用手指表示數量。','原地跟指令做動作，速度會愈來愈快。','找出唯一不同的圖案，說出第幾行、第幾格。','音樂響起就原地跳舞，音樂停就擺出指定造型。','每隊輪流選一份禮物，分數自動更新。每次換人選。','每隊輪流輕聲說 Ho Ho Ho，保持綠色音量。請勿喊叫。','全班合作完成任務，老師確認後扣除魔王 500 點生命。','請開鏡頭，逐位站在畫面中央，露出額頭和下巴。全班跟着模仿！'],names=['🦌 麋鹿','⛄ 雪人','🎄 松樹','⭐ 星星']
let g=-1,score=[0,0,0,0],start=0,job,music,ac,muted=false,hp=3000,turn=0,mic,boxes,round=0,seq=0
const poses='雙手扮鹿角|變成一棵聖誕樹|雪人慢慢融化|雙手抱大禮物|扮企鵝踏步|扮聖誕老人摸鬍鬚|雙手砌心心|機械人揮手|扮打開驚喜禮物|扮拉雪橇|像星星般張開手|扮小貓洗面|兩人隔空照鏡|兩人合砌大心形|全隊扮聖誕火車|六人扮聖誕樹|扮冰封超人|扮馴鹿打噴嚏|小精靈包禮物|扮雪花飄下來'.split('|')
const icons=Array.from('🎄🎁🍪⭐🔔🧸🎅🦌⛄🧦🍎🎀')
put('grid',games.map((x,i)=>'<button class="tile" onclick="enter('+i+')"><i>'+x.split(' ')[0]+'</i><span><small>0'+(i+1)+'　/　'+mins[i]+' 分鐘</small><strong>'+x.split(' ')[1]+'</strong></span></button>').join(''))
function scores(){put('teams',names.map((x,i)=>'<div class="team">'+x+'<div><button aria-label="'+x+'減分" onclick="add('+i+',-10)">−</button><strong>'+score[i]+'</strong><button aria-label="'+x+'加分" onclick="add('+i+',10)">＋</button></div></div>').join(''))}
function add(i,n){score[i]+=n;scores();if(g===9)rank()}
scores()
setInterval(()=>{if(start){let t=Math.max(0,3600-Math.floor((Date.now()-start)/1000));put('timer',t?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'時間到！')}},500)
function audio(){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}
function sound(el){muted=!muted;el.textContent=muted?'♫ 音效關':'♫ 音效開';if(!muted)tone()}
function tone(f=784){if(muted)return;try{audio();let o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f;o.connect(a);a.connect(ac.destination);a.gain.setValueAtTime(.09,ac.currentTime);a.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.23);o.start();o.stop(ac.currentTime+.25)}catch{}}
function btn(label,fn){show('go',!!label);put('go',label);$('go').onclick=fn}
function clear(){seq++;clearInterval(job);clearInterval(music);if(mic)mic.getTracks().forEach(t=>t.stop());mic=null;put('clock','')}
function count(n,end){clearInterval(job);put('clock',n);job=setInterval(()=>{put('clock',--n);if(!n){clearInterval(job);put('clock','');tone();end()}},1000)}
function home(){clear();closeCam();g=-1;show('lobby',true);show('stage',false);put('note','')}
function resetAll(){if(confirm('清除分數並重新計時？')){home();start=0;score.fill(0);scores();put('timer','60:00');hp=3000;boxes=null;turn=0}}
function awards(){home();g=9;show('stage',true);show('lobby',false);show('filter',false);show('next',false);$('stage').className='';put('title','🏆 聖誕頒獎禮');put('rule','多謝大家一起完成挑戰！');rank();btn('返回大堂',home);tone(988)}
function rank(){say('🎉 '+names.filter((x,i)=>score[i]===Math.max(...score)).join('、')+'隊勝出！<br><small>'+[0,1,2,3].sort((i,j)=>score[j]-score[i]).map(i=>names[i]+' '+score[i]+' 分').join('　')+'</small>')}
function enter(i){clear();if(!start)start=Date.now();g=i;round=0;put('note','');show('stage',true);show('lobby',false);show('next',true);show('filter',g===8);$('stage').className=g===8?'santa':'';put('title',games[g]);put('rule',rules[g]);put('next',g===8?'頒獎 ›':'下一關 ›');$('next').onclick=()=>g===8?awards():enter(g+1);say(games[g].split(' ')[0]+'<br>準備好了嗎？');btn('開始挑戰',play);if(g===5)gift();if(g===8){say('Ho Ho Ho！');btn('抽表情任務',play);updateMode()}window.scrollTo(0,0)}
function board(a,k=-1){return '<div class="board">'+a.map((v,i)=>i===k?'<mark>'+v+'</mark>':'<span>'+v+'</span>').join('')+'</div>'}
function play(){clear();round++;tone();btn('下一題',play)
if(g===0){say(pick(poses));count(6,()=>{put('rule','保持姿勢！');count(3,()=>{put('rule',rules[0]);say('👏 完成！')})});put('rule',rules[0])}
if(g===1){let a=shuffle(icons),n=1+rand(6),arr=shuffle([...Array(n).fill(a[0]),...Array.from({length:16-n},()=>pick(a.slice(1,7)))]);say(board(arr));let ask=()=>{clearInterval(job);put('clock','');say(a[0]+' 有多少個？');btn('揭曉答案',()=>{say('<b>'+n+' 個</b>'+board(arr));btn('下一題',play)})};btn('開始提問',ask);count(12,ask)}
if(g===2){let j=0,last;function light(){let x;do{x=pick(['🟢 原地踏步','🔴 定格','🔵 雙手舉高','🟡 雙手叉腰','🟣 扮動物','🌈 自由跳舞','💫 拍手兩次'])}while(x===last);last=x;say(x);tone(420+j*24);job=setTimeout(++j===15?()=>{say('👏 挑戰完成');btn('再玩一次',play)}:light,3000-110*j)}light();btn('停止',()=>{clear();say('休息一下');btn('重新開始',play)})}
if(g===3){let [a,b]=shuffle(Array.from(pick(['🌝🌞','🎄🌲','🐧🐦','🍊🍑','🧡💛','🐵🙈','😄😁','🕑🕒','🍏🍎','🔔🔕','🎅🤶','🌟⭐']))),k=rand(16),arr=Array(16).fill(a);arr[k]=b;say(board(arr));let reveal=()=>{clear();say(board(arr,k));put('clock','第 '+(1+(k>>2))+' 行，第 '+(1+k%4)+' 格');btn('下一題',play)};count(15,reveal);btn('揭曉答案',reveal)}
if(g===4){say('🎶 原地跳舞！');let j=0;music=setInterval(()=>tone([659,659,659,523,587,659,784,523,880,784,659,587][j++%12]),245);job=setTimeout(()=>{clearInterval(music);say('🧊 定格！<br>'+pick(poses.slice(0,12)));count(5,()=>{say('👏 放鬆一下');btn('再跳一輪',play)})},4500+rand(6500));btn('停止',()=>{clear();say('休息一下');btn('再跳一輪',play)})}
if(g===6)race()
if(g===7){if(!hp)hp=3000;let msg=pick(['全班同步拍手 5 次','安靜定格 10 秒','全班一起倒數 10 至 1','六人一起扮雪橇','同步做出鹿角','每隊講出 3 款聖誕裝飾','一起拼出 SANTA','一起用手畫星星',...poses]);say('👾 '+hp+' / 3000<progress value="'+hp+'" max="3000"></progress><div style="font-size:0.7em">'+msg+'</div>');btn('完成！攻擊',()=>{hp-=500;tone(220);if(hp)play();else{say('🎉 全班拯救了聖誕節！');btn('再戰一次',play)}});put('clock','<button onclick="play()">換任務</button>')}
if(g===8)say('第 '+round+' 位 · '+pick(['扮拆到最愛的禮物','扮聖誕老人大笑','向全班送飛吻','扮偷偷派禮物','扮遇到大風雪','講一句聖誕祝福','扮睡着了','扮看見飛天麋鹿']))}
function gift(msg=''){if(!boxes)boxes=shuffle(Array(4).fill([10,20,30,-10]).flat());let done=boxes.every(x=>x===null);say('<div class="board">'+boxes.map((v,i)=>v===null?'<span>✓</span>':'<button onclick="openBox('+i+')">🎁'+(i+1)+'</button>').join('')+'</div>');put('clock',msg+(done?'　完成！':'　輪到 '+names[turn]+'隊'));btn(done?'再玩一盤':'',()=>{boxes=null;gift()})}
function openBox(i){let n=boxes[i];if(n===null)return;let msg=names[turn]+(n>0?' +':' ')+n;add(turn,n);boxes[i]=null;turn=(turn+1)%4;tone(n>0?880:240);gift(msg)}
async function race(){let id=seq;btn('停止',()=>enter(6));say('請允許咪高峰');try{audio();let s=await navigator.mediaDevices.getUserMedia({audio:true});if(id!==seq){s.getTracks().forEach(t=>t.stop());return}mic=s;let a=ac.createAnalyser();ac.createMediaStreamSource(s).connect(a);a.fftSize=1024;let buf=new Float32Array(1024),d=0,t=0;job=setInterval(()=>{a.getFloatTimeDomainData(buf);let vol=Math.sqrt(buf.reduce((s,x)=>s+x*x,0)/1024),ok=vol>.015&&vol<.18;if(ok)d++;say('🛷 '+d+' 米<progress max="100" value="'+d+'"></progress>'+(ok?'🟢 剛剛好':vol<.015?'🔵 輕聲 Ho Ho Ho':'🔴 細聲一點'));put('clock',Math.ceil((150-++t)/10)+' 秒');if(t>=150||d>=100){clear();say('🏁 '+d+' 米');btn('下一隊',play)}},100)}catch{if(id===seq){clear();say('咪高峰未能開啟');btn('重試',play);put('clock','<button onclick="say(\'全隊輕聲說 Ho Ho Ho\');count(10,()=>say(\'老師評分！\'))">手動挑戰</button>')}}}
const vid=$('v'),cv=$('mask'),ctx=cv.getContext('2d')
let stream,front=true,manual=false,ready=false,tracking=false,camId=0,point=[.5,.48,.26],faces=[],seen=0
function closeCam(){camId++;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null;show('live',false);show('flip',false);put('cam','開鏡頭');faces=[];ctx.clearRect(0,0,cv.width,cv.height)}
async function camera(){if(stream){closeCam();return}if(g<0||g===9)enter(8);let id=++camId;put('note','請允許相機權限');try{let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:front?'user':'environment'},width:{ideal:960},height:{ideal:540}},audio:false});if(id!==camId){s.getTracks().forEach(t=>t.stop());return}stream=s;vid.srcObject=s;vid.style.transform=front?'scaleX(-1)':'';show('live',true);show('flip',true);put('cam','關鏡頭');await vid.play();if(id!==camId)return;put('note','');draw(id)}catch{if(id===camId){closeCam();put('note','未能開鏡頭。請在 Safari 以 HTTPS 開啟並允許相機，或繼續無鏡頭遊戲。')}}}
function swap(){closeCam();front=!front;camera()}
window.addEventListener('pagehide',()=>{closeCam();clear()})
function updateMode(){put('mode',manual?'轉自動追蹤':'轉手動定位');put('status',manual?'點畫面移動帽子':'自動追蹤 · 正面望鏡頭')}
cv.onpointerdown=e=>{if(g!==8)return;let b=cv.getBoundingClientRect();manual=true;point=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,.25];updateMode()}
async function detect(id){tracking=true;try{if(!ready){let data=Uint8Array.from(atob(modelBytes),c=>c.charCodeAt(0));let weights=faceapi.tf.io.decodeWeights(data.buffer,modelSpecs);faceapi.nets.tinyFaceDetector.loadFromWeightMap(weights);ready=true}
let results=await faceapi.detectAllFaces(vid,new faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.43}));if(id!==camId||manual||g!==8)return
if(results.length){faces=results.slice(0,6).map(r=>{let b=r.box;return [(b.x+b.width/2)/vid.videoWidth,(b.y+b.height*.5)/vid.videoHeight,b.width/vid.videoWidth]});seen=Date.now();put('status','已追蹤 '+faces.length+' 人')}else if(Date.now()-seen>550){faces=[];put('status','請靠近或點畫面定位')}}catch{manual=true;updateMode()}finally{tracking=false}}
function draw(id){if(id!==camId)return;let w=vid.videoWidth,h=vid.videoHeight;if(w&&h){if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}ctx.clearRect(0,0,w,h);if(g===8){if(!manual&&!tracking&&vid.readyState>=2)detect(id);for(let [x,y,z] of manual?[point]:faces)costume((!manual&&front?1-x:x)*w,y*h,z*w*Number($('scale').value)/100)}}requestAnimationFrame(()=>draw(id))}
function costume(x,y,size){let c=ctx;c.save();c.translate(x,y);c.scale(size/100,size/100)
function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
let white='#fffdf2',red='#e33140'
path('M-113 146Q-109 60 -38 47L0 65L38 47Q109 60 113 146Z',red)
path('M-9 70H9V146H-9Z',white);dot(0,111,6,'#f4b632')
path('M-58 -40Q-42 -135 26 -112Q60 -104 76 -45L35 -74L55 -36Z',red)
path('M-52 -48Q-35 -101 1 -111Q-28 -87 -32 -47Z','#ff6260');dot(74,-44,14,white)
path('M-55 -54Q0 -66 55 -54Q72 -41 55 -30Q0 -39 -55 -30Q-70 -39 -55 -54',white)
path('M-51 0Q-42 21 -14 25Q0 39 14 25Q42 21 51 0Q71 23 53 40Q62 62 35 68Q30 88 0 94Q-30 88 -35 68Q-62 62 -53 40Q-71 23 -51 0',white)
path('M0 16Q-21 2 -42 28Q-20 39 0 21Q20 39 42 28Q21 2 0 16','#e0e9f1')
path('M0 13Q-21 -1 -42 25Q-20 36 0 18Q20 36 42 25Q21 -1 0 13',white);c.restore()}
