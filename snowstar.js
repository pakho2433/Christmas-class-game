// One shared snowman rig. Use the same articulated pose for WebGL and software projection.
window.snowStar=(()=>{
 const T=window.THREE, world=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,60)
 const canvas=document.createElement('canvas')
 canvas.className='snow-star'
 canvas.setAttribute('aria-hidden','true')
 cam.position.set(0,.08,9.7)
 const sphere=new T.SphereGeometry(1,24,18),parts=[],paints={}
 const white=0xfffcf6,red=0xe32046,night=0x18214a,blue=0x067099,gold=0xffb723,pink=0xff8395
 function node(parent,x=0,y=0,z=0){
   const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
 }
 function ball(parent,color,x,y,z,a,b=a,c=a) {
   const mat=paints[color]??=new T.MeshStandardMaterial({color,roughness:.63,metalness:color===gold?.34:.02})
   const o=new T.Mesh(sphere,mat)
   o.position.set(x,y,z);o.scale.set(a,b,c);parent.add(o)
   parts.push(o);return o
 }
 const rig=node(world,0,-.08),base=node(rig,0,-.75),head=node(rig,0,.69)
 ball(base,white,0,0,0,1.04,.99,.96)
 for(let i=0;i<3;i++){let y=.34-i*.39;ball(base,night,0,y,Math.sqrt(1-y*y)*.94,.096)}
 const scarf=node(rig,0,.01)
 ball(scarf,red,0,0,0,1.02,.255,.98)
 ball(scarf,0xad1329,0,-.105,0,.98,.165,.98)
 const end=node(scarf,.57,-.03,.76)
 ball(end,red,0,-.46,0,.19,.6,.12)
 for(let y of [-.65,-.79])ball(end,gold,0,y,0,.19,.042,.13)
 ball(head,white,0,.04,0,1.08,.945,.985)
 const eyelids=[],arms=[],feet=[]
 for(let sign of [-1,1]){
   const eye=node(head,sign*.37,.055,.915);eyelids.push(eye)
   ball(eye,0x211329,0,0,0,.095,.13,.07)
   ball(eye,0xffffff,-.024,.052,.061,.029)
   ball(head,pink,sign*.568,-.122,.802,.16,.081,.05)
   ball(head,night,sign*1.014,.062,.067,.2,.4,.394)
   ball(head,red,sign*1.14,.062,.07,.18,.337,.31)
   ball(head,gold,sign*1.27,.062,.082,.058,.196,.2)
   const arm=node(rig,sign*.78,-.53,.04);arms.push(arm)
   ball(arm,0x763925,sign*.436,0,0,.536,.091,.09)
   ball(arm,red,sign*1.014,0,0,.33,.236,.25)
   ball(arm,red,sign*.924,.18,.105,.149,.136,.14)
   ball(arm,white,sign*.727,0,0,.099,.247,.25)
   const foot=node(rig,sign*.43,-1.61,0);feet.push(foot)
   ball(foot,night,0,-.12,.18,.45,.234,.53)
   ball(foot,blue,0,-.034,.148,.433,.24,.54)
   ball(foot,0x4fd8e6,0,.093,.112,.417,.148,.445)
 }
 for(let i=-3;i<=3;i++){
   const y=-.33+.015*i*i
   ball(head,night,i*.081,y,.923+.01*(3-Math.abs(i)),.036)
 }
 const nose=ball(head,0xff7724,.046,-.085,1.086,.136,.113,.32);nose.rotation.y=.18
 const hat=node(head,.06,.615,0);hat.rotation.z=.11
 ball(hat,blue,0,.18,0,.88,.61,.817)
 ball(hat,0x14afbb,0,.414,0,.815,.186,.765)
 ball(hat,night,0,0,0,1.028,.205,.996)
 ball(hat,0x1394ab,0,.07,.01,1.028,.157,.999)
 for(let i=0;i<28;i++){let t=2*Math.PI*i/28;ball(hat,0x1da8bd,Math.sin(t)*.951,.063,Math.cos(t)*.94,.094,.138,.094)}
 ball(hat,white,0,.855,0,.24)
 const star=node(hat,0,.18,1.01)
 for(let i=0;i<5;i++){
  const t=i*2*Math.PI/5
  ball(star,gold,.082*Math.sin(t),.082*Math.cos(t),0,.069,.137,.046).rotation.z=-t
 }
 world.add(new T.HemisphereLight(0xfff5ea,0x81a6ef,1.88))
 for(const [x,y,z,c,p] of [[-3,5,4,0xfff1d2,2.15],[4,1,-3,0x9beaff,3.3],[3,2,3,0xffc7b7,.58]]){
   let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
 }
 let renderer,pen
 try{
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
   if(gl){renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});renderer.setSize(560,560,false);renderer.setClearColor(0,0)}
 }catch{}
 if(!renderer){canvas.width=canvas.height=480;pen=canvas.getContext('2d')}
 const pos=new T.Vector3(),axis=new T.Vector3(),cache=new Map()
 function project(){
   if(!pen)return
   world.updateMatrixWorld(true);cam.updateMatrixWorld()
   pen.clearRect(0,0,480,480)
   let list=parts.map(o=>{
     pos.setFromMatrixPosition(o.matrixWorld)
     let z=pos.z,unit=240/((9.7-z)*Math.tan(16*Math.PI/180))
     pos.project(cam)
     const E=o.matrixWorld.elements
     let a=E[0]**2+E[4]**2+E[8]**2,b=-E[0]*E[1]-E[4]*E[5]-E[8]*E[9],d=E[1]**2+E[5]**2+E[9]**2
     const delta=Math.sqrt((a-d)**2+4*b*b)
     return {color:o.material.color.getHex(),x:(pos.x+1)*240,y:(1-pos.y)*240,z:z+o.scale.z*.58,rx:unit*Math.sqrt((a+d+delta)/2),ry:unit*Math.sqrt(Math.max(.000001,(a+d-delta)/2)),angle:Math.atan2(2*b,a-d)/2}
   })
   list.sort((a,b)=>a.z-b.z)
   for(const o of list){
     pen.save();pen.translate(o.x,o.y);pen.rotate(o.angle);pen.scale(o.rx,o.ry)
     let k=o.angle,x=-.26*Math.cos(k)-.44*Math.sin(k),y=.26*Math.sin(k)-.44*Math.cos(k)
     let grad=pen.createRadialGradient(x,y,.025,0,0,1.07)
     if(!cache.has(o.color)){
       let c=new T.Color(o.color),h=c.clone().lerp(new T.Color(0xffffff),o.color===night?.04:.2)
       cache.set(o.color,[h.getStyle(),c.getStyle(),c.clone().multiplyScalar(.63).getStyle(),c.clone().multiplyScalar(.47).getStyle()])
     }
     cache.get(o.color).forEach((v,i)=>grad.addColorStop([0,.45,.9,1][i],v))
     pen.fillStyle=grad;pen.beginPath();pen.arc(0,0,1,0,Math.PI*2);pen.fill();pen.restore()
   }
 }
 let frame,mode='hello',started=0,container,spin=0,last=-1,still=false
 const sin=Math.sin,cos=Math.cos
 function draw(ms){
   if(!canvas.isConnected||!container||container.hidden)return
   frame=requestAnimationFrame(draw)
   if(document.hidden||ms-last<(renderer?27:37))return
   last=ms
   let t=(ms-started)/1000
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)t=.25
   const dance=mode==='dance',freeze=mode==='freeze',pace=mode==='march'
   if(freeze&&still)return
   still=freeze
   if(freeze)t=.27
   let beat=t*(dance?6.41:pace?6:3)
   rig.position.y=-.1+(dance?.22:pace?.12:.058)*Math.abs(sin(beat))
   rig.rotation.z=(dance?.19:pace?.085:.04)*sin(beat)
   rig.rotation.y=sin(beat*.55)*(dance?.5:.19)+(dance?Math.PI*2*Math.min(1,Math.max(0,(t%4-2.86)/1.04)):0)
   head.rotation.z=-.1*cos(beat*.68)
   head.rotation.x=.07*sin(beat*2);head.rotation.y=.08*sin(beat)
   base.scale.y=.98+.025*cos(beat*2);end.rotation.z=.24+.17*sin(beat)
   hat.rotation.z=.11+.05*sin(beat*2)
   for(let i=0;i<2;i++){
     const k=i?1:-1,a=arms[i],f=feet[i]
     const c=sin(beat)*k
     eyelids[i].scale.y=(Math.abs((t%3.24)-2.96)<.08)?.055:1
     a.rotation.set(0,0,k*(-.4+.08*c))
     if(mode==='hello'&&i===1)a.rotation.z=1.04+.35*sin(beat*2)
     if(mode==='up')a.rotation.z=k*(1.32+.07*sin(beat))
     if(mode==='flap')a.rotation.z=k*(.59*sin(beat*1.9))
     if(mode==='wide')a.rotation.z=k*.02
     if(mode==='clap'){a.rotation.y=-k*(1.45+.755*cos(beat*3.6));a.rotation.z=k*.07}
     if(pace){a.rotation.z=k*(-.61+c*.5);a.rotation.y=-k*(.68+.55*c)}
     if(dance){a.rotation.z=k*(.3+.96*c);a.rotation.y=-k*.24}
     if(freeze)a.rotation.z=i?.72:-.72
     f.position.y=-1.61+(pace||dance?.19*Math.max(0,-c):0)
     f.position.z=(pace||dance)?.22*c:0;f.rotation.x=pace?.19*c:0
   }
   if(renderer)renderer.render(world,cam);else project()
 }
 function mount(id,action='hello'){
   stop();container=document.getElementById(id);if(!container)return
   container.appendChild(canvas);mode=action;still=false;started=performance.now();last=-100;draw(started)
 }
 function stop(){cancelAnimationFrame(frame);canvas.remove();container=null}
 function set(m){mode=m;still=false;started=performance.now()}
 return {mount,set,stop}
})()
