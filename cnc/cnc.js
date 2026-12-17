'use strict'
const $=id=>document.getElementById(id),pi=Math.PI,tau=2*pi
const holes=Array.from({length:6},(_,i)=>[1.62*Math.cos((i-3)*pi/3),1.62*Math.sin((i-3)*pi/3)])
let short=false,time=0,playing=false,scene,topView=false
const order=()=>short?[0,1,2,3,4,5]:[0,3,1,4,2,5],duration=()=>short?70:80
// A broken drill terminates the simulated cycle after the detection window.
let condition='normal'
const pitch=()=>short?12:14
const eventTime=()=>condition==='break'?2*pitch()+4:condition==='depth'?3*pitch()+5:Infinity
const endTime=()=>condition==='break'?eventTime()+2:duration()
const clamp=x=>Math.max(0,Math.min(1,x))
function sample(t){
 const gap=short?2:4,i=Math.min(5,Math.floor(t/(10+gap))),p=t-i*(10+gap),route=order()
 const id=route[i],a=holes[id],b=holes[route[Math.min(5,i+1)]],f=clamp((p-10)/gap)
 const failed=t>=eventTime(),broken=failed&&condition==='break',shallow=failed&&condition==='depth'
 const done=t>=endTime(),partial=broken||(shallow&&i===3)
 const depth=partial?(broken?.375:.5):clamp((p-1)/8)
 const cut=p>=1&&p<9&&!partial
 const phase=p<1?'Approach':cut?'Drilling':partial&&p<6?'Retract':partial&&p<10?'Feed hold':p<10?'Retract':'Positioning'
 let load=done||!t?0:Math.round(cut?54+9*Math.sin(p*.4)+3*Math.sin(13*t)+2*Math.cos(t*19):11+Math.sin(t*7))
 if(condition==='break'&&i===2&&p>=3.45&&p<4)load=91
 const y=partial?-.55*depth+(.55*depth+.4)*clamp(p-(broken?4:5)):p<1?.4*(1-p):p<9?-.55*depth:-.55+.95*clamp(p-9)
 return {i,id,x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,y,depth,cut,done,phase,load,
  failed,broken,shallow,bad:broken?2:shallow?3:-1,
  n:i+Number(depth===1)-Number(shallow&&i>3),seconds:8*(i+depth)-(shallow&&i>3?4:0)}
}
// The trace uses the same simulated data as the readouts.
function plot(s){
 const c=$('map').getContext('2d'),route=order()
 c.clearRect(0,0,570,450);c.save();c.translate(285,225)
 function circle(x,y,r,fill,line){c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.stroke()}}
 c.lineWidth=2;circle(0,0,211,'#1d3345','#537087');circle(0,0,78,'#0b1721','#526b80')
 c.setLineDash([6,7]);circle(0,0,153,null,'#7193a9')
 c.beginPath();route.forEach(k=>c.lineTo(...holes[k].map(a=>a*94)));c.strokeStyle='#f6bb5b';c.lineWidth=3;c.stroke();c.setLineDash([])
 c.beginPath();route.slice(0,s.i+1).forEach(k=>c.lineTo(...holes[k].map(a=>a*94)));c.lineTo(s.x*94,s.z*94);c.strokeStyle='#68efd8';c.stroke()
 c.textAlign='center';c.textBaseline='middle';c.font='600 26px Space'
 route.forEach((k,j)=>{const [x,z]=holes[k].map(a=>94*a)
 const bad=j===s.bad,ok=j<s.i||(j===s.i&&s.depth===1)
 circle(x,z,27,bad?'#ff7666':ok?'#74edc4':'#081521',bad?'#ffd6d0':j===s.i?'#61efff':'#638298')
 c.fillStyle=ok||bad?'#052325':'#eef8ff';c.fillText(j+1,x,z)
 if(bad){c.lineWidth=5;circle(x,z,37,null,'#ff7666')}
 })
 if(!s.done&&!s.broken)circle(s.x*94,s.z*94,35,null,'#61efff')
 c.restore()
 const g=$('trace').getContext('2d');g.clearRect(0,0,500,100)
 for(let y=15;y<=95;y+=20){g.fillStyle='#294153';g.fillRect(0,y,500,1)}
 g.beginPath();for(let x=0;x<=500;x++){const v=x*endTime()/500;if(v>time)break;g.lineTo(x,94-sample(v).load*.97)}
 g.lineWidth=4;g.strokeStyle='#61efff';g.stroke()
 if(s.failed){g.fillStyle='#ff786a';g.fillRect(eventTime()/endTime()*500-2,0,4,100)}
}
function draw(){
 const s=sample(time),total=endTime(),active=time>0&&!s.done
 $('seek').max=total;$('seek').value=time
 document.body.toggleAttribute('data-bad',s.failed)
 document.body.toggleAttribute('data-pass',s.done&&!s.failed)
 $('phase').textContent=s.broken?'HOLD · Drill broke at #3':s.done?(s.shallow?'REJECT · #4 too shallow':'PASS · 6 through holes'):!time?'Ready to drill':s.phase+' · '+(s.i+1)+' / 6'
 const message=s.broken?'Load spike · Inspect tool':s.shallow?'Hole 4 · 8 of 16 mm cut':condition==='break'?'Drill breaks at hole 3':condition==='depth'?'Half-depth cut at hole 4':s.done?(short?'1 h freed per 360 flanges':'Try Shorter to save 10 s'):short?'10 s saved per flange · 12.5%':'5 long moves across the face'
 if($('gain').textContent!==message)$('gain').textContent=message
 $('section').hidden=!s.failed||!s.done||!scene||topView
 if(s.failed){
  const mm=s.broken?6:8,base=28+35*mm/16
  $('faultNo').textContent='Hole '+(s.bad+1)
  $('travel').textContent=mm+' mm'
  $('profile').setAttribute('d','M100 28H123V'+base+'H147V28H170V63H100Z')
  $('floor').setAttribute('d','M123 28V'+base+'H147V28')
 }
 $('report').textContent=s.broken?'HOLD · The simulated drill snapped after 6 mm of travel at hole 3. Load spiked to 91% and dropped. Two holes are complete. The part needs inspection.':s.shallow?'Hole 4 received only 8 mm of the programmed 16 mm feed travel. The simulated depth check finds a blind hole. The flange fails final inspection.':condition==='normal'?'Normal · Each hole gets 16 mm of feed travel. Six through holes pass the simulated check.':message
 $('count').textContent=s.n+' / 6 drilled';$('time').textContent=time.toFixed(1)+' / '+total+' s'
 $('play').textContent=playing?'Ⅱ Pause':s.done?'▷ Replay':time?'▷ Resume':'▷ Play demo'
 for(const [id,v,u] of [['rpm',active?'1,800':0,'rpm'],['feed',s.cut?120:0,'mm/min'],['load',s.load,'%'],['on',time.toFixed(1),'s'],['cut',s.seconds.toFixed(1),'s']]){
 $(id).innerHTML=v+' <span>'+u+'</span>'}
 plot(s);scene?.update(s)
}
function choose(value){
 short=value;time=0;playing=false
 $('base').setAttribute('aria-pressed',!short);$('short').setAttribute('aria-pressed',short)
 const cutting=condition==='break'?19:condition==='depth'?44:48
 $('total').textContent=endTime()+(condition==='break'?' s to stop':' s cycle')
 $('cutLabel').textContent='Cutting '+cutting+' s'
 $('air').textContent='Non-cut '+(endTime()-cutting)+' s'
 document.querySelector('.meter i').style.width=100*cutting/endTime()+'%'
 draw()
}
$('short').onclick=()=>choose(true);$('base').onclick=()=>choose(false)
$('condition').onchange=e=>{
 const running=playing,previous=time
 condition=e.target.value
 choose(short)
 // Keep a running example in motion. If the event has passed, replay its lead-in.
 if(running){
  time=previous>=eventTime()?eventTime()-4:previous
  playing=true;draw()
 }
}
$('reset').onclick=()=>{choose(short);scene?.view(false)}
$('play').onclick=()=>{if(time>=endTime())time=0;playing=!playing;draw()}
$('seek').oninput=e=>{playing=false;time=+e.target.value;draw()}
$('info').onclick=()=>{
 playing=false;draw()
 // Move the same section into the report on compact displays.
 if(sample(time).failed){$('detailView').append($('section'));$('section').hidden=false}
 document.querySelector('dialog').showModal()
}
document.querySelector('dialog').onclose=()=>{$('view').append($('section'));draw()}
$('close').onclick=()=>document.querySelector('dialog').close()
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').style.display='none'
$('top').onclick=()=>scene.view(!topView);$('fit').onclick=()=>scene.view(false)
function build(){
 const {T,OrbitControls,RoundedBoxGeometry}=Factory3D,host=$('view')
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 host.append(renderer.domElement)
 const world=new T.Scene(),cam=new T.OrthographicCamera(-4,4,3,-3,.1,60),orbit=new OrbitControls(cam,renderer.domElement)
 orbit.enablePan=false;orbit.minZoom=.7;orbit.maxZoom=1.75;orbit.maxPolarAngle=1.35
 let dirty=true
 orbit.addEventListener('change',()=>dirty=true)
 function view(over){
  topView=over;$('section').hidden=over||!sample(time).failed||!sample(time).done;$('top').textContent=over?'3D view':'Top view'
  head.visible=!over&&!sample(time).done;tip.visible=over&&!sample(time).done
  cam.zoom=1;orbit.target.set(0,over?0:.64,0);cam.position.set(...(over?[0,12,.001]:[3.8,8.9,11]))
  orbit.enableRotate=!over;orbit.update();resize()
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(1900000/w/h)));renderer.setSize(w,h,false)
  const m=Math.max((topView?5.43:6.35)/w,(topView?6.12:5.94)/h)
  cam.left=-w*m/2;cam.right=-cam.left;cam.top=h*m/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();dirty=true
 }
 new ResizeObserver(resize).observe(host)
 const mat=(color,metalness=.36,roughness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const lit=color=>new T.MeshBasicMaterial({color}),steel=mat(0xadc2d2),dark=mat(0x233445),black=mat(0x101923),gold=mat(0xffaf16,.17),white=mat(0xdbeaf3),blue=mat(0x1675dc),cyan=lit(0x6bffff),lamp=lit(0xf4ffff)
 function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...args)=>add(p,new T.Group(),...args)
 const mesh=(p,m,g,...args)=>add(p,new T.Mesh(g,m),...args)
 const box=(p,m,x,y,z,a,b,c,r=0)=>mesh(p,m,r?new RoundedBoxGeometry(a,b,c,2,r):new T.BoxGeometry(a,b,c),x,y,z)
 const cyl=(p,m,x,y,z,r,h,n=48,b=r)=>mesh(p,m,new T.CylinderGeometry(r,b,h,n),x,y,z)
 const ring=(p,m,x,y,z,a,b)=>{const o=mesh(p,m,new T.RingGeometry(a,b,128),x,y,z);o.rotation.x=-pi/2;return o}
 world.add(new T.HemisphereLight(0xe5f6ff,0x607599,1.15))
 add(world,new T.DirectionalLight(0xfff6e6,1.85),5,8,3)
 add(world,new T.DirectionalLight(0x9adfff,1.45),-7,4,-3)
 // VMC enclosure, way covers and slotted bed
 box(world,black,0,-1.19,0,19,.35,13)
 box(world,dark,0,2,-4.3,18,8,.3)
 for(let j=-7;j<=7;j++)box(world,mat(0x394b5b),0,j*.44,-4.08,14,.414,.13,.03)
 for(let k of [-1,1]){
  box(world,steel,k*4.4,2,-3.96,1,8,.25)
  box(world,lamp,k*3.82,2,-3.78,.073,7,.08)
  box(world,dark,k*5.2,1,-2.6,.7,6,3)
  box(world,cyan,k*4.82,.24,-2.6,.02,.046,3)
 }
 for(let i=-6;i<=6;i++){
  box(world,dark,0,-.91,i*.54,10,.18,.487,.024)
  box(world,mat(i%2?0x364553:0x304252),0,-.806,i*.54,10,.045,.484,.012)
 }
 cyl(world,black,0,-.67,0,2.51,.24,128)
 cyl(world,dark,0,-.54,0,2.42,.09,128)
 ring(world,steel,0,-.491,0,2.3,2.34)
 for(let k=0;k<4;k++){
  const g=group(world);g.rotation.y=k*pi/2+pi/4
  box(g,black,2.67,-.59,0,1.17,.36,.81,.07)
  box(g,gold,2.68,-.315,0,.97,.27,.68,.04)
  box(g,steel,2.27,-.24,0,.16,.38,.62,.025)
  cyl(g,dark,2.78,-.137,0,.21,.09)
  cyl(g,steel,2.78,-.07,0,.155,.13,6)
  cyl(g,black,2.78,.001,0,.078,.02,6)
 }
 // Turned face with concentric tool marks and six physical through openings.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d'),grad=ctx.createConicGradient(.25,512,512)
 ;['#546578','#dee9ef','#8196ac','#c0d1e1','#556679','#e1edf8','#92a3b6','#c4d4df','#546578'].forEach((c,i)=>grad.addColorStop(i/8,c))
 ctx.fillStyle=grad;ctx.fillRect(0,0,1024,1024)
 for(let i=1;i<512;i+=1.7){ctx.strokeStyle='rgba(32,48,65,'+(.1+.15*Math.sin(i*10))+')';ctx.beginPath();ctx.arc(512,512,i,0,tau);ctx.stroke()}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const face=new T.MeshStandardMaterial({map:tex,roughness:.56,metalness:.26})
 const shape=new T.Shape();shape.absarc(0,0,2.22,0,tau,false)
 for(const [x,z,r] of [[0,0,.82],...holes.map(a=>[...a,.207])]){
  const hole=new T.Path();hole.absarc(x,-z,r,0,tau,true);shape.holes.push(hole)
 }
 const geometry=new T.ExtrudeGeometry(shape,{depth:.49,bevelEnabled:false,curveSegments:48})
 const uv=geometry.attributes.uv,pos=geometry.attributes.position
 for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/4.44,.5+pos.getY(i)/4.44)
 const body=mesh(world,[face,mat(0x475568,.55,.5)],geometry,0,-.49,0);body.rotation.x=-pi/2
 ring(world,steel,0,.003,0,2.19,2.22);ring(world,white,0,.003,0,.82,.85)
 cyl(world,lit(0x07101b),0,-.48,0,.81,.01,80)
 const plugs=holes.map(([x,z])=>{
  const disk=ring(world,face,x,.001,z,0,.207)
  const u=disk.geometry.attributes.uv,p=disk.geometry.attributes.position
  for(let i=0;i<p.count;i++)u.setXY(i,.5+(x+p.getX(i))/4.44,.5+(p.getY(i)-z)/4.44)
  const lip=ring(world,white,x,.003,z,.207,.222)
  cyl(world,lit(0x050910),x,-.495,z,.21,.008)
  return {disk,lip}
 })
 const head=group(world),motor=group(head),tip=ring(world,cyan,0,.02,0,.236,.265)
 box(head,dark,0,3.7,0,1.67,2.7,1.45,.09)
 box(head,steel,0,2.39,0,1.55,.14,1.36,.045)
 box(head,gold,0,2.87,.736,1.51,.86,.08,.04)
 for(let i=0;i<5;i++)box(head,black,0,2.65+i*.108,.783,.76,.033,.012)
 for(const [m,y,r,h,b] of [[dark,2.14,.64,.42],[steel,1.9,.598,.1],[gold,1.75,.58,.2],[black,1.6,.52,.105],[steel,1.445,.465,.21,.33],[dark,1.27,.35,.15],[steel,1.16,.34,.065],[black,1.06,.32,.14,.25]])cyl(head,m,0,y,0,r,h,64,b)
 cyl(head,cyan,0,1.86,0,.601,.027)
 cyl(motor,steel,0,.52,0,.186,.95)
 cyl(motor,steel,0,.027,0,.186,.054,48,.016)
 for(let k=0;k<2;k++){
  const pts=[]
  for(let i=0;i<=48;i++){const a=k*pi+i*.115;pts.push(new T.Vector3(.157*Math.sin(a),.06+.018*i,.157*Math.cos(a)))}
  mesh(motor,dark,new T.TubeGeometry(new T.CatmullRomCurve3(pts),54,.051,8,false))
 }
 for(let k of [-1,1]){
  for(let i=0;i<10;i++)mesh(head,i===9?gold:blue,new T.SphereGeometry(.104,12,9),k*(.645+.245*Math.sin(i*.39)),2.24-i*.139,.15)
  cyl(head,gold,k*.495,.89,.15,.09,.24,16,.045).rotation.z=-k*.59
 }
 const chips=Array.from({length:32},(_,i)=>mesh(world,i%3?steel:lamp,new T.TorusGeometry(.034,.009,4,8,4)))
 const spot=add(head,new T.PointLight(0xb4f5ff,1.6,2.4),0,.78,.4)
 const shade=document.createElement('canvas');shade.width=shade.height=128
 const g=shade.getContext('2d'),v=g.createRadialGradient(64,64,4,64,64,64)
 v.addColorStop(0,'#030815dd');v.addColorStop(1,'#03081500');g.fillStyle=v;g.fillRect(0,0,128,128)
 const shadow=ring(world,new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}),0,.007,0,.19,.55)
 ring(world,new T.MeshBasicMaterial({color:0x000816,transparent:true,opacity:.48}),0,-.772,0,2.42,2.65)
 const alertRing=ring(world,lit(0xff4538),0,.016,0,.232,.31)
 const blindFloor=lit(0xff9983)
 const liner=mesh(world,new T.MeshBasicMaterial({color:0xb63c34,side:T.BackSide}),new T.CylinderGeometry(.206,.206,1,64,1,true))
 const originalFace=plugs[0].disk.material
 const snapped=cyl(head,steel,0,.86,0,.18,.32)
 view(false)
 function update(s){
  const route=order()
  plugs.forEach(({disk,lip},k)=>{
   const i=route.indexOf(k),bad=i===s.bad
   const d=bad?(s.broken?.375:.5):i<s.i?1:i>s.i?0:s.depth
   disk.material=bad?blindFloor:originalFace
   disk.position.y=.001-.49*d;disk.visible=d<1;lip.visible=d>0
  })
  liner.visible=alertRing.visible=s.failed
  if(s.failed){const [x,z]=holes[route[s.bad]];alertRing.position.set(x,.016,z);liner.scale.y=.49*(s.broken?.375:.5);liner.position.set(x,-liner.scale.y/2,z)}
  motor.visible=!s.broken;snapped.visible=s.broken
  head.position.set(s.x,s.y+4.5*clamp(time-endTime()+1)**2,s.z);motor.rotation.y=time*12
  tip.position.set(s.x,.025,s.z);shadow.position.set(s.x,.007,s.z)
  tip.visible=topView&&!s.done&&!s.broken;shadow.visible=!topView&&!s.done&&!s.failed&&Math.hypot(s.x,s.z)>1.4
  head.visible=!topView&&!s.done;spot.intensity=s.cut?2:1
  chips.forEach((o,i)=>{
   o.visible=s.cut
   if(!s.cut)return
   const f=(time*2+i*.347)%1,a=i*2.4,r=.19+f*(.4+i%7*.084)
   o.position.set(s.x+Math.cos(a)*r,.02+f*(1-f)*(.46+.151*(i%6)),s.z+Math.sin(a)*r)
   o.rotation.set(8*f,a,f*5)
  })
  dirty=true
 }
 return {view,update,render(){if(dirty){renderer.render(world,cam);dirty=false}}}
}
try{scene=build()}catch(e){console.warn(e);$('fallback').hidden=false;$('fit').style.display=$('top').style.display='none'}
choose(false)
let last=performance.now()
function tick(now){
 const dt=Math.min(.2,(now-last)/1000);last=now
 if(playing){time=Math.min(endTime(),time+dt*parseInt($('speed').value));if(time>=endTime())playing=false;draw()}
 scene?.render();requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
