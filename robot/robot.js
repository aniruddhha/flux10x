(() => {
"use strict";
const {T,OrbitControls,RoundedBoxGeometry,mergeGeometries}=Factory3D;



const $=id=>document.getElementById(id),view=$('view'),V=(...a)=>new T.Vector3(...a),pi=Math.PI,D=pi/180
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.03,80)
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(error){document.querySelector("main").innerHTML="<section><h2>3D graphics unavailable</h2><p>Open this file in a WebGL browser with hardware acceleration enabled.</p></section>";$("state").textContent="WebGL unavailable";throw error}
const cv=renderer.domElement;view.prepend(cv);renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xf0f3f5);scene.fog=new T.FogExp2(0xf0f3f5,.043)
const orbit=new OrbitControls(cam,cv);orbit.enableDamping=true;orbit.maxPolarAngle=pi*.49;orbit.minDistance=1.1;orbit.maxDistance=16
const mat=(color,metalness=.1,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness})
const yellow=mat(0xffbb00,.16,.31),gold=mat(0xe89800),ink=mat(0x22262c,.38),black=mat(0x101319,.18),steel=mat(0xabb5c0,.6,.28),grey=mat(0x56616c,.45),blue=mat(0x1267f4,.2),white=mat(0xe2e7ec,.29)
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(...a)=>add(a.shift(),new T.Group(),...a)
function mesh(p,g,m,...a){const o=add(p,new T.Mesh(g,m),...a);o.castShadow=o.receiveShadow=true;return o}
const box=(p,m,x,y,z,w,h,d,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
function cyl(p,m,x,y,z,r,h,axis='y',r2=r,n=56){let o=mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z);if(axis==='z')o.rotation.x=pi/2;if(axis==='x')o.rotation.z=-pi/2;return o}
function bolts(p,x,y,z,r,n,s=.017,axis='z',m=steel){
 for(let i=0;i<n;i++){let a=2*pi*i/n,u=r*Math.cos(a),v=r*Math.sin(a);cyl(p,m,x+u,y+(axis==='z'?v:0),z+(axis==='y'?v:0),s,s*.7,axis,s,6)}
}
function shell(p,m,pts,d,z=0,b=.025){const shape=new T.Shape(pts.map(a=>new T.Vector2(...a)));return mesh(p,new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:4,steps:1}),m,0,0,z-d/2+b)}
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function label(p,text,x,y,z,w,h,color='#1c2025',floor=false,bg=''){
 let map=texture(768,160,(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.font='900 130px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H*.55,W*.94)})
 let o=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),x,y,z);if(floor)o.rotation.x=-pi/2;return o
}
function hose(p,pts,r,m=black){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),42,r,12,false),m)}
const sun=add(scene,new T.DirectionalLight(0xfff8e9,2.42),3,7,4)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3.8,right:3.8,top:3.8,bottom:-3.8,near:.1,far:16});sun.shadow.normalBias=.005;sun.shadow.bias=-.00022;sun.shadow.radius=4
add(scene,new T.HemisphereLight(0xf4f8ff,0xd7d8df,1.65));add(scene,new T.DirectionalLight(0xe4efff,1.8),-3,4,-5)
const ground=mesh(scene,new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.18}),0,.0005,0);ground.rotation.x=-pi/2;ground.castShadow=false
const grid=new T.GridHelper(50,125,0xaab5bf,0xaab5bf);grid.material.transparent=true;grid.material.opacity=.33;scene.add(grid)
const ao=texture(256,256,g=>{let a=g.createRadialGradient(128,128,5,128,128,128);a.addColorStop(0,'#142032aa');a.addColorStop(.6,'#14203244');a.addColorStop(1,'#14203200');g.fillStyle=a;g.fillRect(0,0,256,256)})
function shadow(p,x,y,z,w,d){let o=add(p,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false})),x,y,z);o.rotation.x=-pi/2;return o}
shadow(scene,0,.002,0,1.85,1.65)
const base=group(scene)
box(base,grey,0,.045,0,.96,.09,.89,.038);box(base,ink,0,.102,0,.84,.045,.8,.02)
for(let x of [-.404,.404])for(let z of [-.368,.368])cyl(base,steel,x,.1,z,.038,.03,'y',.038,6)
cyl(base,yellow,0,.157,0,.38,.075);bolts(base,0,.205,0,.343,12,.02,'y',ink)
cyl(base,yellow,0,.248,0,.29,.125,'y',.324);cyl(base,black,0,.32,0,.292,.04);cyl(base,steel,0,.346,0,.296,.014)
const waist=group(base,0,.35,0);cyl(waist,yellow,0,.055,0,.318,.11)
box(waist,yellow,-.04,.19,0,.53,.27,.54,.07)
box(waist,ink,-.287,.202,0,.145,.25,.38,.032)
for(let i=-2;i<=2;i++)box(waist,grey,-.362,.205,i*.052,.012,.165,.018,.005)
const H=.69,L=1.38,F=1.66,G=.54
const shoulder=group(waist,0,H-.35,0),elbow=group(shoulder,L),roll=group(elbow,.89),wrist=group(roll,F-.89),flange=group(wrist,.145),tcp=group(flange,G-.145)
function hub(p,x,r,depth,face=ink){
 cyl(p,yellow,x,0,0,r,depth,'z')
 for(let sign of [-1,1]){
 const plate=group(p,x,0,sign*depth/2);if(sign<0)plate.rotation.y=pi
 cyl(plate,gold,0,0,.007,r*.9,.018,'z');cyl(plate,ink,0,0,.024,r*.8,.026,'z');cyl(plate,face,0,0,.048,r*.72,.03,'z')
 bolts(plate,0,0,.067,r*.61,10,r*.059,'z',face===ink?steel:ink)
 cyl(plate,face,0,0,.068,r*.51,.014,'z');cyl(plate,face===ink?grey:gold,0,0,.077,r*.25,.01,'z')
 }
}
shell(shoulder,yellow,[[0,-.23],[.24,-.21],[.45,-.143],[1.21,-.137],[1.4,-.162],[1.4,.167],[1.18,.154],[.36,.187],[.17,.235],[0,.227]],.366)
shell(shoulder,gold,[[.32,-.118],[1.12,-.081],[1.1,.09],[.35,.12]],.012,.185,.005)
shell(shoulder,yellow,[[.36,-.092],[1.08,-.06],[1.07,.063],[.38,.09]],.013,.193,.005)
hub(shoulder,0,.268,.59);hub(elbow,0,.227,.48,yellow)
box(shoulder,ink,.71,.206,-.11,.77,.114,.19,.03)
for(let i=0;i<7;i++)box(shoulder,grey,.446+.027*i,.267,-.11,.012,.014,.164)
label(shoulder,'▲  06',.70,0,.201,.26,.078,'#222',false,'#ffce23')
shell(elbow,yellow,[[-.08,-.16],[.28,-.177],[.73,-.13],[.88,-.117],[.88,.122],[.37,.185],[-.08,.16]],.38)
box(elbow,ink,-.24,.036,-.035,.36,.29,.32,.048);box(elbow,yellow,-.24,.045,-.033,.33,.31,.34,.05)
box(elbow,ink,-.425,.042,-.03,.051,.247,.27,.016)
box(elbow,ink,.435,.189,-.055,.45,.089,.19,.025)
label(elbow,'AX-6',.518,.008,.192,.47,.139)
for(let i=0;i<3;i++)box(elbow,ink,.764+i*.028,0,.193,.012,.099,.007).rotation.z=-.32
cyl(elbow,yellow,.87,0,0,.171,.155,'x');cyl(elbow,black,.972,0,0,.159,.052,'x');cyl(roll,steel,.116,0,0,.16,.023,'x')
cyl(roll,yellow,.35,0,0,.117,.46,'x',.16)
for(let i of [.155,.53])cyl(roll,gold,i,0,0,i<.3?.16:.127,.019,'x')
box(roll,yellow,.653,0,0,.26,.217,.243,.034);hub(wrist,0,.135,.261)
cyl(wrist,yellow,.112,0,0,.097,.11,'x');cyl(flange,black,.046,0,0,.098,.049,'x');cyl(flange,steel,.085,0,0,.105,.036,'x')
box(flange,ink,.157,0,0,.12,.34,.149,.021);box(flange,grey,.17,0,.076,.073,.255,.013,.007)
box(flange,mat(0x16edbe),.17,0,.084,.018,.085,.006)
let fingers=[-1,1].map(s=>{let f=group(flange,.21);box(f,steel,.074,0,0,.164,.04,.102,.007);box(f,black,.146,-s*.017,0,.094,.024,.11,.005);for(let x of [.037,.083])cyl(f,ink,x,0,.052,.01,.008,'z');return f})
for(let s of [-1,1]){
 hose(shoulder,[[.08,.18,s*.17],[.33,.32,s*.17],[1.11,.3,s*.17],[1.4,.31,s*.16],[1.58,.208,s*.14],[1.49,.09,s*.11]],.033)
 hose(elbow,[[-.24,.14,.075],[-.2,.32,.08],[.09,.352,.088],[.41,.264,.055],[.76,.218,.052],[.844,.13,.035]].map(([x,y,z])=>[x,y,z*s]),.022)
}
for(let x of [.44,.97])box(shoulder,ink,x,.261,0,.066,.143,.404,.02)
hose(waist,[[-.32,.21,.14],[-.46,.31,.164],[-.42,.52,.133],[-.21,.45,.14]],.038)
const A=[1.28,-.64,.49],B=[1.77,.72,.49],start=[1.28,-.64,1.16]
function station([x,y],name){
 const p=group(scene,x,0,-y);shadow(p,0,.002,0,1.34,1.3)
 box(p,ink,0,.034,0,.69,.068,.66,.024);box(p,grey,0,.156,0,.55,.234,.53,.035)
 box(p,ink,0,.286,0,.683,.062,.663,.018);box(p,steel,0,.333,0,.72,.045,.7,.015)
 box(p,ink,0,.358,0,.48,.012,.47,.009)
 for(let a of [-1,1])for(let b of [-1,1]){
 cyl(p,ink,.304*a,.358,.29*b,.021,.01,'y',.021,6)
 box(p,yellow,.195*a,.366,.216*b,.064,.006,.012);box(p,yellow,.222*a,.366,.19*b,.012,.006,.064)}
 label(p,name,0,.158,.267,.345,.084,'white')
}
station(A,'01  PICK');station(B,'02  PLACE')
const part=group(scene);box(part,blue,0,0,0,.25,.25,.25,.019)
for(let s of [-1,1])box(part,ink,0,s*.076,.125,.192,.009,.004)
label(part,'K-01',0,0,.127,.154,.047,'white')
const spot=shadow(scene,0,.369,0,.56,.56)
const icons={full:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',home:'M3 10l9-8 9 8v11h-7v-7h-4v7H3Z',play:'M6 4l13 8-13 8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',loop:'M3 11V9a4 4 0 0 1 4-4h13l-3-3m0 6 3-3M21 13v2a4 4 0 0 1-4 4H4l3 3m0-6-3 3',iso:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10',top:'M4 4h16v16H4ZM8 12h8m-4-4v8',front:'M3 5h18v14H3Zm0 10h18',path:'M5 18C-2 5 22 20 18 6M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0',plus:'M12 5v14M5 12h14',minus:'M5 12h14'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
for(let k of ['full','home','loop','reset'])$(k).innerHTML=icon(k)+$(k).innerHTML
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>notify('Fullscreen unavailable'))
let cameraMode='iso'
function preset(mode){
 cameraMode=mode;const a=view.clientWidth/view.clientHeight,mobile=innerWidth<=720
 const center=V(.52,mobile?1.1:1.05,0),dist=Math.max(mobile?7.65:7.16,6.85/a)
 orbit.target.copy(center);cam.position.copy(center).addScaledVector(({iso:V(.19,.36,1),top:V(0,1,.001),front:V(0,.055,1)})[mode].normalize(),dist)
 orbit.update()
}
function resize(){let w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.setViewOffset(w,h,0,h*(innerWidth<=720?-.025:.055),w,h);cam.updateProjectionMatrix();preset(cameraMode)}
new ResizeObserver(()=>{dirty=true;resize()}).observe(view);resize()
const P=([x,y,z])=>V(x,z,-y)
const keys=[[0,start,0,'Approach'],[1.7,A,0,'Grip'],[2.3,A,1,'Lift'],[3.8,[1.28,-.64,1.03],1,'Transfer'],[6.2,[1.77,.72,1.03],1,'Lower'],[7.8,B,1,'Release'],[8.4,B,0,'Retract'],[9.8,[1.77,.72,1.1],0,'Return'],[12,start,0,'Complete']]
const path=new T.Line(new T.BufferGeometry().setFromPoints(keys.map(k=>P(k[1]))),new T.LineDashedMaterial({color:0x2674ec,dashSize:.045,gapSize:.028,depthTest:false,transparent:true,opacity:.8}));path.computeLineDistances();path.visible=false;scene.add(path)
for(let [k,title] of Object.entries({iso:'Reset 3D view',top:'Top view',front:'Front view',minus:'Zoom out',plus:'Zoom in',path:'Toggle tool path'})){
 const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.innerHTML=icon(k);document.querySelector('nav').append(b)
 b.onclick=()=>{if(k==='path'){dirty=true;path.visible=!path.visible;b.classList.toggle('active',path.visible)}else if(['plus','minus'].includes(k)){cam.position.sub(orbit.target).multiplyScalar(k==='plus'?.83:1.2).add(orbit.target);orbit.update()}else preset(k)}
}
const joints=[['Base',-180,180],['Shoulder',-50,155],['Elbow',-165,45],['Wrist roll',-180,180],['Wrist pitch',-145,145],['Tool rotation',-360,360]],cart=[['Forward',-2200,2200],['Lateral',-2200,2200],['Height',160,2200]]
let q,pos,grip=0,held=false,t=0,playing=false,manual=false,loop=false,tool=false,rows=[],timer,transition=null
function notify(msg){$('notice').textContent=msg;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,2400)}
function solve([x,y,z]){
 let a=Math.atan2(y,x),r=Math.hypot(x,y),h=z+G-H,c=(r*r+h*h-L*L-F*F)/(2*L*F)
 if(Math.abs(c)>1||r<.42)return null
 let e=-Math.acos(c),s=Math.atan2(h,r)-Math.atan2(F*Math.sin(e),L+F*Math.cos(e))
 const angles=[a,s,e,0,-pi/2-s-e,a].map(v=>v/D)
 return angles.every((v,i)=>v>=joints[i][1]&&v<=joints[i][2])?angles:null
}
const target=group(scene)
for(let r of [.205,.221]){
 let ring=mesh(target,new T.TorusGeometry(r,.006,8,64),new T.MeshBasicMaterial({color:0x177cff,depthTest:false,transparent:true,opacity:.85}));ring.rotation.x=pi/2;ring.castShadow=false;ring.renderOrder=9
}
function setPose(angles,g){
 dirty=true;q=angles;grip=g
 ;[waist.rotation.y,shoulder.rotation.z,elbow.rotation.z,roll.rotation.x,wrist.rotation.z,flange.rotation.x]=q.map(v=>v*D)
 fingers.forEach((f,i)=>f.position.y=(2*i-1)*(.205-.051*g))
 const v=tcp.getWorldPosition(V());pos=[v.x,-v.z,v.y];target.position.copy(v);target.visible=tool&&!playing&&!transition&&!replay
 if(held)part.updateWorldMatrix(true,false)
 const loc=part.getWorldPosition(V());spot.position.x=loc.x;spot.position.z=loc.z;spot.material.opacity=Math.max(0,1-(loc.y-.49)*2)
 $('xyz').innerHTML=['X','Y','Z'].map((k,i)=>'<span>'+k+' '+Math.round(pos[i]*1000)+'</span>').join('')+' mm'
 $('closeGrip').classList.toggle('active',g>.5);$('openGrip').classList.toggle('active',g<=.5)
 rows.forEach(([input,out],i)=>{let n=tool?1000*pos[i]:q[i];input.value=n;paint(input);out.textContent=tool?Math.round(n)+' mm':(+n.toFixed(1)).toFixed(1)+'°'})
}
function paint(i){i.style.setProperty('--p',100*(i.value-i.min)/(i.max-i.min)+'%')}
function status(){
 dirty=true
 $('state').textContent=playing?'Simulation running':manual?'Manual control':t===0?'Simulation ready':t===12?'Cycle complete':'Simulation paused'
 const playHTML=icon(playing?'pause':'play')+(playing?'Pause':!manual&&t>0&&t<12?'Resume':'Run cycle')
 if($('play').dataset.label!==playHTML){$('play').innerHTML=playHTML;$('play').dataset.label=playHTML}
 $('stage').textContent=manual?'Manual':t===0?'Ready':keys.filter(k=>k[0]<=t).at(-1)[3]
 $('time').textContent=t.toFixed(1)+' / 12 s';$('seek').value=t;paint($('seek'));target.visible=tool&&!playing&&!transition&&!replay
}
function cycle(n){
 stopReplay()
 t=n;manual=false;transition=null
 let i=keys.findIndex(k=>k[0]>=t);if(i<=0)i=1
 let [a,u,g]=keys[i-1],[b,v,h]=keys[i],f=(t-a)/(b-a);f=f*f*(3-2*f)
 let xyz=u.map((x,j)=>x+(v[j]-x)*f)
 scene.add(part);part.quaternion.identity();held=false;part.position.copy(P(t<2.3?A:t>7.8?B:xyz))
 setPose(solve(xyz),g+(h-g)*f);status()
}
function takeControl(){
 stopReplay()
 if(!manual&&t>=2.3&&t<=7.8){tcp.attach(part);held=true}
 playing=false;manual=true;transition=null;status()
}
function moveTo(x){
 const angles=solve(x)
 if(!angles){notify('Outside working range');setPose(q,grip);return}
 takeControl();setPose(angles,grip)
}
function panel(next){
 tool=next;$('joint').classList.toggle('active',!tool);$('tool').classList.toggle('active',tool);$('tip').hidden=!tool
 $('axes').replaceChildren()
 rows=(tool?cart:joints).map(([name,min,max],i)=>{
 let div=document.createElement('div');div.className='axis';div.innerHTML='<div class="row"><span class="mono">'+(tool?'XYZ'[i]:'J'+(i+1))+'</span>'+name+'<output></output></div><input aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+(tool?1:.1)+'">'
 $('axes').append(div);const input=div.lastChild
 input.oninput=()=>{let n=+input.value;if(tool){let x=pos.slice();x[i]=n/1000;moveTo(x)}else{takeControl();let a=q.slice();a[i]=n;setPose(a,grip)}}
 return [input,div.querySelector('output')]
 })
 setPose(q,grip)
}
$('joint').onclick=()=>panel(false);$('tool').onclick=()=>{if(playing)toggle();stopReplay();panel(true)}
$('closeGrip').onclick=()=>{takeControl();if(!held&&tcp.getWorldPosition(V()).distanceTo(part.position)<.045){tcp.attach(part);held=true;notify('Workpiece gripped')}setPose(q,1)}
$('openGrip').onclick=()=>{takeControl();if(held){scene.attach(part);held=false;part.quaternion.identity();part.position.y=[A,B].some(([x,y])=>Math.abs(part.position.x-x)<.29&&Math.abs(part.position.z+y)<.29)?.49:.126}setPose(q,0)}
function toggle(){if(manual||t===12)cycle(0);playing=!playing;status()}
$('play').onclick=toggle;$('loop').onclick=()=>{loop=!loop;$('loop').classList.toggle('active',loop);$('loop').setAttribute('aria-pressed',loop)}
$('seek').oninput=e=>{playing=false;cycle(+e.target.value)}
$('reset').onclick=()=>{playing=false;cycle(0);preset('iso')}
$('home').onclick=()=>{takeControl();transition={from:q,to:solve(start),elapsed:0};status()}
window.onkeydown=e=>{if(e.code==='Space'&&!['SELECT','BUTTON'].includes(e.target.tagName)){e.preventDefault();toggle()}}
const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0);let dragging=false
function point(e){let r=cv.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam);return ray.ray.intersectPlane(plane,V())}
cv.addEventListener('pointerdown',e=>{
 if(!target.visible)return;plane.constant=-pos[2];let v=point(e)
 if(v&&v.distanceTo(target.position)<.26){orbit.enabled=false;dragging=true;cv.setPointerCapture(e.pointerId);e.stopImmediatePropagation()}
},true)
cv.addEventListener('pointermove',e=>{if(dragging){let v=point(e);if(v)moveTo([v.x,-v.z,pos[2]])}})
for(let event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,()=>{dragging=false;orbit.enabled=true})
const poses=[]
let replay=null,dirty=true
orbit.addEventListener('change',()=>dirty=true)
function stopReplay(){
 if(!replay)return
 replay=null;$('replay').textContent='Replay';$('state').textContent='Manual control';target.visible=tool
}
function drawList(){
 $('points').replaceChildren()
 if(!poses.length)$('points').textContent='Move the arm and add at least two poses to replay your motion.'
 poses.forEach((pose,i)=>{
 const row=document.createElement('div');row.className='row'
 row.innerHTML='<button>Pose '+String(i+1).padStart(2,'0')+' · '+(pose.grip?'Closed':'Open')+'</button><button aria-label="Delete pose '+(i+1)+'">×</button>'
 row.firstChild.onclick=()=>{takeControl();setPose(pose.angles,grip);$(pose.grip?'closeGrip':'openGrip').click()}
 row.lastChild.onclick=()=>{stopReplay();poses.splice(i,1);drawList()}
 $('points').append(row)
 })
}
drawList()
$('teach').onclick=()=>{$('program').hidden=!$('program').hidden;$('teach').classList.toggle('active',!$('program').hidden)}
$('dismiss').onclick=()=>$('teach').click()
$('record').onclick=()=>{
 if(playing)toggle();stopReplay()
 poses.push({angles:q.map(v=>+v.toFixed(4)),grip:Math.round(grip)})
 drawList();$('points').scrollTop=$('points').scrollHeight
}
$('save').onclick=()=>{
 if(!poses.length)return notify('Add a pose first')
 const a=document.createElement('a');a.download='AX-6-poses.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({model:'flux10x AI Systems AX-6 simulation',units:'degrees J1–J6',grip:'0 open / 1 closed',poses},null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('replay').onclick=()=>{
 if(replay)return stopReplay()
 if(poses.length<2)return notify('Record at least two poses')
 takeControl();replay={i:0,elapsed:0,from:q};$('replay').textContent='Stop';$('state').textContent='Replaying poses';target.visible=false
}
function advance(dt){
 let r=replay,p=poses[r.i],f=Math.min(1,(r.elapsed+=dt*+$('speed').value)/1.5)
 f=f*f*(3-2*f)
 setPose(r.from.map((x,i)=>x+(p.angles[i]-x)*f),grip)
 if(f===1){
  if(p.grip!==grip){replay=null;$(p.grip?'closeGrip':'openGrip').click();replay=r;$('state').textContent='Replaying poses'}
  if(++r.i>=poses.length){stopReplay();return}
  r.elapsed=0;r.from=q
 }
}

cycle(0);panel(false)
let last=performance.now()
function frame(now){
 let dt=Math.min(.2,(now-last)/1000);last=now
 if(replay)advance(dt)
 if(transition){let a=transition,f=Math.min(1,(a.elapsed+=dt)/1.25);f=f*f*(3-2*f);if(f===1)transition=null;setPose(a.from.map((x,j)=>x+(a.to[j]-x)*f),grip)}
 if(playing){let n=t+dt*Number($('speed').value);if(n>=12){if(loop)n%=12;else{n=12;playing=false}}cycle(n)}
 orbit.update();if(dirty){renderer.render(scene,cam);dirty=false}requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

})();
