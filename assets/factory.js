(() => {
"use strict";
const {T,OrbitControls,RoundedBoxGeometry,mergeGeometries}=Factory3D;


const mode=document.body.dataset.demo;
document.body.insertAdjacentHTML('afterbegin',"<div id=\"app\"><div id=\"view\"></div><div id=\"shade\"></div>\n<header><a href=\"index.html\" class=\"brand\"><img alt=\"\" src=\"assets/flux10x-logo.svg\"><div>flux10x <span>AI Systems</span><small>machine to meaning</small></div></a>\n<nav><button id=\"tour\" aria-label=\"Start guided tour\"></button><button class=\"circle\" id=\"sound\" title=\"Toggle factory sound\" aria-label=\"Toggle factory sound\"></button><button class=\"circle\" id=\"motion\" title=\"Pause animation\" aria-label=\"Pause animation\"></button><button class=\"circle\" id=\"full\" title=\"Full screen\" aria-label=\"Full screen\"></button></nav></header>\n<div id=\"warning\" hidden>3D unavailable \u00b7 Open the robot simulator below</div>\n<section><div id=\"tag\" class=\"tag\"></div><h1 id=\"name\"></h1><p id=\"desc\"></p><a id=\"launch\"></a>\n<div id=\"controls\" hidden><div class=\"row\"><span id=\"variable\"></span><output id=\"value\"></output></div><input type=\"range\" id=\"setting\" min=\"1\" max=\"10\" value=\"5\"><div id=\"message\"></div><div class=\"row\"><button id=\"run\"></button><button id=\"reset\">Reset</button><button id=\"exit\">\u2190 Factory</button></div></div></section>\n<div id=\"help\"></div><footer><div id=\"cards\"></div><div id=\"arrows\" class=\"row\"><div id=\"count\"></div><button id=\"prev\" class=\"circle\" aria-label=\"Previous station\"></button><button id=\"next\" class=\"circle\" aria-label=\"Next station\"></button></div></footer></div>\n");
const $=id=>document.getElementById(id),view=$('view'),V=(...a)=>new T.Vector3(...a),pi=Math.PI,D=pi/180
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
const ao=texture(256,256,g=>{let a=g.createRadialGradient(128,128,5,128,128,128);a.addColorStop(0,'#142032aa');a.addColorStop(.6,'#14203244');a.addColorStop(1,'#14203200');g.fillStyle=a;g.fillRect(0,0,256,256)})
function shadow(p,x,y,z,w,d){let o=add(p,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false})),x,y,z);o.rotation.x=-pi/2;return o}

const items=window.stations, total=items.length,fmt=i=>String(i+1).padStart(2,'0'),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.04,85)
const basic=color=>new T.MeshBasicMaterial({color,fog:false}),cyan=basic(0x61faff),lamp=basic(0xffffff),amber=basic(0xffb94a),dark=mat(0x111d29),rail=mat(0x394656),orange=mat(0xff9307),signal=basic(0x51ffab),red=basic(0xff4839)
const glowMap=texture(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.18,'#ffffff63');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)})
function glow(p,x,y,z,w,h,color=0x26dfff,opacity=.38){const o=add(p,new T.Sprite(new T.SpriteMaterial({fog:false,map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);o.scale.set(w,h,1);return o}
function batch(p){
 const map=new Map();p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{if(!o.isMesh||o.material.transparent)return;let a=map.get(o.material)||[];a.push(o);map.set(o.material,a)})
 for(let [m,objs] of map){if(objs.length<2)continue
 let geo=mergeGeometries(objs.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))))
 objs.forEach(o=>o.removeFromParent());mesh(p,geo,m)
 }}
