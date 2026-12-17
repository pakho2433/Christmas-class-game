// Animated reindeer. Each pose describes an elbow, hoof and rotation relative
// to the centre line. A pair of positions defines one reversible motion.
window.deerShow=(()=>{
  const rest=[49,166,52,187,22], high=[63,122,75,89,6], wide=[64,145,96,145,85],
    wing=[68,156,97,174,104], side=[66,133,96,121,60],
    waist=[55,163,31,176,152], cheek=[49,142,36,114,-25],
    eyes=[47,137,23,95,-29], out=[49,164,34,164,-45],
    clap=[42,172,11,158,-50], bent=[57,148,69,125,9]
  const actions=[
    ['單手揮一揮',[rest,rest],[[64,142,72,106,-4],[62,138,86,115,45]],.9,'wave'],
    ['雙手高舉',[bent,high],null,1.4,'lift'],
    ['雙臂向兩旁伸直',[bent,wide],null,1.6,'wide'],
    ['拍拍手',[out,clap],null,.94,'clap'],
    ['雙手叉腰扭一扭',[waist,waist],null,1.6,'twist'],
    ['雙手掩眼再打開',[eyes,[53,134,62,103,18]],null,1.9,'peek'],
    ['雙手托腮',[cheek,[47,139,36,110,-25]],null,1.4,'cheek'],
    ['頭仔左右擺',[rest,rest],null,1.8,'tilt'],
    ['小鳥拍翼',[wing,side],null,1,'flap'],
    ['原地踏步',[rest,bent],[bent,rest],1.08,'march'],
    ['左右手輪流舉高',[rest,high],[high,rest],1.7,'alternate'],
    ['扮睡覺',[[43,146,23,126,-49],[43,148,23,128,-49]],[[32,164,-6,142,-55],[32,166,-6,144,-55]],2.4,'sleep']
  ]
  let count=0
  function art(name=''){
    const [title,A,B,d,kind]=actions.find(a=>a[0]===name)||actions[0]
    const sid='winterDeer'+(++count), u=n=>'url(#'+sid+n+')'
    const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
    function cycle(attr,a,b,t=d,delay=0){
      if(a===b||reduced)return ''
      const tr=['translate','rotate','scale'].includes(attr)
      return '<'+(tr?'animateTransform attributeName="transform" type="'+attr+'"':'animate attributeName="'+attr+'"')+' values="'+a+';'+b+';'+a+'" keyTimes="0;.5;1" calcMode="spline" keySplines=".43 0 .34 1;.43 0 .34 1" begin="-'+delay+'s" dur="'+t+'s" repeatCount="indefinite"/>'
    }
    const both=fn=>[-1,1].map(i=>'<g transform="translate(180 0) scale('+i+' 1)">'+fn(i)+'</g>').join('')
    const gradient=(id,a,b,c)=>'<radialGradient id="'+sid+id+'" cx=".4" cy=".22" r=".78"><stop stop-color="'+a+'"/><stop offset=".69" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>'
    const star=(x,y,n,t)=>`<g transform="translate(${x} ${y})"><path fill="#fff1a5" stroke="#fff9d8" stroke-width="1.5" d="M0 -${n} Q1 -1 ${n*.74} 0 Q1 1 0 ${n} Q-1 1 -${n*.74} 0 Q-1 -1 0 -${n}">${cycle('opacity',.3,1,t)}${cycle('scale','.65','.99',t)}</path></g>`
    function hand(i){
      const [a,b]=i>0&&B?B:A
      const line=q=>'M29 148 Q'+q[0]+' '+q[1]+' '+q[2]+' '+q[3]
      const p=q=>q[2]+' '+q[3], stroke=(width,color)=>'<path d="'+line(b)+'" stroke-width="'+width+'" stroke="'+color+'">'+cycle('d',line(a),line(b))+'</path>'
      return `<g fill="none" stroke-linecap="round">${stroke(20,'#8c3f22')}${stroke(16,'#dd8243')}${stroke(8,'#f39f52')}</g>
        <g transform="translate(${p(b)})">${cycle('translate',p(a),p(b))}
        <g transform="rotate(${b[4]})">${cycle('rotate',a[4],b[4])}
         <path d="M-10 1Q-14 -13 -3 -14L0 -10Q2 -17 8 -13Q14 -8 10 2Q1 10 -10 1" fill="${u('hoof')}" stroke="#482333" stroke-width="2"/>
         <path d="M-7 -7Q-6 -10 -4 -9" stroke="#eac0ab" stroke-width="2.5" stroke-linecap="round" fill="none"/>
         <rect x="-12" y="1" width="24" height="9" rx="4.5" fill="${u('trim')}" stroke="#c4804f"/>
        </g></g>`
    }
    const feet=both(i=>{
      const step=kind==='march'
      return `<g>${step?cycle('translate',i===1?'0 -13':'0 0',i===1?'0 0':'0 -13'):''}
      <rect x="6" y="187" width="23" height="43" rx="10" fill="#bf602e" stroke="#8a4026" stroke-width="2"/>
      <path d="M5 218H29Q43 222 38 232Q23 237 5 232Z" fill="${u('hoof')}" stroke="#422734" stroke-width="2"/>
      <rect x="4" y="211" width="28" height="9" rx="4" fill="${u('trim')}"/>
      <path stroke="#bb8b75" stroke-width="2.8" d="M26 223Q30 223 32 226" fill="none" stroke-linecap="round"/>
      </g>`
    })
    const eyesMarkup=both(i=>`
      <g transform="translate(23 94)">
       ${kind==='sleep'||kind==='cheek'?'<path d="M-9 0 Q0 '+(kind==='sleep'?10:-12)+' 9 0" stroke="#3a2032" stroke-width="4" fill="none" stroke-linecap="round"/>':
       `<g>${!reduced?'<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .08;1 1;1 1" keyTimes="0;.68;.72;.76;1" dur="3.1s" repeatCount="indefinite"/>':''}
        <ellipse rx="9" ry="12" fill="#fff9e6"/>
        <ellipse cy="1" rx="8.1" ry="10.8" fill="${u('eye')}"/>
        <circle cx="${-i*2.4}" cy="-3" r="3.6" fill="white"/><circle cx="3" cy="5" r="1.6" fill="#ffdd91"/>
       </g>`}
       <path d="M-6 -17Q-1 -22 6 -18" stroke="#894123" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      </g>
      <ellipse cx="38" cy="108" rx="9" ry="5" fill="#ec6a58" opacity=".72"/>
      <circle cx="37" cy="106" r="1.5" fill="#ffca98"/>
    `)
    const rot=kind==='tilt'?[-14,14]:kind==='sleep'?[15,17]:kind==='twist'?[-2,2]:kind==='wave'?[-4,4]:[-1,1]
    const head=`<g transform="rotate(${rot[1]} 180 119)">${cycle('rotate',rot[0]+' 180 119',rot[1]+' 180 119',kind==='wave'?2.2:d)}
       ${both(()=>`<g fill="none" stroke-linecap="round">
         <path d="M26 65Q62 44 44 18 M39 52Q26 44 28 32 M51 42Q69 40 67 27" stroke="#55243a" stroke-width="14"/>
         <path d="M26 64Q61 43 44 17 M39 51Q26 43 28 31 M51 41Q69 39 67 26" stroke="#935033" stroke-width="10"/>
         <path d="M43 45Q52 36 44 15 M33 45L29 33 M52 39Q65 39 66 25" stroke="#cc8562" stroke-width="3"/>
         </g><g>${cycle('rotate','-2 40 75','5 40 75',2.2)}
         <path d="M35 75Q63 47 81 61Q78 91 44 86Z" fill="${u('fur')}" stroke="#8b4228" stroke-width="2.5"/>
         <path d="M44 77Q57 62 73 65Q67 82 48 81" fill="#ffab91"/>
         </g>`)}
       <path d="M126 99Q126 54 171 52L163 44Q177 44 184 51Q187 45 198 45L193 54Q232 56 234 99Q236 138 180 139Q124 138 126 99" fill="${u('fur')}" stroke="#923f22" stroke-width="2.5"/>
       <path d="M143 71Q151 61 165 60" opacity=".45" fill="none" stroke="#ffdd91" stroke-width="6" stroke-linecap="round"/>
       ${eyesMarkup}
       <ellipse cx="180" cy="118" rx="30" ry="19" fill="${u('trim')}"/>
       <path d="M169 119Q180 124 191 119Q189 132 180 132Q171 132 169 119Z" fill="#59253c"/>
       <path d="M174 129Q180 123 186 129Q180 134 174 129" fill="#ff708c"/>
       <ellipse cx="180" cy="108" rx="15" ry="10.5" fill="${u('red')}" stroke="#a12d36" stroke-width="1.4"/>
       <ellipse cx="175" cy="104" rx="5.5" ry="2.8" fill="#fff2d6"/>
      </g>`
    let fx=''
    if(kind==='sleep')fx='<text x="248" y="92" font-size="26" font-weight="900" fill="#cff9ff">Z z'+cycle('translate','0 0','16 -27',2.3)+'</text>'
    if(kind==='clap')fx='<g fill="none" stroke="#ffe15f" stroke-width="4" stroke-linecap="round">'+cycle('opacity','0','1',d)+'<path d="M180 180V191M169 179L163 187M191 179L197 187"/></g>'
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-label="${title}" role="img" class="deer-puppet" viewBox="0 0 360 250" width="100%" height="100%" style="display:block;overflow:visible">
    <defs>
    ${gradient('fur','#ffcc7b','#e7893f','#b3592e')}
    ${gradient('hoof','#925f4c','#613534','#452338')}
    ${gradient('eye','#492536','#201628','#69352d')}
    ${gradient('trim','#fffef2','#fff1c6','#efc193')}
    ${gradient('red','#ff9172','#ef2543','#b3113e')}
    ${gradient('gold','#ffffe7','#ffca35','#df7200')}
    </defs>
    <ellipse cx="180" cy="235" rx="67" ry="9" fill="#022035" opacity=".32"/>
    <ellipse cx="180" cy="233" rx="48" ry="5" fill="#ceefff" opacity=".24"/>
    ${star(60,128,13,1.7)}${star(273,50,12,1.1)}${star(294,193,15,2.2)}${star(94,207,7,1.2)}${star(82,64,7,1.5)}
    ${feet}
    <g>${kind==='twist'?cycle('rotate','-8 180 198','8 180 198',d):cycle('translate','0 0',kind==='march'?'0 -6':'0 -3',kind==='march'?d/2:1.6)}
      <path d="M144 175Q144 129 179 125Q217 127 216 175Q222 208 180 209Q138 208 144 175" fill="${u('fur')}" stroke="#934928" stroke-width="2.6"/>
      <ellipse cx="180" cy="180" rx="23" ry="24" fill="${u('trim')}"/>
      <g>${cycle('rotate','1 205 140','-8 205 140',1.9)}
        <path d="M197 138Q207 135 216 147L227 181L208 186L199 157" fill="${u('red')}" stroke="#ac1733" stroke-width="2"/>
        <path d="M206 172L224 167M209 181L226 176" stroke="#fff5d8" stroke-width="5"/>
      </g>
      <path d="M147 128Q184 136 212 126Q226 149 181 150Q135 149 147 128" fill="${u('red')}" stroke="#a91e35" stroke-width="2"/>
      <circle cx="180" cy="151" r="8" fill="${u('gold')}" stroke="#b36d2d"/>
      ${head}${both(hand)}${fx}
    </g></svg>`
  }
  return {art,poses:actions.map(row=>row[0])}
})()
