'use strict'
const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const s={run:false,state:'READY',hz:0,pressure:0,flow:0,amps:0,temp:28,level:72,fault:'',t:0}
let ref=42,elapsed=0,first='',mode='both',cameraView,focus='',events=[],age=0
const faults={
 block:['PT-101','Outlet blocked','Pressure ≥ 5.5 bar','Check the outlet valve and downstream restriction.'],
 low:['LSL-101','Low tank level','Level ≤ 20%','Check the reservoir and inlet supply.'],
 fan:['TT-101','Cooling fan stopped','Water ≥ 55 °C','Inspect fan feedback and cooling capacity.'],
 sensor:['TT-101','Temperature signal lost','Invalid input','Check the transmitter and signal loop.'],
 stop:['SR1','Emergency stop','Safety relay open','The simulated safety relay removes the drive permissive.']
}
const list={
 QF1:['Main breaker','Incoming protection','Isolates panel power. The simulated breaker stays closed.'],
 PS1:['DC power supply','24 V DC','Powers the controller and field instruments.'],
 PLC:['PLC processor','CPU · RUN','Reads inputs, evaluates the simulated trip conditions and updates the output commands.'],
 DI:['Digital inputs','DI module','Reads level switch, safety relay, drive, fan and valve feedback.'],
 DO:['Digital outputs','DO module','Commands the drive, fan, valve and stack light.'],
 AI:['Analog inputs','AI module','Reads pressure, flow, level and temperature. A lost temperature signal is shown as invalid.'],
 AO:['Analog output','AO module','Sends a frequency reference to the drive.'],
 VFD:['Variable frequency drive','VFD-101 · AO0','Adjust the speed slider to compare motor current, pump pressure and flow.'],
 HMI:['Operator display','HMI-01','Shows the controller state, flow and discharge pressure.'],
 SR1:['Safety relay','SR1 · DI1','The emergency stop immediately removes the simulated drive permissive. The PLC observes the feedback.'],
 KM1:['Fan contactor','KM1 · DO1','Switches the cooler fan. The contactor can be commanded on even when the fan fails.'],
 X1:['Terminal blocks','X1','Connect the panel wiring to the field instruments.'],
 M1:['Pump motor','M-101 · DI2','The drive turns the pump. A blocked discharge raises pressure while delivery falls.'],
 PT:['Pressure transmitter','PT-101 · AI0','Measures discharge pressure. A pressure of 5.5 bar or higher trips the simulated pump.'],
 FT:['Flow transmitter','FT-101 · AI1','Measures cooling water delivery. Compare flow with pressure to spot a blockage.'],
 LT:['Level transmitter','LT-101 · AI2','Tracks the water remaining in the tank.'],
 LS:['Low level switch','LSL-101 · DI0','Opens at 20% tank level to stop the pump in this demonstration.'],
 TT:['Temperature transmitter','TT-101 · AI3','Measures water temperature. A high reading and an invalid signal generate different alarms.'],
 XV:['Outlet valve','XV-101 · DO2 / DI4','The PLC requests an open valve while running. A simulated blockage prevents open feedback.'],
 FAN:['Cooling fan','FAN-101 · DI3','Loss of fan rotation makes the simulated water temperature rise.'],
 STACK:['Stack light','DO3–5','Green means running, amber means ready or alert and red means a trip is latched.'],
 STOP:['Emergency stop','S0 → SR1','Select Emergency stop from the condition menu to simulate a stop. Reset never restarts the pump.']
}
const metrics=[['FT','Flow','flow','L/min'],['PT','Pressure','pressure','bar'],['TT','Water temp','temp','°C'],['LT','Tank level','level','%'],['VFD','Drive','hz','Hz'],['M1','Current','amps','A']]
const readings=()=>Object.fromEntries(metrics.map(([tag,,key,unit])=>[tag,(key==='temp'&&s.fault==='sensor')?'INVALID':s[key]+ ' '+unit]))
const signals=()=>({...readings(),PLC:'CPU RUN',HMI:s.state,LS:s.level<=20?'LOW':'OK',SR1:s.fault==='stop'?'OPEN':'CLOSED',KM1:s.run?'ON':'OFF',FAN:s.run&&s.fault!=='fan'?'RUN':'STOP',XV:s.run&&s.fault!=='block'?'OPEN':'CLOSED',STACK:s.state==='TRIP'?'RED':s.state==='RUN'?'GREEN':'AMBER',STOP:s.fault==='stop'?'PRESSED':'RELEASED',AO:s.hz+' Hz',PS1:'24 V',QF1:'ON'})
// Rolling history freezes just before outputs drop, preserving the initiating condition.
let historyPoints=[]
const scales={pressure:7,flow:110,temp:65,level:100,hz:52,amps:10}
function remember(){
 const row={at:age}
 for(const [,,key] of metrics)row[key]=s[key]
 historyPoints.push(row)
 while(historyPoints.length>2&&historyPoints[0].at<age-7)historyPoints.shift()
}
function trend(key){
 const end=historyPoints.at(-1)?.at||0
 const start=Math.min(historyPoints[0]?.at||0,end-1)
 return historyPoints.map(row=>(100*(row.at-start)/(end-start)).toFixed(2)+','+(28-row[key]*26/scales[key]).toFixed(2)).join(' ')
}
function chart(key,colour){
 return '<svg class="trend" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline fill="none" vector-effect="non-scaling-stroke" stroke-width="2" stroke="'+colour+'" points="'+trend(key)+'"/></svg>'
}
function snapshot(){
 if(!['low','block','fan'].includes(s.fault)||historyPoints.length<2)return ''
 const keys={block:['pressure','flow'],low:['level'],fan:['temp']}[s.fault]
 return keys.map((key,i)=>{
  const [,title,,unit]=metrics.find(m=>m[2]===key)
  return '<small>'+title+' before stop · '+historyPoints[0][key]+' → '+historyPoints.at(-1)[key]+' '+unit+'</small>'+chart(key,i?'#61efff':'#ffb06e')
 }).join('')
}
function record(text){
 events.unshift([age.toFixed(1)+' s',text]);events.length=Math.min(100,events.length);$('num').textContent=events.length
}
function trip(){
 const [tag,reason,limit,action]=faults[s.fault]
 const value={block:s.pressure+' bar / '+s.flow+' L/min',low:s.level+'%',fan:s.temp+' °C',sensor:'Invalid input',stop:'Relay open'}[s.fault]
 remember()
 first=tag+' · '+reason+' · '+value
 record(first);record('Pump stopped · '+limit+'. '+action)
 s.run=false;s.state='TRIP'
}
function refresh(){
 $('state').textContent=s.state
 $('why').textContent=first?first:s.fault?faults[s.fault][1]+' · '+faults[s.fault][2]:s.run?'Pump running · Select a fault or change speed':'Start the pump to circulate cooling water'
 document.body.style.setProperty('--state',first?'#ff8075':s.fault?'#ffc15a':s.run?'#75f5b6':'#65ebff')
 $('trace').hidden=!first
 $('run').textContent=s.run?'Stop pump':'Start pump';$('run').disabled=!!first
 $('fault').disabled=!!first;$('targetHz').textContent=ref+' Hz'
}
function process(dt){
 age+=dt;elapsed+=dt;if(!reduce)s.t+=dt
 const fault=s.fault,ramp=Math.min(1,elapsed/3)
 if(s.run){
  s.hz=ref
  s.flow=Math.round(2*ref*(fault==='block'?1-ramp:1))
  s.pressure=+(3.2*(ref/42)**2+(fault==='block'?5*ramp:0)).toFixed(1)
  s.amps=+(1.6+4.8*(ref/42)**2*(fault==='block'?1-.47*ramp:1)).toFixed(1)
  s.level=fault==='low'?Math.max(15,72-Math.floor(18*elapsed)):72
  s.temp=fault==='fan'?30+Math.floor(6*elapsed):30
  if(!historyPoints.length||age-historyPoints.at(-1).at>=.09)remember()
  if(fault==='stop'||fault==='sensor'||s.level<=20||s.pressure>=5.5||s.temp>=55){trip();refresh()}
 }
 if(!s.run)s.hz=s.flow=s.pressure=s.amps=0
 if(!reduce||dt===0||fault)cameraView?.update()
}
$('run').onclick=()=>{
 historyPoints=[];s.run=!s.run;elapsed=0
 s.state=s.run?s.fault?'ALERT':'RUN':'READY'
 record(s.run?'Start requested · Drive reference '+ref+' Hz':'Operator stop')
 process(0);refresh()
}
$('speed').oninput=e=>{ref=+e.target.value;process(0);refresh()}
$('speed').onchange=()=>record('Reference changed to '+ref+' Hz')
$('fault').onchange=e=>{
 s.fault=e.target.value;elapsed=0
 record(s.fault?'Scenario · '+faults[s.fault][1]:'Normal conditions restored')
 s.state=s.run?s.fault?'ALERT':'RUN':'READY'
 if(s.fault==='stop'||s.fault==='sensor')trip()
 process(0);refresh()
}
$('reset').onclick=()=>{
 historyPoints=[];first='';elapsed=0;s.fault=$('fault').value='';s.run=false;s.state='READY';s.level=72;s.temp=28
 record('Simulation reset · Fault cleared · Pump off');process(0);refresh()
}
const dialog=document.querySelector('dialog')
function inspect(tag){
 focus=tag
 $('name').textContent=tag==='trace'?'Trip diagnosis':tag==='log'?'Event history':tag==='all'?'Instruments':list[tag][0]
 const values=signals()
 if(tag==='trace'){
  const [,,limit,action]=faults[s.fault]
  const input={block:'AI0 · Discharge pressure',low:'DI0 · Low level switch',fan:'AI3 · Water temperature',sensor:'AI3 · Temperature signal',stop:'SR1 · Safety relay'}[s.fault]
  const output=s.fault==='stop'?'The simulated relay removed the drive permissive. DI1 reported the stop to the PLC.':'The PLC removed the drive command. Pump speed fell to zero and the alarm stayed latched.'
  $('content').innerHTML='<div class="chain"><small>01　FIRST ALARM</small><b>'+first+'</b></div>'+snapshot()+'<div class="chain"><small>02　'+input+'</small>'+limit+'</div><div class="chain"><small>03　PUMP STOPPED</small>'+output+'</div><p>'+action+'</p>Reset clears the simulated fault. Start the pump separately.'
 }
 else if(tag==='log')$('content').innerHTML='<small>SESSION TIME · NEWEST FIRST</small>'+events.map(([t,v])=>'<p><small>'+t+'</small>'+v+'</p>').join('')
 else if(tag==='all')$('content').innerHTML=Object.entries(list).map(([id,[name]])=>'<button data-tag="'+id+'">'+name+'<small>'+(values[id]||id)+'</small></button>').join('')
 else $('content').innerHTML='<h3>'+list[tag][1]+'</h3><strong id="reading">'+(values[tag]||'')+'</strong><p>'+list[tag][2]+'</p><button data-tag="all">All instruments →</button>'
 $('content').querySelectorAll('button').forEach(b=>b.onclick=()=>inspect(b.dataset.tag))
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('close').focus()
}
$('trace').onclick=()=>inspect('trace')
$('devices').onclick=()=>inspect('all');$('log').onclick=()=>inspect('log');$('close').onclick=()=>dialog.close()
dialog.onclose=()=>focus=''
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
for(const [tag,name,key,unit] of metrics){
 const b=document.createElement('button')
 b.innerHTML=name+chart(key,'#61efff')+'<strong id="'+key+'"></strong>';b.onclick=()=>inspect(tag);$('metrics').append(b)
}
function paint(){
 const values=signals()
 for(const [tag,,key,unit] of metrics){
  const value=values[tag]==='INVALID'?'ERR':s[key]+' <span>'+unit+'</span>'
  const node=$(key);if(node.innerHTML!==value)node.innerHTML=value
  const graph=node.parentElement.querySelector('polyline')
  const points=trend(key)
  if(graph.getAttribute('points')!==points)graph.setAttribute('points',points)
  node.parentElement.classList.toggle('bad',!!first&&({block:'PT',low:'LT',fan:'TT',sensor:'TT'})[s.fault]===tag)
 }
 if(focus==='all')for(const b of $('content').querySelectorAll('button'))b.lastChild.textContent=values[b.dataset.tag]||b.dataset.tag
 if($('reading'))$('reading').textContent=values[focus]||''
}
function build(){
 const {T,OrbitControls}=Factory3D,host=$('scene'),r=new T.WebGLRenderer({antialias:true,alpha:true})
 host.append(r.domElement)
 const world=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,80)
 const rig=window.buildPLC(world)
 const orbit=new OrbitControls(camera,r.domElement)
 orbit.enablePan=false;orbit.minZoom=.78;orbit.maxZoom=2.6
 orbit.minAzimuthAngle=-.85;orbit.maxAzimuthAngle=.85;orbit.maxPolarAngle=1.77;orbit.minPolarAngle=.72
 let dirty=true
 orbit.addEventListener('change',()=>dirty=true)
 world.add(new T.HemisphereLight(0xf2fbff,0x8193aa,1.62))
 for(const [x,y,z,color,power] of [[4,7,6,0xfff4df,2.25],[-4,4,1,0x98ceff,1.65],[1,4,-4,0x60dfff,2.5]]){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);world.add(l)
 }
 function fit(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
  const both=mode==='both',stack=both&&w/h<1.12
  rig.cabinet.visible=mode!=='plant';rig.plant.visible=mode!=='cabinet'
  rig.cabinet.position.set(stack||!both?0:-2.26,stack?3.99:0,0);rig.plant.position.x=stack||!both?0:2.26
  const y=stack?3.91:1.89
  orbit.target.set(0,y,0);camera.position.set(1.05,y+1.88,14);camera.zoom=1;orbit.update()
  const m=Math.max((stack||!both?4.75:9.27)/w,(stack?8.15:4.14)/h)
  camera.left=-w*m/2;camera.right=-camera.left;camera.top=h*m/2;camera.bottom=-camera.top;camera.updateProjectionMatrix()
  r.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2100000/(w*h))));r.setSize(w,h,false);dirty=true
 }
 const ray=new T.Raycaster(),cv=r.domElement
 let start
 cv.onpointerdown=e=>{start=[e.clientX,e.clientY]}
 cv.onpointerup=e=>{
  if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return
  const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera)
  const hit=ray.intersectObjects([rig.cabinet,rig.plant].filter(o=>o.visible),true)[0]
  for(let o=hit?.object;o;o=o.parent)if(o.userData.tag){
   if(o.userData.tag==='STOP'&&!first){$('fault').value='stop';$('fault').onchange({target:$('fault')})}
   else inspect(o.userData.tag)
   break
  }
 }
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
  mode=b.dataset.view;for(const btn of document.querySelectorAll('[data-view]'))btn.setAttribute('aria-pressed',btn===b);fit()
 }
 new ResizeObserver(fit).observe(host);fit()
 return {update(){rig.update(s);dirty=true},render(){if(dirty){r.render(world,camera);dirty=false}}}
}
try{cameraView=build()}catch(e){console.warn(e);$('fallback').hidden=false;$('views').lastElementChild.hidden=true}
record('Control power on · Pump off');process(0);refresh();paint()
let last=performance.now(),lastPaint=last
function loop(now){
 const dt=Math.min(.15,(now-last)/1000);last=now
 if(!focus){if(s.run)process(dt);else age+=dt}
 if(now-lastPaint>90){paint();lastPaint=now}
 cameraView?.render();requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