function robot(scene){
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
const P=([x,y,z])=>V(x,z,-y)
const keys=[[0,start,0,'Approach'],[1.7,A,0,'Grip'],[2.3,A,1,'Lift'],[3.8,[1.28,-.64,1.03],1,'Transfer'],[6.2,[1.77,.72,1.03],1,'Lower'],[7.8,B,1,'Release'],[8.4,B,0,'Retract'],[9.8,[1.77,.72,1.1],0,'Return'],[12,start,0,'Complete']]
const joints=[['Base',-180,180],['Shoulder',-50,155],['Elbow',-165,45],['Wrist roll',-180,180],['Wrist pitch',-145,145],['Tool rotation',-360,360]],cart=[['Forward',-2200,2200],['Lateral',-2200,2200],['Height',160,2200]]
function solve([x,y,z]){
 let a=Math.atan2(y,x),r=Math.hypot(x,y),h=z+G-H,c=(r*r+h*h-L*L-F*F)/(2*L*F)
 if(Math.abs(c)>1||r<.42)return null
 let e=-Math.acos(c),s=Math.atan2(h,r)-Math.atan2(F*Math.sin(e),L+F*Math.cos(e))
 const angles=[a,s,e,0,-pi/2-s-e,a].map(v=>v/D)
 return angles.every((v,i)=>v>=joints[i][1]&&v<=joints[i][2])?angles:null
}
for(let p of [waist,shoulder,elbow,roll,wrist,flange]){let stat=group(p);for(let o of [...p.children])if(o.isMesh||o.userData.batch)stat.add(o);batch(stat)}
scene.position.x=-.46
return t=>{
 let n=(t+9.93)%12,i=Math.max(1,keys.findIndex(k=>k[0]>=n)),[a,u,g]=keys[i-1],[b,v,h]=keys[i],f=(n-a)/(b-a);f=f*f*(3-2*f)
 let xyz=u.map((x,j)=>x+(v[j]-x)*f)
 ;[waist.rotation.y,shoulder.rotation.z,elbow.rotation.z,roll.rotation.x,wrist.rotation.z,flange.rotation.x]=solve(xyz).map(v=>v*D)
 fingers.forEach((p,j)=>p.position.y=(2*j-1)*(.205-.051*(g+(h-g)*f)))
 part.position.copy(P(n<2.3?A:n>7.8?B:xyz))
}}
function vision(p){
 let frame=group(p)
 for(let s of [-1,1]){
 box(frame,rail,0,.67,s*.46,3.32,.19,.08,.015)
 for(let x of [-1.38,1.38]){box(frame,steel,x,.32,s*.4,.105,.64,.105);box(frame,ink,x,.048,s*.4,.23,.096,.22)}
 box(frame,white,0,1.29,s*.55,.24,1.43,.13,.03)
 box(frame,ink,0,1.28,s*.625,.19,1.22,.02);box(frame,cyan,0,1.28,s*.64,.025,1.01,.014)
 }
 for(let x=-1.57;x<1.6;x+=.123)cyl(frame,steel,x,.71,0,.057,.85,'z',.057,16)
 box(frame,white,0,2.05,0,.51,.28,1.26,.045);box(frame,ink,0,2.06,.63,.46,.2,.03);label(frame,'VISION',0,2.06,.651,.38,.1,'white')
 cyl(frame,ink,0,1.8,0,.148,.24);cyl(frame,cyan,0,1.68,0,.135,.027)
 const scan=mesh(p,new T.PlaneGeometry(.74,.89),new T.MeshBasicMaterial({color:0x13ecff,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false}),0,1.23,0);scan.rotation.y=pi/2
 box(frame,cyan,0,.78,0,.023,.006,.8);glow(p,0,1.67,.1,.7,.7)
 const light=cyl(p,signal,0,2.34,0,.071,.24)
 box(frame,grey,.78,.2,.92,.74,.39,.6,.03);box(frame,ink,.78,.396,.92,.66,.01,.51)
 label(frame,'REJECT',.78,.23,1.224,.53,.127,'white')
 batch(frame)
 const parts=Array.from({length:5},()=>{let q=group(p);box(q,blue,0,0,0,.385,.18,.38,.025);let top=cyl(q,steel,0,.097,0,.135,.036);return [q,top]})
 return (time,k)=>{
 let m=time*.68,threshold=k*10,score=j=>[91,37,83,66,24,96,52,88,18,76][(j%10+10)%10],last=Math.floor(m),good=score(last)>=threshold
 light.material=good?signal:red
 parts.forEach(([q,top],i)=>{let j=Math.floor((m-i+2.5)/5)*5+i,d=m-j,bad=score(j)<threshold,drop=bad?Math.max(0,Math.min(1,(d-.65)/.8)):0;q.position.set(.68*(d-drop*.42),.866-.49*drop,drop*.96);q.visible=d<2.31&&d>-2.31&&drop<1;top.material=d<0?steel:bad?red:signal})
 return 'Score '+score(last)+'%   /   '+(good?'PASS':'REJECT')+'   ·   Part '+(last+1)
 }}
