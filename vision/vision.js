'use strict'
const $=id=>document.getElementById(id)
const colours={Red:[228,63,61],Blue:[37,146,246],Gold:[251,187,35],Green:[39,191,123]}
const recipe=['Red','Blue','Gold','Green','Blue','Red','Green','Gold']
const names={good:'Correct',missing:'Missing fuse',wrong:'Wrong colour',swap:'Swapped pair'}
const sequence=['good','missing','good','wrong','swap','good','good','wrong']
const status={PASS:'#68edb8',REJECT:'#ff897d',HOLD:'#ffc66b'}
const rgb=a=>'rgb('+a.join(',')+')'
const pad=i=>String(i).padStart(4,'0')
const makeCanvas=()=>Object.assign(document.createElement('canvas'),{width:600,height:350})
const raw=makeCanvas(),ctx=raw.getContext('2d',{willReadFrequently:true}),out=$('shot').getContext('2d')
const slot=i=>[90+140*(i%4),103+144*Math.floor(i/4)]
$('slots').innerHTML=recipe.map((v,i)=>'<span style="--slot:'+rgb(colours[v])+'">'+(i+1)+' '+v+'</span>').join('')
function box2(x,y,w,h,r,c){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()
}
// Generate the unannotated inspection image. Only pixel data enters the classifier.
function capture(kind,light){
 const actual=recipe.slice()
 if(kind==='missing')actual[2]=null
 if(kind==='wrong')actual[5]='Gold'
 if(kind==='swap')[actual[0],actual[1]]=[actual[1],actual[0]]
 const gain=.12+light*.011
 ctx.fillStyle='#101923';ctx.fillRect(0,0,600,350)
 box2(8,8,584,334,20,'#516373');box2(13,13,574,324,16,'#27333e')
 for(let i=0;i<8;i++){
  const [x,y]=slot(i)
  box2(x-61,y-62,122,124,8,'#465562');box2(x-58,y-59,116,118,6,'#0a1118')
  for(const s of [-1,1]){
   box2(x+s*28-10,y-22,20,44,4,'#9b7941');box2(x+s*28-6,y-17,12,34,3,'#36291c')
  }
  if(!actual[i])continue
  const c=colours[actual[i]],shade=f=>rgb(c.map(v=>Math.min(255,Math.round(v*f))))
  box2(x-51,y-43,102,88,9,shade(.52));box2(x-49,y-42,98,80,8,shade(1.2))
  box2(x-46,y-38,92,73,6,shade(.83));box2(x-42,y-34,84,65,5,shade(1))
  for(const s of [-1,1]){
   box2(x+s*31-6,y-22,12,44,3,'#512e2966');box2(x+s*31-4,y-19,8,37,2,'#ced5d7')
   box2(x+s*31-3,y-18,3,34,1,'#fafcfa')
  }
  box2(x-19,y-29,38,4,1,'#ffffff55');box2(x-19,y+21,38,4,1,'#00000030')
 }
 const img=ctx.getImageData(0,0,600,350)
 for(let n=0;n<img.data.length;n+=4){
  const f=gain*(.98+.03*((n/4)%600)/600)
  for(let j=0;j<3;j++)img.data[n+j]*=f
 }
 ctx.putImageData(img,0,0)
 return img
}
function inspect(img,limit){
 function sample(x,y){
  const avg=[0,0,0]
  for(let h=y-6;h<y+6;h++)for(let w=x-6;w<x+6;w++)
   for(let j=0;j<3;j++)avg[j]+=img.data[(h*img.width+w)*4+j]/144
  return avg
 }
 const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
 const dark=sample(300,23)[1]<27
 const slots=recipe.map((expected,i)=>{
  const observed=sample(...slot(i)),match=Math.max(0,Math.round(100-distance(observed,colours[expected])/4.42))
  const found=Math.max(...observed)<48?'Empty':Object.keys(colours).sort((a,b)=>distance(observed,colours[a])-distance(observed,colours[b]))[0]
  return {expected,found,match,i}
 })
 const score=Math.min(...slots.map(s=>s.match)),errors=slots.filter(s=>s.match<limit)
 const decision=dark?'HOLD':errors.length?'REJECT':'PASS'
 let reason=dark?'Image too dark. Raise ring light intensity to reinspect.':errors.length?errors.map(s=>'Slot '+(s.i+1)+' · '+(s.found===s.expected?'low match':s.found==='Empty'?'empty, expected '+s.expected:s.found+' instead of '+s.expected)).join(' / '):'All eight slots meet the threshold.'
 return {slots,score,decision,reason,errors}
}
function drawImage(r){
 out.drawImage(raw,0,0);out.lineWidth=3;out.font='bold 18px monospace'
 for(const s of r.slots){
  const [x,y]=slot(s.i),colour=status[r.decision==='HOLD'?'HOLD':r.errors.includes(s)?'REJECT':'PASS']
  out.strokeStyle=colour;out.strokeRect(x-57,y-58,114,116)
  out.fillStyle='#081420';out.fillRect(x-53,y-56,27,22);out.fillStyle=colour;out.fillText(s.i+1,x-45,y-39)
 }
}
let current,kind='good',log=[],running=false,sorting=false,once=false,clock=0,sceneView=null
const stats=()=> {
 const count=key=>log.filter(r=>r.decision===key).length
 $('stats').innerHTML=[['Sorted',log.length],['Passed',count('PASS')],['Rejected',count('REJECT')],['Escapes',log.filter(r=>r.decision==='PASS'&&r.kind!=='good').length],['False rejects',log.filter(r=>r.decision==='REJECT'&&r.kind==='good').length]].map(([k,v])=>'<span>'+k+'<strong>'+v+'</strong></span>').join('')
 $('history').innerHTML=log.length?log.slice(-100).reverse().map(r=>'<div class="entry"><span>#'+pad(r.id)+'</span><b>'+names[r.kind]+'</b>'+r.score+'% <span style="color:'+status[r.decision]+'">'+r.decision+'</span></div>').join(''):'Sorted parts will appear here. Escapes are defective parts that passed. False rejects are correct parts that failed.'
 $('export').disabled=!log.length
 $('summary').textContent=Array.from($('stats').children,s=>s.firstChild.textContent+' '+s.lastChild.textContent).join(' · ')
}
function refresh(){
 const light=+$('light').value,limit=+$('limit').value
 current={...inspect(capture(kind,light),limit),kind,light,limit,id:log.length+1}
 drawImage(current)
 const {decision,id,score,reason}=current
 $('lightValue').textContent=light+'%';$('limitValue').textContent=limit+'%'
 $('part').textContent='Part #'+pad(id)
 $('result').textContent=decision;$('result').style.color=status[decision]
 $('score').textContent=decision==='HOLD'?'Exposure low':'Match '+score+'%'
 $('reason').textContent=current.errors.length>2&&decision!=='HOLD'?current.errors.length+' slots below limit. Check illumination.':reason
 $('evidence').textContent=decision==='HOLD'?'Sorting interlocked':('Match '+score+'% '+(score>=limit?'≥':'<')+' '+limit+'% limit · '+(decision==='PASS'?'Outfeed':'Reject gate'))
 $('phase').textContent=decision==='HOLD'?'Waiting for light':running?'Inspecting eight slots':'Ready for sorting'

 $('queue').textContent='Part #'+pad(id)
 sceneView?.sync()
 controls()
}
let show=-1
const tourParts=['good','missing','swap']
const meter=[...document.querySelectorAll('.track i')],scan=document.querySelector('.photo i')
function progressBar(){
 const p=clock/5.5
 meter.forEach((el,i)=>el.style.setProperty('--progress',Math.max(0,Math.min(100,(p*3-i)*100))+'%'))
 scan.style.display=running&&clock<1.2?'block':'none'
 scan.style.top=clock/1.2*100+'%'
}
function controls(){
 $('play').textContent=running?'Pause':clock>0?'Resume':'Run line'
 $('demoText').textContent=show>=0?'End demo':'Play demo'
 $('play').disabled=current.decision==='HOLD'
 $('step').disabled=sorting||current.decision==='HOLD'||show>=0
 $('sample').value=kind;$('total').textContent=log.length
 $('feedback').textContent=current.decision+' · '+(current.decision==='HOLD'?'Low light':current.score+'% match')
 document.body.style.setProperty('--decision',status[current.decision])
 progressBar()
}
function preview(){show=-1;running=sorting=once=false;clock=0;refresh()}
$('sample').onchange=e=>{kind=e.target.value;preview()}
$('limit').oninput=$('light').oninput=preview
$('play').onclick=()=>{running=!running;controls();if(!running)$('phase').textContent='Paused'}
$('step').onclick=()=>{running=once=true;clock=0;controls()}
$('clear').onclick=()=>{log=[];kind='good';$('light').value=80;$('limit').value=90;stats();preview();sceneView?.home()}
$('demo').onclick=()=>{
 if(show>=0){preview();return}
 show=0;kind=tourParts[0];clock=0;running=true;once=sorting=false
 $('light').value=80;$('limit').value=90;sceneView?.home();refresh()
}
for(const [trigger,id,close] of [['logs','logDialog','closeLog'],['adjust','settings','done']]){
 $(trigger).onclick=()=>{if(running)$('play').click();$(id).showModal()}
 $(close).onclick=()=>$(id).close()
 $(id).onclick=e=>{if(e.target===$(id)){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}}
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').style.display='none'
$('export').onclick=()=>{
 const rows=['Part,Sample,Light %,Threshold %,Lowest match %,Decision,Outcome,Slots below threshold',...log.map(r=>[pad(r.id),names[r.kind],r.light,r.limit,r.score,r.decision,r.decision==='PASS'&&r.kind!=='good'?'Escape':r.decision==='REJECT'&&r.kind==='good'?'False reject':'Correct',r.errors.map(e=>e.i+1).join(' ')].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv'}));a.download='flux10x-vision-simulation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function frame(dt){
 if(!running)return
 clock+=dt
 sorting=clock>=1.85
 const pass=current.decision==='PASS'
 const message=clock<1.2?'Scanning 8 slots':clock<1.85?(pass?'All slots match':'Mismatch detected'):clock<3.5?(pass?'Moving to outfeed':'Moving to reject gate'):(pass?'Accepted · outfeed':'Diverting to reject bin')
 const phase=(show>=0?(show+1)+'/3 · ':'')+message
 if($('phase').textContent!==phase)$('phase').textContent=phase
 $('step').disabled=true;progressBar()
 if(clock>=5.5){
  log.push(current);stats();clock=0;sorting=false
  const finished=show===2
  if(show>=0)show=finished?-1:show+1
  kind=finished?'good':show>=0?tourParts[show]:sequence[log.length%sequence.length]
  if(once||finished){running=false;once=false}
  refresh()
  if(finished)$('phase').textContent='Demo · 1 passed, 2 rejected'
 }
}
function buildCell(){
 const {T,OrbitControls,RoundedBoxGeometry}=Factory3D
 const stage=$('stage'),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 stage.append(renderer.domElement)
 const world=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.05,65)
 const V=(...v)=>new T.Vector3(...v)
 const orbit=new OrbitControls(camera,renderer.domElement)
 orbit.enablePan=false;orbit.minZoom=.72;orbit.maxZoom=1;orbit.maxPolarAngle=1.5
 let dirty=true
 orbit.addEventListener('change',()=>dirty=true)
 function home(){camera.position.set(-3.2,5.1,8.5);camera.zoom=1;orbit.target.set(.12,1.18,.15);camera.updateProjectionMatrix();orbit.update();dirty=true}
 $('home').onclick=home;home()
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  $('labels').style.display=h<175?'none':''
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2450000/(w*h))))
  renderer.setSize(w,h,false);dirty=true
 }
 // Fit the operating envelope in CSS pixels, independently of display pixel density.
 const bounds=[]
 for(const [x1,x2,y1,y2,z1,z2] of [[-3.33,3.33,0,1.02,-.85,.85],[-.93,-.27,0,3.41,-1.23,.32],[.35,2.2,0,.77,.68,2.88],[.64,2.55,.55,1.65,-1.98,-.63]])
  for(const x of [x1,x2])for(const y of [y1,y2])for(const z of [z1,z2])bounds.push(V(x,y,z))
 function fit(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  camera.updateMatrixWorld()
  const pts=bounds.map(p=>p.clone().applyMatrix4(camera.matrixWorldInverse)),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys)
  const units=Math.max((r-l)/(w*.946),(t-b)/(h*.952))
  camera.left=(l+r-w*units)/2;camera.right=(l+r+w*units)/2
  camera.bottom=(b+t-h*units)/2;camera.top=(b+t+h*units)/2;camera.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(stage);resize()
 const metal=c=>new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.34}),lit=c=>new T.MeshBasicMaterial({color:c})
 const steel=metal(0x9aacbd),graphite=metal(0x273545),rubber=metal(0x111922),ice=metal(0xdce5eb),cyan=lit(0x56efff),amber=metal(0xffad16),lamp=lit(0xffffff),signal=lit(0x69ffb1)
 function add(p,o,x,y,z){o.position.set(x,y,z);p.add(o);return o}
 function mesh(p,m,g,...v){return add(p,new T.Mesh(g,m),...v)}
 function box(p,m,x,y,z,w,h,d,r=0){return mesh(p,m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z)}
 function cyl(p,m,x,y,z,r,h){return mesh(p,m,new T.CylinderGeometry(r,r,h,40),x,y,z)}
 world.add(new T.HemisphereLight(0xe7faff,0x8396ac,1.7))
 add(world,new T.DirectionalLight(0xe9f5ff,2.6),4,8,2);add(world,new T.DirectionalLight(0x94dfff,2),-5,3,-4)
 const grid=new T.GridHelper(11,22,0x436178,0x436178);world.add(grid);grid.material.transparent=true;grid.material.opacity=.33
 // Conveyor and supports
 for(let s of [-1,1]){
  box(world,steel,0,.62,s*.75,6.35,.22,.08,.018)
  box(world,graphite,0,.61,s*.795,6.26,.069,.02)
  for(let x of [-2.75,-.62,2.72]){
   box(world,graphite,x,.31,s*.66,.13,.6,.15);box(world,steel,x,.036,s*.66,.29,.072,.27)
  }
  for(let i=0;i<16;i++)cyl(world,ice,i*.405-3.05,.61,s*.811,.021,.021).rotation.x=Math.PI/2
 }
 box(world,rubber,0,.695,0,6.26,.102,1.435,.04)
 const stripes=Array.from({length:23},(_,i)=>box(world,graphite,-3+i*.275,.749,0,.014,.004,1.39))
 for(let x of [-3.14,3.14])cyl(world,steel,x,.63,0,.116,1.47).rotation.x=Math.PI/2
 // Cantilevered camera with an annular light, leaving the front clear
 const mount=-.6
 box(world,graphite,mount,1.53,-1.02,.29,3.06,.28,.03)
 box(world,steel,mount,1.52,-.87,.145,2.91,.03)
 box(world,steel,mount,3.02,-.51,.24,.19,1.34,.028)
 box(world,amber,mount,2.88,0,.49,.43,.48,.04)
 box(world,rubber,mount,2.87,.25,.38,.24,.032,.012)
 box(world,cyan,mount,2.91,.271,.22,.036,.012)
 for(let j=0;j<3;j++)cyl(world,j===1?steel:rubber,mount,2.58-j*.103,0,.165-j*.009,.106)
 cyl(world,cyan,mount,2.317,0,.1,.012)
 const cable=new T.CatmullRomCurve3([V(mount,3.06,0),V(mount,3.31,-.17),V(mount,3.32,-.86),V(mount,3.12,-1.02)])
 mesh(world,rubber,new T.TubeGeometry(cable,30,.028,9,false),0,0,0)
 box(world,steel,mount,2.03,-.73,.13,.09,.53)
 for(let [r,y,m] of [[.547,2.08,graphite],[.53,2.012,lamp],[.53,1.979,lamp]]){
  mesh(world,m,new T.TorusGeometry(r,m===graphite?.068:.034,12,64),mount,y,0).rotation.x=Math.PI/2
 }
 const beamMat=new T.MeshBasicMaterial({color:0x69f5ff,transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide})
 mesh(world,beamMat,new T.CylinderGeometry(.49,.8,1.02,32,1,true),mount,1.46,0)
 const led=add(world,new T.PointLight(0x9efaff,3,2.7),mount,1.8,0)
 // Side reject cylinder, slide and collection tray
 const gate=1.28
 box(world,graphite,gate,.89,-1.45,.69,.33,.94,.04)
 box(world,amber,gate,.93,-1.28,.54,.244,.62,.034)
 const piston=cyl(world,steel,gate,.91,-.83,.066,1);piston.rotation.x=Math.PI/2
 const blade=box(world,amber,gate,.92,-.66,1.1,.25,.084,.02)
 cyl(world,graphite,2.45,1,-.8,.045,.56);cyl(world,signal,2.45,1.38,-.8,.079,.22)
 const slide=box(world,steel,gate,.49,1.31,1.6,.068,1.36);slide.rotation.x=.367
 for(let s of [-1,1])box(world,amber,gate+s*.78,.567,1.34,.05,.1,1.35).rotation.x=.367
 box(world,graphite,gate,.122,2.22,1.7,.236,1.16,.03)
 for(let s of [-1,1])box(world,amber,gate+s*.82,.29,2.23,.065,.25,1.1)
 box(world,amber,gate,.27,2.77,1.68,.24,.065)
 const carrier=new T.Group();world.add(carrier)
 const tex=new T.CanvasTexture(raw);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 box(carrier,graphite,0,.07,0,1.43,.14,.89,.03)
 const face=mesh(carrier,new T.MeshBasicMaterial({map:tex}),new T.PlaneGeometry(1.39,.83),0,.143,0);face.rotation.x=-Math.PI/2
 box(carrier,signal,0,.072,.449,1.25,.046,.012)
 const incoming=carrier.clone()
 const incomingCanvas=makeCanvas(),incomingTex=new T.CanvasTexture(incomingCanvas)
 incomingTex.colorSpace=T.SRGBColorSpace
 incoming.children[1].material=new T.MeshBasicMaterial({map:incomingTex})
 incoming.children[2].material=steel
 world.add(incoming)
 // Brushed steel, base plates and frame lighting
 const black=metal(0x0d1620),dark=metal(0x253647),yellow=metal(0xffbc1a),white=lit(0xb9fbff)
 const floor=mesh(world,new T.ShadowMaterial({opacity:.42}),new T.PlaneGeometry(32,32),0,-.004,0)
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
 const key=add(world,new T.DirectionalLight(0xfff4df,1.6),-3,7,3)
 key.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.008;key.shadow.bias=-.00025
 Object.assign(key.shadow.camera,{near:.1,far:18,left:-4.5,right:4.5,top:4.5,bottom:-4.5})
 for(const o of world.children)if(o.isMesh&&o!==floor&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}
 for(const x of [-2.75,-.62,2.72]){
  box(world,dark,x,.19,0,.13,.11,1.27)
  for(const z of [-.66,.66]){box(world,steel,x,.28,z,.14,.042,.165);box(world,yellow,x,.14,z,.136,.038,.16)}
 }
 for(const s of [-1,1]){
  box(world,black,0,.486,s*.74,6.35,.096,.117)
  box(world,cyan,0,.495,s*.804,6.19,.013,.011)
  box(world,graphite,0,.34,s*.62,5.6,.095,.086)
  for(let x of [-2.94,2.94]){
   box(world,amber,x,.62,.807,.42,.18,.034,.012)
   for(let j=-1;j<2;j++)box(world,black,x+.11*j,.62,.828,.055,.162,.012).rotation.z=-.45
  }
  for(let j=0;j<4;j++){
   box(world,steel,mount+s*.263,2.91-j*.055,0,.022,.024,.33)
   box(world,black,gate+s*.782,.36+j*.062,1.941-j*.158,.056,.015,.07).rotation.x=.367
  }
 }
 for(let z of [-.29,-.1,.1,.29])box(world,steel,3.144,.645,z,.04,.014,.06)
 for(let x of [-3.14,3.14]){
  cyl(world,black,x,.63,.824,.104,.066).rotation.x=Math.PI/2
  cyl(world,steel,x,.63,.866,.062,.028).rotation.x=Math.PI/2
 }
 box(world,graphite,gate,.53,-1.56,.72,.64,.53,.02)
 box(world,black,gate,.1,-1.56,.88,.2,.72,.016)
 for(const x of [1.11,1.45])cyl(world,steel,x,1.044,-1.4,.028,.054)
 box(world,black,mount,.08,-1.02,.65,.16,.55,.025)
 for(let j=0;j<5;j++)box(world,steel,mount,1.2+.18*j,-.85,.08,.03,.018)
 for(let j=0;j<6;j++)box(world,graphite,mount-.165+j*.066,3.099,.094,.029,.027,.255,.01)
 for(let j=0;j<5;j++)cyl(world,steel,mount,2.42+j*.029,0,.158,.011)
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128
 const g=glowCanvas.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64)
 r.addColorStop(0,'#ffffffcc');r.addColorStop(.25,'#ffffff55');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128)
 const glowMap=new T.CanvasTexture(glowCanvas)
 function halo(x,y,z,w,h,color){
  const a=add(world,new T.Sprite(new T.SpriteMaterial({color,map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false})),x,y,z)
  a.scale.set(w,h,1);return a
 }
 const aura=halo(mount,2,.23,2.1,.95,0x55ecff),beacon=halo(2.45,1.4,-.8,.92,.92,0x99ffaa)
 const sweep=box(world,white,mount,.917,0,1.36,.007,.023)
 const streak=halo(mount,.92,0,1.95,.28,0x34e9ff)
 // The raised inserts share the slot layout and colour of the inspected image.
 const kits=[carrier,incoming].map(p=>recipe.map((_,i)=>{
  const x=(i%4-1.5)*.325,z=i<4?-.166:.166
  const cap=box(p,metal(0xffffff),x,.189,z,.238,.087,.199,.018)
  for(const a of [-1,1])box(cap,steel,a*.073,.043,0,.027,.009,.096,.003)
  return cap
 }))
 // A fixed exit plane lets the part roll off the line at its actual size.
 renderer.localClippingEnabled=true
 const exit=[new T.Plane(V(-1,0,0),3.2)]
 carrier.traverse(o=>{
  if(!o.isMesh)return
  if(o.material===steel||o.material===graphite)o.material=o.material.clone()
  o.material.clippingPlanes=exit
 })
 function paintKit(kit,c){
  const data=c.getContext('2d').getImageData(0,0,600,350).data
  kit.forEach((cap,i)=>{
   const [x,y]=slot(i),n=(y*600+x)*4,top=Math.max(data[n],data[n+1],data[n+2])
   cap.visible=top>30;cap.material.color.setRGB(data[n]/255,data[n+1]/255,data[n+2]/255,T.SRGBColorSpace)
  })
 }
 const ns='http://www.w3.org/2000/svg',lines=document.createElementNS(ns,'svg')
 lines.setAttribute('aria-hidden','true');stage.append(lines)
 let showLabels=true
 $('labels').onclick=()=>{showLabels=!showLabels;$('labels').setAttribute('aria-pressed',showLabels);dirty=true}
 const labels=[['Camera',V(-.85,2.99,.1),-1,-.045],['Ring light',V(-1.13,2.02,.12),-1,.04],['Reject gate',V(gate,1.06,-1.38),1,-.18],['Reject bin',V(2.07,.3,2.63),1,-.045]].map(([name,v,d,dy])=>{
  const el=document.createElement('div');el.className='marker';el.textContent=name;stage.append(el)
  const link=document.createElementNS(ns,'path');link.setAttribute('stroke','#82e6f5');link.setAttribute('stroke-width','1');lines.append(link)
  const pin=document.createElementNS(ns,'circle');pin.setAttribute('r','2.6');pin.setAttribute('fill','#82f8ff');lines.append(pin)
  return {el,v,d,dy,link,pin}
 })
 function sync(){
  const original=ctx.getImageData(0,0,600,350)
  incomingCanvas.getContext('2d').putImageData(capture(show>=0?(tourParts[show+1]||'good'):sequence[(log.length+1)%sequence.length],80),0,0)
  ctx.putImageData(original,0,0)
  paintKit(kits[0],raw);paintKit(kits[1],incomingCanvas)
  aura.material.opacity=current.light*.004
  beacon.material.color.set(status[current.decision])
  incomingTex.needsUpdate=true;tex.needsUpdate=true;signal.color.set(status[current.decision])
  led.intensity=current.light*.036;lamp.color.setScalar(.03+current.light*.016)
  beamMat.opacity=current.light*.0013;dirty=true
 }
 function render(){
  if(!running&&!dirty)return
  const layout=dirty
  if(layout)fit()
  dirty=false
  const a=Math.max(0,(clock-1.85)/1.52),reject=current.decision==='REJECT'
  const travel=reject?Math.min(gate-mount,a*1.77):a*1.77
  carrier.position.set(mount+travel,.75,0);carrier.rotation.x=0
  const push=reject?Math.max(0,Math.min(1,(a-1.07)*2.3,(2.16-a)*2.2)):0
  blade.position.z=-.66+push*1.33;piston.scale.y=.33+push*1.33;piston.position.z=-.838+push*.665
  if(reject&&a>1.07){
   const z=Math.min(2.22,Math.max(0,(a-1.07)*2.43-.14))
   carrier.position.z=z;carrier.position.y=.75-Math.min(.506,Math.max(0,z-.75)*.39)
   carrier.rotation.x=z>.75&&z<2?.36:0
  }
  carrier.visible=carrier.position.x<3.92
  incoming.position.set(-2.42+1.82*Math.min(1,a/1.07),.75,0)
  stripes.forEach((s,i)=>s.position.x=-3.1+((i*.275+Math.min(travel,1.88))%6.22))
  sweep.visible=streak.visible=running&&clock<1.2
  sweep.position.y=streak.position.y=1.002
  sweep.position.z=streak.position.z=-.4+clock*.67
  beacon.material.opacity=running&&reject?.75+.23*Math.sin(clock*7):.48
  renderer.render(world,camera)
  if(layout){
   const w=stage.clientWidth,h=stage.clientHeight
   for(const {el,v,d,dy,pin,link} of labels){
    const u=v.clone().project(camera),x=(u.x+1)*w*.5,y=(1-u.y)*h*.5
    el.hidden=!showLabels||Math.abs(orbit.getAzimuthalAngle()+.36)>.54||Math.abs(orbit.getPolarAngle()-1.1)>.48||h<175
    link.style.display=pin.style.display=el.hidden?'none':''
    if(el.hidden)continue
    const dir=w<590&&v.z>2?-1:d,half=el.offsetWidth/2,px=Math.max(half+5,Math.min(w-half-5,x+dir*(w*.09+half))),py=Math.max(15,Math.min(h-15,y+(dir!==d?15:h*dy)))
    el.style.left=px+'px';el.style.top=py+'px'
    link.setAttribute('d','M'+x+' '+y+' L'+(x+dir*Math.min(24,w*.035))+' '+py+' H'+px)
    pin.setAttribute('cx',x);pin.setAttribute('cy',y)
   }
  }
 }
 return {sync,render,home}
}
try{sceneView=buildCell()}catch(e){$('fallback').hidden=false;$('home').style.display=$('labels').style.display='none';console.warn('3D preview unavailable',e.message)}
stats();preview()
let last=performance.now()
function loop(now){
 const dt=Math.min(.2,(now-last)/1000);last=now
 frame(dt);sceneView?.render();requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
