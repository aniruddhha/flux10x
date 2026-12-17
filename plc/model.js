// Both views use this model. Dimensions and signal states are illustrative.
window.buildPLC=function(parent,preview=false){
 const {T,RoundedBoxGeometry}=Factory3D,pi=Math.PI
 const add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...a)=>add(p,new T.Group(),...a)
 const mesh=(p,m,g,...a)=>add(p,new T.Mesh(g,m),...a)
 const box=(p,m,x,y,z,w,h,d,r=0)=>mesh(p,m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z)
 const cyl=(p,m,x,y,z,r,h,axis='y',n=32)=>{
  const o=mesh(p,m,new T.CylinderGeometry(r,r,h,n),x,y,z)
  if(axis==='x')o.rotation.z=pi/2
  if(axis==='z')o.rotation.x=pi/2
  return o
 }
 const line=(p,m,points,r=.015)=>{
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),false,'catmullrom',.15)
  return mesh(p,m,new T.TubeGeometry(path,points.length*6,r,8,false))
 }
 const mat=(color,metalness=.23,roughness=.44)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const lit=color=>new T.MeshBasicMaterial({color})
 const white=mat(0xc7d5de),metal=mat(0x8399ab,.5),charcoal=mat(0x25364a),black=mat(0x101923),mid=mat(0x435467),gold=mat(0xffb20b),blue=mat(0x107ace),green=mat(0x08ac87),red=mat(0xd63226),teal=lit(0x57edff),ice=lit(0xe4ffff),lime=lit(0x6bff92),orange=lit(0xffac22)
 function display(p,x,y,z,w,h,W,H){
  const c=document.createElement('canvas');c.width=W;c.height=H
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh(p,new T.MeshBasicMaterial({map,transparent:true}),new T.PlaneGeometry(w,h),x,y,z)
  return [c.getContext('2d'),map]
 }
 function label(p,text,x,y,z,w,h=.1,color='#eefaff',bg='#0a1826'){
  const [g,map]=display(p,x,y,z,w,h,512,96)
  g.fillStyle=bg;g.fillRect(0,0,512,96);g.fillStyle=color;g.font='bold 76px Arial';g.textAlign='center';g.fillText(text,256,76,472);map.needsUpdate=true
 }
 const cabinet=group(parent,-2.24,0,0),plant=group(parent,2.24,0,0)
 const devices={}
 function device(p,tag,...a){const o=group(p,...a);o.userData.tag=tag;devices[tag]=o;return o}
 // Backplate, DIN rails, cable ducts and segregated wire bundles
 const c=cabinet
 box(c,charcoal,0,1.91,-.32,4.34,3.76,.45,.07)
 box(c,metal,0,1.91,-.073,4.14,3.53,.06)
 for(const k of [-1,1]){
  box(c,white,2.11*k,1.91,.1,.105,3.73,.87,.025)
  box(c,white,0,1.91+1.82*k,.1,4.3,.11,.87,.02)
  box(c,mid,k*1.91,1.91,.09,.18,3.44,.2)
  box(c,black,k*1.56,.07,0,.67,.14,1.03,.025)
 }
 box(c,ice,0,3.59,.43,3.88,.035,.046)
 for(const y of [.37,1.52,2.93])box(c,white,0,y,.033,3.82,.15,.086)
 for(const y of [.72,2.24,3.46]){
  box(c,mid,0,y,.109,3.91,.15,.2)
  if(!preview)for(let i=-20;i<=20;i++)box(c,black,i*.09,y,.211,.026,.116,.01)
 }
 for(let i=0;i<(preview?16:38);i++){
  const x=-1.67+i*3.34/(preview?15:37),m=[blue,blue,green,gold,black,red][i%6]
  for(const [a,b] of [[.45,.68],[.79,1.38],[1.72,2.2],[2.3,2.76],[3.05,3.4]])
   line(c,m,[[x,a,.16],[x,a+.065,.22],[x+.044,b-.06,.18],[x+.044,b,.16]],.014)
 }
 const breaker=device(c,'QF1',-1.49,2.88,.36)
 box(breaker,white,0,0,0,.59,.79,.38,.032)
 for(let j=-1;j<=1;j++){
  box(breaker,black,j*.173,.01,.214,.145,.26,.08)
  cyl(breaker,mid,j*.173,.315,.199,.038,.027,'z')
 }
 box(breaker,blue,0,.08,.28,.52,.1,.086,.013)
 label(breaker,'QF1',0,-.269,.2,.46)
 const ps=device(c,'PS1',-.815,2.88,.36)
 box(ps,charcoal,0,0,0,.62,.82,.43,.02)
 for(let j=0;j<6;j++)box(ps,black,0,.31-j*.046,.22,.51,.023,.02)
 label(ps,'24 V DC',0,-.07,.226,.56,.113)
 box(ps,lime,-.16,-.26,.222,.083,.049,.024)
 const plc=device(c,'PLC',.008,2.88,.38)
 box(plc,charcoal,0,0,0,.9,.89,.48,.025)
 box(plc,mid,0,.135,.25,.84,.48,.037)
 label(plc,'PLC   /   CPU',0,.281,.278,.79,.12,'#6bffff')
 for(let j=0;j<3;j++)box(plc,[lime,lime,teal][j],-.313,.146-j*.084,.28,.092,.044,.016)
 box(plc,black,.175,-.28,.26,.21,.19,.068)
 line(c,green,[[.18,2.62,.66],[.18,2.52,.84],[.28,2.34,.79],[.57,2.25,.33]],.031)
 const leds=[]
 ;['DI','DO','AI','AO'].forEach((tag,i)=>{
  const m=device(c,tag,.64+i*.324,2.88,.38)
  box(m,charcoal,0,0,0,.304,.89,.47,.016)
  label(m,tag,0,.285,.243,.26,.125,i<2?'#93f4ff':'#ffce7e')
  for(let n=0;n<8;n++)leds.push(box(m,black,(n%2-.5)*.108,.125-Math.floor(n/2)*.094,.248,.053,.051,.018))
  box(m,i<2?blue:gold,0,-.31,.246,.23,.04,.022)
 })
 const drive=device(c,'VFD',-1.25,1.47,.39)
 box(drive,black,0,0,0,1.02,1.31,.56,.04)
 box(drive,charcoal,0,.055,.3,.94,1.04,.096,.024)
 label(drive,'VFD  /  01',0,.46,.36,.83,.126)
 const [dg,dt]=display(drive,0,.21,.358,.76,.24,320,96)
 for(let i=0;i<5;i++)cyl(drive,[green,red,mid,mid,mid][i],-.32+i*.16,-.064,.36,.061,.046,'z')
 for(let i=0;i<4;i++)box(drive,black,0,-.21-i*.062,.35,.77,.032,.027)
 const hmi=device(c,'HMI',.085,1.56,.416)
 box(hmi,black,0,0,0,1.53,1.015,.35,.047)
 const [hg,ht]=display(hmi,0,.029,.185,1.38,.816,540,320)
 label(hmi,'HMI',0,-.43,.185,.31,.08)
 const relay=device(c,'SR1',1.118,1.53,.36)
 box(relay,gold,0,0,0,.433,1.02,.45,.024)
 label(relay,'SR1',0,.235,.24,.38,.112)
 const safety=box(relay,lime,0,0,.243,.18,.084,.025)
 for(let k of [-1,1])box(relay,black,0,.411*k,.24,.33,.117,.043)
 const contact=device(c,'KM1',1.59,1.53,.361)
 box(contact,white,0,0,0,.445,1.006,.449,.02)
 box(contact,black,0,.025,.241,.38,.467,.05)
 const aux=box(contact,black,0,.068,.28,.18,.11,.048)
 label(contact,'KM1',0,-.32,.236,.39,.12)
 const term=device(c,'X1',0,.388,.3)
 for(let i=-14;i<=14;i++){
  box(term,i< -10?green:i>9?blue:white,i*.12,0,0,.108,.36,.28)
  cyl(term,black,i*.12,.024,.146,.033,.016,'z',8)
 }
 label(term,'X1    /    FIELD I/O',0,-.135,.158,1.08,.084)
 // Recirculation skid. The discharge line runs up and back into the tank.
 const p=plant
 box(p,black,0,.15,0,4.29,.27,1.68,.069)
 box(p,metal,0,.3,0,4.18,.07,1.56)
 box(p,teal,0,.166,.852,3.98,.022,.013)
 const tank=device(p,'LT',-1.28,.36,0)
 const glass=new T.MeshStandardMaterial({color:0x8abfd1,transparent:true,opacity:.21,depthWrite:false,roughness:.24})
 cyl(tank,glass,0,1.06,0,.714,2.02)
 const water=cyl(tank,mat(0x087fb7,.12),0,1,0,.678,1.95)
 for(let y of [.103,.31,1.871,2.05])cyl(tank,metal,0,y,0,.742,.105)
 for(let j=0;j<11;j++)box(tank,ice,-.366, .256+j*.16,.62,j%5?.08:.15,.022,.018)
 label(tank,'LT-101',0,1.87,.746,.706,.138)
 const level=device(p,'LS',-1.63,.958,.69)
 box(level,gold,0,0,0,.2,.15,.15,.025)
 const meter=device(p,'TT',-1.036,1.387,.69)
 cyl(meter,metal,0,0,0,.238,.19,'z')
 const [tg,tt]=display(meter,0,0,.1,.385,.235,224,128)
 const pump=device(p,'M1',.52,.81,0)
 box(pump,mid,.19,-.38,0,1.72,.181,.88,.052)
 cyl(pump,blue,.39,0,0,.395,1.08,'x')
 for(let j=0;j<10;j++)cyl(pump,blue,j*.093-.041,0,0,.427,.035,'x')
 box(pump,charcoal,.46,.396,0,.45,.209,.399,.03)
 cyl(pump,metal,-.326,0,0,.46,.348,'x')
 cyl(pump,mat(0x123253),-.32,0,.05,.36,.74,'z')

 const impeller=group(pump,-.32,0,.44)
 for(let i=0;i<6;i++){const blade=group(impeller);blade.rotation.z=i*pi/3;box(blade,teal,0,.154,0,.073,.21,.028,.012).rotation.z=.35}
 cyl(pump,white,-.32,0,.473,.099,.068,'z')
 label(pump,'M-101',.53,0,.464,.693,.156)
 const tube=[[ -.68,.81,0],[.16,.81,0],[.2,1.18,0],[.2,1.85,0],[.2,2.84,0],[.15,3.07,0],[-.05,3.12,0],[-1.04,3.12,0],[-1.245,3.093,0],[-1.28,2.912,0],[-1.28,2.43,0]]
 line(p,metal,tube,.122)
 const particles=Array.from({length:preview?7:17},()=>mesh(p,teal,new T.SphereGeometry(.045,8,6)))
 const route=new T.CatmullRomCurve3(tube.map(a=>new T.Vector3(...a)),false,'catmullrom',.15)
 const ft=device(p,'FT',.2,1.675,0)
 cyl(ft,blue,0,0,0,.22,.4)
 for(let y of [-.22,.22])cyl(ft,white,0,y,0,.273,.058)
 box(ft,black,0,0,.22,.462,.262,.158,.024)
 label(ft,'FT',0,0,.31,.36,.149,'#67ffff')
 const pt=device(p,'PT',.2,2.47,.143)
 cyl(pt,metal,0,0,0,.361,.22,'z')
 cyl(pt,white,0,0,.121,.327,.04,'z')
 for(let j=0;j<11;j++){const g=group(pt);g.rotation.z=2.27-j*.454;box(g,j>7?red:black,0,.265,.15,.021,.069,.012)}
 const needle=group(pt,0,0,.17);box(needle,red,0,.101,0,.028,.25,.025)
 cyl(pt,black,0,0,.181,.045,.035,'z')
 label(pt,'bar',0,-.165,.16,.214,.088,'#17283b','#e2edfa')
 const valve=device(p,'XV',-.58,3.12,0)
 cyl(valve,gold,0,0,0,.19,.427,'x')
 box(valve,black,0,.26,0,.113,.272,.1)
 box(valve,blue,0,.433,0,.466,.273,.34,.04)
 const vane=box(valve,lime,0,0,.197,.307,.064,.035)
 // Finned cooler on two uprights, with supply and return connections.
 for(const x of [.834,1.644])box(p,metal,x,1.46,-.47,.093,2.22,.115)
 box(p,mid,1.24,2.18,-.487,1.21,1.31,.274,.038)
 for(let j=0;j<14;j++)box(p,metal,.676+.087*j,2.164,-.319,.036,1.244,.076)
 line(p,metal,[[.2,2.865,0],[.547,2.865,-.26],[.793,2.748,-.44]],.056)
 line(p,metal,[[1.68,2.736,-.424],[1.671,3.114,-.39],[1.583,3.2,-.39],[.403,3.2,-.29],[.12,3.1,0]],.061)
 const fan=device(p,'FAN',1.242,2.115,-.15)
 box(fan,charcoal,0,0,0,1.067,1.11,.526,.044)
 cyl(fan,black,0,0,.262,.477,.09,'z')
 const blades=group(fan,0,0,.322)
 for(let i=0;i<7;i++){const v=group(blades);v.rotation.z=i*2*pi/7;box(v,metal,0,.26,0,.136,.338,.051,.03).rotation.z=.37}
 cyl(fan,white,0,0,.375,.106,.093,'z')
 for(let r of [.252,.39,.468])mesh(fan,mid,new T.TorusGeometry(r,.013,6,32),0,0,.39)
 const tower=device(p,'STACK',1.71,.39,.44)
 cyl(tower,metal,0,.56,0,.053,1.14)
 const lamps=[0,1,2].map(i=>cyl(tower,black,0,1.04+i*.218,0,.147,.203))
 cyl(tower,black,0,1.618,0,.155,.079)
 const stop=device(p,'STOP',1.714,.843,.566)
 box(stop,gold,0,0,0,.5,.49,.269,.046)
 cyl(stop,red,0,0,.19,.178,.237,'z')
 const led=lit(0xfb4c3c)
 const alarms={}
 if(!preview)for(const [k,tag,r,z] of [['block','PT',.418,.19],['low','LS',.19,.16],['fan','TT',.277,.134],['sensor','TT',.277,.134],['stop','STOP',.326,.326]]){
  const halo=mesh(devices[tag],led,new T.TorusGeometry(r,.026,8,48),0,0,z)
  alarms[k]=halo
 }
 let last='',offset=0,prev=0
 function update(s){
  const delta=Math.min(.12,Math.max(0,s.t-prev));prev=s.t
  if(s.run)impeller.rotation.z-=delta*s.hz*.13
  if(s.run&&s.fault!=='fan')blades.rotation.z-=delta*7
  offset=(offset+s.flow*delta*.0015)%1
  particles.forEach((o,i)=>{o.visible=s.flow>1;if(o.visible){o.position.copy(route.getPointAt((i/particles.length+offset)%1));o.position.z+=.131}})
  water.scale.y=s.level/100;water.position.y=.125+.975*water.scale.y
  needle.rotation.z=2.27-s.pressure*.5675
  vane.rotation.z=s.run&&s.fault!=='block'?0:pi/2
  vane.material=s.run&&s.fault!=='block'?lime:orange
  safety.material=s.fault==='stop'?led:lime;aux.material=s.run?lime:black
  const alarm=s.state==='TRIP',warn=s.state==='ALERT'
  for(const k in alarms){alarms[k].visible=(alarm||warn)&&s.fault===k;alarms[k].material=alarm?led:orange}
  lamps.forEach((o,i)=>o.material=alarm?i===2?led:black:warn||!s.run?i===1?orange:black:i===0?lime:black)
  const bits=[s.level>20,s.fault!=='stop',s.run,s.run&&s.fault!=='fan',s.run&&s.fault!=='block',!alarm,0,0,s.run,s.run,s.run,alarm,warn,s.run&&!warn,0,0,1,1,1,s.fault!=='sensor',0,0,0,0,s.run]
  leds.forEach((o,i)=>o.material=i===19&&s.fault==='sensor'?led:bits[i]?i<16?lime:teal:black)
  const key=[s.state,s.fault,s.hz,s.temp,s.flow,s.pressure].join()
  if(key===last)return
  last=key
  function screen(g,map,value,color){
   const {width:w,height:h}=g.canvas;g.fillStyle='#06141c';g.fillRect(0,0,w,h);g.fillStyle=color;g.font='bold '+h*.62+'px monospace';g.textAlign='center';g.fillText(value,w/2,h*.724,w*.94);map.needsUpdate=true
  }
  screen(dg,dt,s.hz+' Hz','#70ffe2');screen(tg,tt,s.fault==='sensor'?'ERR':s.temp+'°C','#f3fcff')
  hg.fillStyle='#06131f';hg.fillRect(0,0,540,320);hg.fillStyle=alarm?'#ff7569':warn?'#ffbe51':'#6afcd9'
  hg.font='bold 65px monospace';hg.fillText(s.state,33,77);hg.fillRect(35,101,460,6)
  hg.fillStyle='white';hg.font='bold 54px monospace';hg.fillText(alarm?({block:'PT-101',low:'LSL-101',fan:'TT-101',sensor:'TT-101',stop:'SR1'})[s.fault]:s.flow+' L/min',33,190);hg.fillText(alarm?'PUMP OFF':s.pressure.toFixed(1)+' bar',33,270);ht.needsUpdate=true
 }
 return {cabinet,plant,devices,update}
}