function cnc(p){
 let frame=group(p)
 box(frame,rail,0,.35,0,2.86,.68,1.64,.08);box(frame,white,0,.38,.813,2.74,.45,.044,.014)
 for(let side of [-1,1]){box(frame,white,side*1.24,1.42,-.17,.41,1.97,1.23,.042);box(frame,ink,side*1.24,1.55,.453,.31,1.55,.036);box(frame,cyan,side*1.24,1.54,.475,.025,1.35,.018)}
 box(frame,ink,0,1.51,-.714,2.18,1.92,.17);box(frame,white,0,2.39,-.1,2.9,.34,1.48,.053);box(frame,rail,0,2.39,.642,2.68,.21,.016)
 label(frame,'CNC  /  03',0,2.386,.66,.88,.153,'white')
 box(frame,lamp,0,2.202,.38,1.98,.028,.08);glow(frame,0,2.16,.35,2,.44)
 for(let i=0;i<9;i++)box(frame,steel,0,.72,i*.15-.53,2,.135,.122)
 box(frame,grey,0,.877,.1,1.6,.19,1.06,.02)
 const head=group(p);box(head,rail,0,1.97,0,.56,.57,.44,.024);cyl(head,steel,0,1.56,0,.17,.36);cyl(head,orange,0,1.42,0,.18,.09);cyl(head,ink,0,1.28,0,.074,.2);cyl(head,steel,0,1.08,0,.035,.21)
 const trail=mesh(p,new T.RingGeometry(.343,.399,128),cyan,0,.975,.1);trail.rotation.x=-pi/2;trail.scale.x=1.55
 batch(frame);return t=>{let f=t%1;head.position.set(.575*Math.cos(f*2*pi),0,.1-.371*Math.sin(f*2*pi));trail.geometry.setDrawRange(0,Math.floor(f*128)*6);return '100 mm path · Pass '+(1+Math.floor(t))+'   ·   '+Math.floor(f*100)+'% complete'}
}
const floorTex=texture(1024,1024,(g,w,h)=>{
 g.fillStyle='#344451';g.fillRect(0,0,w,h);let a=g.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){let v=Math.random()*19-9;for(let j=0;j<3;j++)a.data[i+j]+=v}
 g.putImageData(a,0,0);g.strokeStyle='#182733';g.lineWidth=4;g.strokeRect(0,0,w,h)
 for(let i=0;i<85;i++){g.strokeStyle='#84949f12';g.beginPath();g.moveTo(Math.random()*w,Math.random()*h);g.lineTo(Math.random()*w,Math.random()*h);g.stroke()}
});floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping;floorTex.repeat.set(32,18)
const floor=mesh(scene,new T.PlaneGeometry(96,54),new T.MeshStandardMaterial({map:floorTex,roughness:.32,metalness:.42}));floor.rotation.x=-pi/2
const building=group(scene)
const windows=texture(512,512,(g,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++){g.fillStyle='#101c27';g.fillRect(i*64,j*86,64,86);g.fillStyle='rgba(124,191,218,'+(.1+Math.random()*.26)+')';g.fillRect(i*64+3,j*86+3,58,80)}})
const glass=new T.MeshBasicMaterial({map:windows})
const bays=[],pitch=8
for(let i=-2;i<total+2;i++){
 let hall=group(building,i*pitch,0,0)
 for(let j=-3;j<=3;j++){
 let x=j*1.07
 box(hall,glass,x,2.23,-5.22,1.04,1.6,.07)
 for(let v of [-1,1])box(hall,rail,x+v*.49,2.29,-5.08,.042,1.29,.14)
 box(hall,lamp,x,2.74,-5.02,.93,.032,.045)
 glow(hall,x,2.74,-4.99,1.6,.42,0xa0e4ff,.6)
}
for(let j of [-3,-1,1,3]){
 box(hall,black,j,3.31,-3.55,1.94,.114,.3)
 box(hall,lamp,j,3.26,-3.4,1.81,.047,.12)
 glow(hall,j,3.25,-3.32,3.3,.45,0x78cfff,.65)
 glow(hall,j,3.25,-3.28,3.2,2.5,0x70ceff,.17)
}
for(let j of [-2.81,2.81]){
 box(hall,rail,j,1.48,-3.73,.143,2.96,.22)
 box(hall,cyan,j,1.49,-3.6,.028,2.77,.056)
 glow(hall,j,1.49,-3.54,.5,3.8,0x23dfff,.34)
}
box(hall,dark,0,4,-8,8,8,.24);box(hall,glass,0,4.35,-7.85,7.65,3.55,.08)
 box(hall,ink,0,6.68,0,8,.2,18)
 for(let x of [-4,0]){
 box(hall,rail,x,3.25,-4.55,.28,6.5,.36);box(hall,ink,x,3.25,-4.33,.42,6.5,.07)
 box(hall,orange,x,.56,-4.29,.43,1.1,.06)
 box(hall,rail,x,5.85,0,.18,.25,18)
 for(let j=-5;j<5;j++)box(hall,rail,x,5.46,j*1.8,.11,.12,2.04).rotation.x=j%2?.49:-.49
 box(hall,rail,x,5.01,0,.2,.16,18)
 for(let z of [-6,-2,2,6]){
 box(hall,ink,x,4.84,z,.35,.22,2.9);box(hall,lamp,x,4.715,z,.26,.04,2.79)
 }
 }
 for(let y of [3.25,3.52,3.8])cyl(hall,rail,0,y,-5,.073,8,'x',.073,12)
 for(let z of [-6,-3,0,3,6])box(hall,rail,0,5.99,z,8,.36,.23)
 box(hall,rail,0,2.94,-6.13,8,.19,2.62)
 for(let y of [3.43,3.83])box(hall,grey,0,y,-4.87,8,.044,.045)
 for(let x=-4;x<4;x++)box(hall,grey,x,3.37,-4.87,.04,.96,.04)
 for(let j=-3;j<=3;j++){
 let x=j*1.07;box(hall,rail,x,.91,-6,1,1.82,1.51);box(hall,ink,x,1.08,-5.23,.91,1.32,.06)
 for(let k=0;k<6;k++)box(hall,grey,x,1.09+k*.086,-5.19,.67,.033,.04)
 box(hall,j%3?cyan:amber,x+.33,.75,-5.18,.12,.035,.03)
 }
 for(let x of [-3.2,3.2]){
 box(hall,ink,x,1,-2.7,.81,2,.7);box(hall,rail,x,1.05,-2.34,.75,1.8,.036)
 box(hall,black,x,1.29,-2.313,.58,.4,.052);box(hall,cyan,x,1.37,-2.28,.35,.03,.02)
 for(let k=0;k<5;k++)box(hall,grey,x,.41+.054*k,-2.315,.57,.02,.022)
 cyl(hall,grey,x,2.16,-2.7,.026,.37);cyl(hall,signal,x,2.38,-2.7,.06,.18)
 }
 for(let z of [-3.6,2.34,2.54,5.6])box(hall,gold,0,.003,z,8,.005,.058)
 for(let x=-4;x<4;x+=.5)box(hall,white,x,.005,3.94,.26,.007,.039)
 if(i>=0&&i<total){
 label(hall,fmt(i),2.15,2.12,-4.98,1.68,.78,'#c0dbea',false,'#112332')
 box(hall,cyan,2.08,3.023,-4.145,2.55,.028,.04)
 glow(hall,2.1,3,-4,3,.29)
 }
}
batch(building)
function plc(p){
 const unit=window.buildPLC(p,true)
 p.scale.setScalar(.448)
 const animate=t=>unit.update({run:true,hz:42,pressure:3.2,flow:84,temp:30,level:72,amps:6.4,state:'RUN',fault:'',t})
 animate(0)
 batch(unit.cabinet)
 return animate
}
const models={robot,vision,cnc,plc}
for(let [i,item] of items.entries()){
 let bay=group(scene,i*pitch),deck=group(bay),model=group(bay,0,.221)
 shadow(bay,0,.009,0,7,5.8)
 box(deck,black,0,.071,0,4.48,.14,3.32,.055);box(deck,rail,0,.17,0,4.44,.1,3.29,.04)
 for(let s of [-1,1]){
 box(deck,cyan,0,.115,s*1.66,4.28,.02,.015);box(deck,cyan,s*2.24,.115,0,.014,.02,3.19)
 glow(deck,0,.1,1.68,5,.44,0x16e9ff,.26)
 for(let j=0;j<5;j++)box(deck,yellow,s*(1.39+j*.153),.225,1.48,.078,.009,.206).rotation.y=.49
 for(let z of [-1.47,1.47])for(let j=-5;j<=5;j++)cyl(deck,ink,j*.232,.224,z,.019,.01,'y',.019,6)
 }
 for(let j=-2;j<=2;j++)box(deck,dark,j*.82,.221,0,.007,.003,3.24)
 shadow(bay,0,.227,0,4,3)
 for(let j of [-1,1]){
 box(deck,cyan,j*2.15,.227,0,.017,.008,3.15)
 box(deck,cyan,0,.227,j*1.585,4.32,.008,.017)
 }
 batch(deck)
 const animate=(models[item.model]||cnc)(model)
 const fill=add(bay,new T.PointLight(0x61eaff,4,5),-1,2,-1.5)
 bays.push({bay,model,animate,fill,phase:0})
}
scene.background=new T.Color(0x081524);scene.fog=new T.FogExp2(0x122737,.069)
const key=add(scene,new T.DirectionalLight(0xfff4db,3.3),3,7,4)
add(scene,new T.DirectionalLight(0xbceaff,2.35),-3,4,-5)
add(scene,new T.HemisphereLight(0xe3f5ff,0x899bad,1.46))
const front=add(scene,new T.PointLight(0xffecd3,8,5),0,2.3,2.35)
const overhead=add(scene,new T.PointLight(0xabe8ff,24,10),0,3.8,.2)
const symbols={prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',launch:'M4 12h15m-6-6 6 6-6 6',tour:'M6 4l13 8-13 8Z',stop:'M5 5h14v14H5z',motion:'M8 5v14M16 5v14',sound:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',full:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',help:'M12 3v5m0-5-2 2m2-2 2 2M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3M12 16v5m-2-2 2 2 2-2'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+symbols[k]+'"/></svg>'
for(let k of ['prev','next','sound','full'])$(k).innerHTML=icon(k)
$('help').innerHTML=icon('help')+' Drag to look around'
let drag=null,index=0,tour=false,elapsed=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,demo=false,setting=5,audio,render,webgl=true
let X=0,angle=.28,tilt=.155,zoom=1,progress=1,from=0,ox=.28,oy=.155,startZoom=1
const buttons=items.map((item,i)=>{
 let b=document.createElement('button');b.innerHTML='<img alt=""><div><span class="label">Station '+fmt(i)+'</span><b></b></div>';b.querySelector('b').textContent=item.title;b.onclick=()=>{if(mode)location.href=new URL(item.url,document.baseURI).href;else choose(i)};$('cards').append(b);return b
})
function tourUI(){
 $('tour').innerHTML=icon(tour?'stop':'tour')+(tour?'Stop tour':'Guided tour');$('tour').setAttribute('aria-label',tour?'Stop guided tour':'Start guided tour')
}
function playUI(){
 $('motion').innerHTML=icon(paused?'tour':'motion');$('motion').title=paused?'Resume animation':'Pause animation';$('motion').setAttribute('aria-label',$('motion').title);$('run').textContent=paused?'Resume':'Pause'
}
const panel=document.createElement('dialog')
let panelTarget=0, panelShift=0, panelWidth=0
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
if(!mode){
 const actions=document.createElement('div')
 actions.id='stationActions'
 $('launch').before(actions)
 actions.append($('launch'))
 actions.insertAdjacentHTML('beforeend','<button id="explore" aria-haspopup="dialog" aria-controls="capPanel">Explore capabilities</button>')
 panel.id='capPanel'
 panel.setAttribute('aria-labelledby','capTitle')
 panel.innerHTML=`<div id="capHead"><span id="capLabel"></span>
  <button id="capClose" autofocus class="circle" aria-label="Close capabilities"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <div id="capBody"><h2 id="capTitle"></h2><div id="capQuestion"></div><div id="capGroups"></div></div>
 <div id="capFoot"><a id="capLaunch"></a></div>`
 document.body.append(panel)
 const measure=()=>{if(panel.open)panelWidth=panel.offsetWidth/innerWidth}
 new ResizeObserver(measure).observe(panel)
 const close=()=>{panel.close();panelTarget=0;$('app').classList.remove('reading');$('explore').focus({preventScroll:true})}
 $('capClose').onclick=close
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.onclick=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientY<r.top)close()
 }
 $('explore').onclick=()=>{
  const data=items[index].capabilities
  if(!data)return
  tour=false;tourUI()
  $('capLabel').textContent='Station '+fmt(index)+' / Capabilities'
  $('capTitle').textContent=data.title
  $('capQuestion').textContent=data.question
  $('capLaunch').href=items[index].url
  $('capLaunch').innerHTML=$('launch').innerHTML
  $('capGroups').replaceChildren()
  data.groups.forEach(([name,...points],i)=>{
   const h=document.createElement('h3'),trigger=document.createElement('button'),list=document.createElement('ul')
   list.id='capItems'+i
   trigger.textContent=name
   trigger.setAttribute('aria-controls',list.id)
   trigger.setAttribute('aria-expanded',i===0)
   list.hidden=i!==0
   for(const point of points){const li=document.createElement('li');li.textContent=point;list.append(li)}
   trigger.onclick=()=>{
    const expand=list.hidden
    for(const b of $('capGroups').querySelectorAll('button')){
     const shown=b===trigger&&expand
     b.setAttribute('aria-expanded',shown)
     $(b.getAttribute('aria-controls')).hidden=!shown
    }
    trigger.scrollIntoView({block:'nearest'})
    const body=$('capBody')
    if(expand&&list.getBoundingClientRect().bottom>body.getBoundingClientRect().bottom)
      body.scrollTop+=trigger.getBoundingClientRect().top-body.getBoundingClientRect().top
   }
   h.append(trigger);$('capGroups').append(h,list)
  })
  panel.showModal();measure();$('capBody').scrollTop=0
  $('app').classList.add('reading');panelTarget=1
 }
}

function choose(i,auto=false){
 drag=null;if(!auto)tour=false
 tourUI();elapsed=0;demo=false;$('app').classList.remove('working')
 index=(i+total)%total;let item=items[index];if(!mode)$('explore').hidden=!item.capabilities
 from=X;ox=angle;oy=tilt;startZoom=zoom;progress=paused?1:0;if(paused){X=index*pitch;angle=.28;tilt=.155;zoom=1}
 $('tag').textContent='Station '+fmt(index)+'  /  '+(item.model==='robot'?'Simulator':'Interactive demo')
 $('name').replaceChildren(item.heading[0]+' ',document.createElement('br'),item.heading[1])
 $('desc').textContent=item.description;$('controls').hidden=true;$('launch').hidden=false
 $('launch').innerHTML=(item.model==='robot'?'Launch simulator':'Try demo')+icon('launch');$('launch').href=item.url
 $('count').innerHTML=fmt(index)+' <span>/ '+String(total).padStart(2,'0')+'</span>'
 buttons.forEach((b,j)=>{b.classList.toggle('selected',j===index);b.setAttribute('aria-pressed',j===index)})
 let b=buttons[index];$('cards').scrollTo({left:b.offsetLeft-$('cards').offsetLeft-($('cards').clientWidth-b.clientWidth)/2,behavior:paused?'instant':'smooth'})
}
function enterDemo(){
 demo=true;$('app').classList.add('working');$('launch').hidden=true;$('controls').hidden=false
 setting=5;$('setting').value=5;$('setting').oninput();bays[index].phase=0;playUI()
}
$('setting').oninput=()=>{setting=+$('setting').value;let vis=items[index].model==='vision';$('variable').textContent=vis?'Acceptance threshold':'Feed rate';$('setting').setAttribute('aria-label',$('variable').textContent);$('value').textContent=vis?setting*10+'%':setting*120+' mm/min'}
$('reset').onclick=()=>bays[index].phase=0
$('exit').onclick=()=>location.href=new URL('index.html',document.baseURI).href
$('prev').onclick=()=>choose(index-1);$('next').onclick=()=>choose(index+1)
$('tour').onclick=()=>{tour=!tour;elapsed=0;if(tour){paused=false;playUI();choose(demo?index:index+1,true)}tourUI()}
$('motion').onclick=$('run').onclick=()=>{paused=!paused;playUI()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').hidden=true
$('sound').onclick=async()=>{
 if(!audio){
 audio=new AudioContext();const v=audio.createGain();v.gain.value=.027;v.connect(audio.destination)
 for(let hz of [49,50,98,151,245]){
 const o=audio.createOscillator();o.frequency.value=hz;o.connect(v);o.start()
 }
 const buf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
 for(let a=buf.getChannelData(0),i=0;i<a.length;i++)a[i]=Math.random()*2-1
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.frequency.value=650;noise.buffer=buf;noise.loop=true;noise.connect(filter);filter.connect(v);noise.start()
 await audio.resume()
 }else if(audio.state==='running')await audio.suspend();else await audio.resume()
 const playing=audio.state==='running';$('sound').innerHTML=icon(playing?'audio':'sound');$('sound').classList.toggle('on',playing)
}
window.onkeydown=e=>{if(panel.open)return;if(mode){if(e.key==='Escape')$('exit').click();return}if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')choose(index+1);if(e.key==='ArrowLeft')choose(index-1);if(e.key==='Escape')choose(index)}
tourUI();playUI()
const initial=mode?items.findIndex(item=>item.model===mode):0
choose(initial)
X=from=initial*pitch;progress=1
if(mode)enterDemo()
try{render=new T.WebGLRenderer({antialias:true,alpha:true})}catch{
 webgl=false;$('warning').hidden=false;buttons.forEach((b,i)=>{b.hidden=!items[i].url});for(let id of ['arrows','motion','tour','help'])$(id).style.display='none';window.onkeydown=null
}
if(webgl){
const cv=render.domElement;view.append(cv)
function thumbnails(){
 const back=scene.background,fog=scene.fog;scene.background=null;scene.fog=null
 render.setSize(260,196,false);building.visible=floor.visible=false;overhead.visible=false
 for(let [i,{model,bay,animate}] of bays.entries()){
 bays.forEach(a=>a.bay.visible=false);bay.visible=true
 for(let c of bay.children)c.visible=c===model
 animate(0,5)
 cam.aspect=260/196;cam.fov=32;cam.updateProjectionMatrix()
 cam.position.set(i*pitch+1.8,2.74,4.85);cam.lookAt(i*pitch+.19,1.37,0)
 render.render(scene,cam);buttons[i].firstChild.src=cv.toDataURL()
 for(let c of bay.children)c.visible=true
 }
 scene.background=back;scene.fog=fog;building.visible=floor.visible=overhead.visible=true
}
thumbnails()
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.008;key.shadow.bias=-.00025;Object.assign(key.shadow.camera,{left:-3.1,right:3.1,bottom:-3.1,top:3.1,near:1,far:16})
building.traverse(o=>o.castShadow=false);floor.castShadow=false
scene.add(key.target)
let mobile,ratio
function projectCamera(){
 const w=view.clientWidth,h=view.clientHeight
 const x=mobile?0:-.165+panelShift*(.165+panelWidth/2)
 const y=mobile?.193+panelShift*.09:-.036+panelShift*.036
 cam.setViewOffset(w,h,w*x,h*y,w,h)
}
function size(){
 let w=view.clientWidth,h=view.clientHeight;ratio=w/h;mobile=(w<=760||ratio<=1)&&h>510
 render.setPixelRatio(Math.min(1.55,devicePixelRatio,Math.sqrt(2100000/(w*h))));render.setSize(w,h,false)
 cam.fov=40;cam.aspect=ratio;projectCamera()
}
size();new ResizeObserver(size).observe(view)
cv.onpointerdown=e=>{if(progress<1)return;drag=[e.clientX,e.clientY,angle,tilt];cv.setPointerCapture(e.pointerId);tour=false;tourUI()}
cv.onpointermove=e=>{if(!drag)return;angle=T.MathUtils.clamp(drag[2]-(e.clientX-drag[0])*.006,-1.2,1.2);tilt=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,.01,.84)}
cv.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
 const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(ray.intersectObject(bays[index].model,true).length&&!demo)$('launch').click()
 }
 drag=null
}
cv.onpointercancel=()=>drag=null
cv.onwheel=e=>{zoom=T.MathUtils.clamp(zoom+e.deltaY*.00065,.78,1.42)}
let extra=mode==='cnc'?.21:0,last=performance.now()
function frame(now){
 const dt=Math.min(.33,(now-last)/1000);last=now
 if(panelShift!==panelTarget||panel.open){
  panelShift+=(panelTarget-panelShift)*(reduceMotion.matches?1:1-Math.exp(-dt*9))
  if(Math.abs(panelTarget-panelShift)<.001)panelShift=panelTarget
  projectCamera()
 }
 if(!paused){elapsed+=dt;if(tour&&elapsed>8)choose(index+1,true)}
 if(progress<1||paused&&X!==index*pitch){
 progress=paused?1:Math.min(1,progress+dt/1.65);let f=progress**2*(3-2*progress)
 X=from+(index*pitch-from)*f;angle=ox+(.28-ox)*f;tilt=oy+(.155-oy)*f;zoom=startZoom+(1-startZoom)*f
 }
 for(let [j,a] of bays.entries()){
 a.bay.visible=Math.abs(j*pitch-X)<13;a.fill.visible=j===index
 if(!a.bay.visible)continue
 let rate=items[j].model==='cnc'?(j===index&&demo?setting:5)*120/(60*100):1
 if(!paused)a.phase+=dt*rate
 let output=a.animate(a.phase,j===index&&demo?setting:5)
 if(demo&&j===index&&$('message').textContent!==output)$('message').textContent=output
 }
 extra+=((items[index].model==='cnc'?.21:0)-extra)*(paused?1:Math.min(1,dt*4))
 let travel=Math.sin(progress*pi),theta=angle+(paused?0:Math.sin(elapsed*.34)*.064),phi=tilt+.13*travel+extra
 let dist=(mobile?Math.max(9.65,5.8/ratio):Math.max(6.39,8.65/ratio))*zoom+travel*2.5
 dist=dist*(1-panelShift)+panelShift*(mobile?Math.max(13.8,6/ratio):Math.max(6.15,6.7/(ratio*(1-panelWidth))))
 theta+=(.28-theta)*panelShift
 phi+=(.18+extra-phi)*panelShift
 let center=V(X+.15,1.15,0)
 cam.position.copy(center).addScaledVector(V(Math.sin(theta)*Math.cos(phi),Math.sin(phi),Math.cos(theta)*Math.cos(phi)),dist)
 cam.lookAt(center);key.position.x=X+3;key.target.position.x=X;front.position.x=X;overhead.position.x=X;render.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}

})();
